/*
  The map: draws every place, zooms and pans, and finds room for the labels.
  app.js decides the colors, the labels and what a click means:

    AreaMap.start({ labels, pick, tip })
      labels(scale)       what to write on the map: [{ id, at, room, codes, place, name, look, pin, always }]
      pick(area)          a place was chosen
      tip(area)           text to show beside the pointer, or ""
    AreaMap.paint(fn, shown)  fn(area) gives { color, look } for each place, shown(state) says if it's drawn at all
    AreaMap.show(box)     flies to [left, top, right, bottom]
    AreaMap.picking(by)   what can be chosen: "area", "state" or null
*/
const AreaMap = (() => {
  const $ = id => document.getElementById(id);
  const NS = "http://www.w3.org/2000/svg";
  const make = (tag, attrs, parent) => {
    const el = document.createElementNS(NS, tag);
    for (const name in attrs) el.setAttribute(name, attrs[name]);
    parent.append(el);
    return el;
  };
  const box = $("map-box"), svg = $("map");
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const CLOSEST = 70;      // screen pixels per map unit when zoomed all the way in
  const SMALL = 10;        // a place with less room than this gets its label beside it, on a line

  // ---------- drawing ----------

  const world = make("g", {}, svg), paths = {}, groups = {};
  for (const id in STATES) groups[id] = make("g", { class: "state", "data-state": id }, world);
  for (const area of AREAS) {
    area.id = area.codes[0];
    paths[area.id] = make("path", { class: "area", d: SHAPES[area.id], "data-area": area.id, tabindex: -1 }, groups[area.state]);
  }
  const lines = Object.fromEntries(Object.entries(STATE_LINES).map(([id, d]) => [id, make("path", { class: "lines", d }, world)]));
  const marks = make("g", { class: "marks" }, world);   // outlines that sit on top of everything

  let hooks = { labels: () => [], pick() {}, tip: () => "" };
  const byId = Object.fromEntries(AREAS.map(a => [a.id, a]));

  function paint(look, shown = () => true) {
    marks.replaceChildren();
    // Alaska and Hawaii are drawn in a corner, where they'd be in the way of a close-up of anywhere else.
    for (const id of ["AK", "HI"]) groups[id].style.display = lines[id].style.display = shown(id) ? "" : "none";
    for (const area of AREAS) {
      const { color, look: name } = look(area), path = paths[area.id];
      path.style.setProperty("--c", color);
      path.setAttribute("class", `area ${name}`);
      if (/selected|asked|good|bad/.test(name)) make("path", { class: `ring ${name}`, d: SHAPES[area.id] }, marks);
    }
  }

  // ---------- the camera: a point on the map is drawn at x * k + cam.x, y * k + cam.y ----------

  const cam = { x: 0, y: 0, k: 1 };
  let size = { w: 1, h: 1 }, target = [0, 0, 975, 610], flying = 0, touched = false;

  // The part of the map that isn't under a panel.
  function free() {
    const b = box.getBoundingClientRect();
    size = { w: b.width || 1, h: b.height || 1 };
    if (!matchMedia("(min-width: 1101px)").matches) return { x: 12, y: 12, w: Math.max(1, size.w - 24), h: Math.max(1, size.h - 24) };
    const q = $("prompt").getBoundingClientRect(), x = q.left - b.left, y = q.bottom - b.top + 18;
    return { x, y, w: Math.max(1, q.width), h: Math.max(1, size.h - y - 24) };
  }

  function cameraFor([left, top, right, bottom]) {
    const f = free(), k = Math.min(CLOSEST, f.w / (right - left), f.h / (bottom - top));
    return { k, x: f.x + f.w / 2 - k * (left + right) / 2, y: f.y + f.h / 2 - k * (top + bottom) / 2 };
  }

  function place() {
    world.setAttribute("transform", `translate(${cam.x.toFixed(2)} ${cam.y.toFixed(2)}) scale(${(cam.k / 100).toFixed(6)})`);
    for (const l of drawn) l.move();
  }

  function show(next, { jump = false } = {}) {
    target = next;
    touched = false;
    const to = cameraFor(next);
    cancelAnimationFrame(flying);
    if (jump || calm.matches || document.hidden || Math.abs(to.k - cam.k) + Math.abs(to.x - cam.x) + Math.abs(to.y - cam.y) < 1) {
      Object.assign(cam, to);
      box.classList.remove("moving");
      place(); label();
      return;
    }
    fly(to);
  }

  // Zooms out a little, across and back in, the way van Wijk and Nuij worked out feels smoothest.
  function fly(to) {
    const f = free(), mid = c => [(f.x + f.w / 2 - c.x) / c.k, (f.y + f.h / 2 - c.y) / c.k, f.w / c.k];
    const [ax, ay, aw] = mid(cam), [bx, by, bw] = mid(to), rho = 1.25, far = Math.hypot(bx - ax, by - ay);
    let length, at;
    if (far < 0.01) {
      length = Math.abs(Math.log(bw / aw)) / rho;
      at = s => [ax, ay, aw * Math.exp((bw < aw ? -1 : 1) * rho * s)];
    } else {
      const r = (w, sign, other) => {
        const b = (bw * bw - aw * aw + sign * rho ** 4 * far * far) / (2 * w * rho * rho * far);
        return Math.log(Math.sqrt(b * b + 1) - b);
      };
      const r0 = r(aw, 1), r1 = r(bw, -1);
      length = (r1 - r0) / rho;
      at = s => {
        const u = aw / (rho * rho * far) * (Math.cosh(r0) * Math.tanh(rho * s + r0) - Math.sinh(r0));
        return [ax + u * (bx - ax), ay + u * (by - ay), aw * Math.cosh(r0) / Math.cosh(rho * s + r0)];
      };
    }
    const time = Math.min(900, 320 + 230 * length);
    let from = null;
    box.classList.add("moving");
    const frame = now => {
      from = from ?? now;
      const t = Math.min(1, (now - from) / time), eased = t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
      if (t < 1) {
        const [x, y, w] = at(eased * length), k = f.w / w;
        Object.assign(cam, { k, x: f.x + f.w / 2 - k * x, y: f.y + f.h / 2 - k * y });
        place();
        flying = requestAnimationFrame(frame);
      } else {
        Object.assign(cam, to);
        box.classList.remove("moving");
        place(); label();
      }
    };
    flying = requestAnimationFrame(frame);
  }

  // Keeps a point on the map under the pointer while zooming.
  function zoomAt(x, y, by) {
    cancelAnimationFrame(flying);
    box.classList.remove("moving");
    const least = cameraFor([0, 0, 975, 610]).k * 0.7, k = Math.min(CLOSEST, Math.max(least, cam.k * by));
    cam.x = x - (x - cam.x) * k / cam.k;
    cam.y = y - (y - cam.y) * k / cam.k;
    cam.k = k;
    touched = true;
    keepInView(); place(); labelSoon();
  }
  function keepInView() {
    const { w, h } = size;
    cam.x = Math.min(w * 0.7, Math.max(w * 0.3 - 975 * cam.k, cam.x));
    cam.y = Math.min(h * 0.7, Math.max(h * 0.3 - 610 * cam.k, cam.y));
  }

  let soon = 0;
  const labelSoon = () => { clearTimeout(soon); soon = setTimeout(label, 110); };

  // ---------- labels ----------

  let drawn = [];
  const WIDE = 0.57;   // about how wide a letter is for its height

  // How much of a label fits in a circle of this size: codes in rows, then the place under them.
  function fitCodes({ codes = [], place = "" }, r) {
    const px = r > 46 ? 18 : r > 26 ? 16 : 14, perRow = Math.max(1, Math.floor(2.1 * r / (4 * px * WIDE)));
    const rows = Math.max(1, Math.floor(1.75 * r / (px + 2))), fits = perRow * rows;
    const shown = codes.length <= fits ? codes : [...codes.slice(0, Math.max(1, fits - 1)), ...(fits > 1 ? ["+" + (codes.length - fits + 1)] : [])];
    const lines = [];
    for (let i = 0; i < shown.length; i += perRow) lines.push(shown.slice(i, i + perRow).join(" "));
    const under = place && (lines.length + 1) * (px + 2) < 1.75 * r && place.length * 13 * 0.52 < 2.1 * r ? place : "";
    return { px, lines, under };
  }

  function label() {
    clearTimeout(soon);
    const holder = $("labels"), leads = $("leads"), f = free();
    holder.replaceChildren(); leads.replaceChildren(); drawn = [];
    const fixed = [], pins = [];
    for (const l of hooks.labels(cam.k)) {
      const x = l.at[0] * cam.k + cam.x, y = l.at[1] * cam.k + cam.y, r = l.room * cam.k;
      if (x < -10 || y < -10 || x > size.w + 10 || y > size.h + 10) continue;
      if (r >= SMALL && !l.always) fixed.push({ ...l, x, y, r });
      else if (l.always || (l.pin && x > f.x && x < f.x + f.w && y > f.y && y < f.y + f.h)) pins.push({ ...l, x, y, r });
    }
    const boxes = [];
    const put = (l, html, look) => {
      const el = document.createElement("div");
      el.className = `mark ${look} ${l.look || ""}`;
      el.innerHTML = html;
      holder.append(el);
      return el;
    };
    for (const l of fixed) {
      let html, w, h;
      if (l.name) {
        const text = l.name.length * 14 * 0.52 < 2.3 * l.r ? l.name : l.short;
        html = text; w = text.length * 8; h = 16;
      } else {
        const { px, lines, under } = fitCodes(l, l.r);
        html = `<b style="font-size:${px}px">${lines.join("<br>")}</b>${under ? `<small>${under}</small>` : ""}`;
        w = Math.max(...lines.map(t => t.length)) * px * WIDE; h = lines.length * px + (under ? 14 : 0);
      }
      const el = put(l, html, "on");
      const move = () => { el.style.transform = `translate(${(l.at[0] * cam.k + cam.x).toFixed(1)}px, ${(l.at[1] * cam.k + cam.y).toFixed(1)}px) translate(-50%, -50%)`; };
      drawn.push({ move }); move();
      boxes.push({ x: l.x, y: l.y, w, h, still: true });
    }
    // Too many at once would be a tangle, so then only the ones that matter show.
    const crowd = pins.filter(l => !l.always).length > 26 ? pins.filter(l => l.always) : pins;
    if (!crowd.length) return;
    // The ones that matter go first. Each takes the best free spot around its place: near, facing away from
    // the crowd, and not on top of a label, a line or another place.
    const flags = crowd.map(l => {
      const text = l.name ? l.short : l.codes.length > 1 && !l.place ? `${l.codes[0]} +${l.codes.length - 1}` : l.codes[0];
      return { l, text, ax: l.x, ay: l.y, w: Math.max(28, (text.length + (l.place ? l.place.length * 0.95 + 1 : 0)) * 8.2 + 18), h: 26 };
    });
    const lead = (x1, y1, x2, y2, o) => {   // does a line cross another flag's line?
      const side = (ax, ay, bx, by, px, py) => Math.sign((bx - ax) * (py - ay) - (by - ay) * (px - ax));
      return side(x1, y1, x2, y2, o.ax, o.ay) !== side(x1, y1, x2, y2, o.x, o.y) && side(o.ax, o.ay, o.x, o.y, x1, y1) !== side(o.ax, o.ay, o.x, o.y, x2, y2);
    };
    const over = (x, y, w, h, o, gap) => Math.abs(x - o.x) < (w + o.w) / 2 + gap && Math.abs(y - o.y) < (h + o.h) / 2 + gap;
    const moving = [];
    const centers = flags.map(p => {
      const by = flags.filter(o => Math.hypot(o.ax - p.ax, o.ay - p.ay) < 130);
      return [by.reduce((n, o) => n + o.ax, 0) / by.length, by.reduce((n, o) => n + o.ay, 0) / by.length];
    });
    const order = flags.map((p, n) => ({ p, c: centers[n] }))
      .sort((a, b) => !!b.p.l.always - !!a.p.l.always || Math.hypot(b.p.ax - b.c[0], b.p.ay - b.c[1]) - Math.hypot(a.p.ax - a.c[0], a.p.ay - a.c[1]));
    for (const { p, c } of order) {
      const alone = Math.hypot(p.ax - c[0], p.ay - c[1]) < 2, away = alone ? -0.8 : Math.atan2(p.ay - c[1], p.ax - c[0]);
      let best = null;
      for (const reach of [30, 40, 52, 66, 82, 100, 120, 145, 175]) {
        for (let n = 0; n < 24; n++) {
          const angle = n * Math.PI / 12, x = p.ax + Math.cos(angle) * (reach + p.w / 2 - 14), y = p.ay + Math.sin(angle) * reach;
          let cost = reach + 34 * (1 - Math.cos(angle - away));
          if (x - p.w / 2 < f.x || x + p.w / 2 > f.x + f.w || y - p.h / 2 < f.y || y + p.h / 2 > f.y + f.h) cost += 5000;
          for (const o of boxes) if (over(x, y, p.w, p.h, o, 2)) cost += 500;
          for (const o of moving) cost += (over(x, y, p.w, p.h, o, 4) ? 2000 : 0) + (lead(p.ax, p.ay, x, y, o) ? 160 : 0);
          for (const o of flags) if (Math.abs(x - o.ax) < p.w / 2 + 5 && Math.abs(y - o.ay) < p.h / 2 + 5) cost += 260;
          if (!best || cost < best.cost) best = { cost, x, y };
        }
      }
      moving.push({ ...p, x: best.x, y: best.y });
    }
    for (const p of moving) {
      const { l } = p, el = put(l, `<b>${p.text}</b>${l.place ? `<small>${l.place}</small>` : ""}`, "pin");
      if (l.area) el.dataset.area = l.area;
      const line = make("line", { class: l.look || "" }, leads), dot = make("circle", { r: 3, class: l.look || "" }, leads);
      const dx = p.x - p.ax, dy = p.y - p.ay;
      const move = () => {
        const x = l.at[0] * cam.k + cam.x, y = l.at[1] * cam.k + cam.y;
        el.style.transform = `translate(${(x + dx).toFixed(1)}px, ${(y + dy).toFixed(1)}px) translate(-50%, -50%)`;
        for (const [name, v] of Object.entries({ x1: x, y1: y, x2: x + dx, y2: y + dy })) line.setAttribute(name, v.toFixed(1));
        dot.setAttribute("cx", x.toFixed(1)); dot.setAttribute("cy", y.toFixed(1));
      };
      drawn.push({ move }); move();
    }
  }

  // ---------- choosing a place ----------

  let by = null;

  function picking(what) {
    by = what;
    box.dataset.pick = what || "";
    for (const id in paths) { paths[id].tabIndex = -1; paths[id].removeAttribute("role"); paths[id].removeAttribute("aria-label"); }
    if (!what) return;
    for (const area of AREAS) {
      paths[area.id].setAttribute("role", "button");
      paths[area.id].setAttribute("aria-label", what === "state" ? STATES[area.state].name : `Around ${area.cities[0]}, ${STATES[area.state].name}`);
    }
    paths[AREAS[0].id].tabIndex = 0;
  }

  svg.addEventListener("keydown", ev => {
    const from = byId[ev.target.dataset?.area];
    if (!from) return;
    if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); if (by) hooks.pick(from); return; }
    const dir = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[ev.key];
    if (!dir) return;
    ev.preventDefault();
    const next = AREAS.filter(a => a !== from && !(by === "state" && a.state === from.state)).map(a => {
      const x = a.at[0] - from.at[0], y = a.at[1] - from.at[1], along = x * dir[0] + y * dir[1];
      return { a, along, off: Math.abs(x * dir[1]) + Math.abs(y * dir[0]) };
    }).filter(o => o.along > 0 && o.off < o.along * 2.5).sort((a, b) => a.along + a.off * 1.5 - b.along - b.off * 1.5)[0];
    if (!next) return;
    paths[from.id].tabIndex = -1;
    paths[next.a.id].tabIndex = 0;
    paths[next.a.id].focus({ preventScroll: true });
  });

  // ---------- drag, wheel and pinch ----------

  const held = new Map();
  let dragged = false;

  box.addEventListener("pointerdown", ev => {
    if (ev.button) return;
    if (!held.size) dragged = false;
    held.set(ev.pointerId, { x: ev.clientX, y: ev.clientY, x0: ev.clientX, y0: ev.clientY });
  });
  addEventListener("pointermove", ev => {
    const p = held.get(ev.pointerId);
    if (!p) return;
    const b = box.getBoundingClientRect(), all = [...held.values()];
    if (all.length === 1) {
      if (!dragged && Math.hypot(ev.clientX - p.x0, ev.clientY - p.y0) < 5) return;
      dragged = touched = true;
      cancelAnimationFrame(flying);
      box.classList.remove("moving");
      box.classList.add("dragging");
      cam.x += ev.clientX - p.x; cam.y += ev.clientY - p.y;
      p.x = ev.clientX; p.y = ev.clientY;
      keepInView(); place(); labelSoon();
    } else {
      const [a, c] = all, was = Math.hypot(a.x - c.x, a.y - c.y), mx = (a.x + c.x) / 2, my = (a.y + c.y) / 2;
      p.x = ev.clientX; p.y = ev.clientY;
      dragged = true;
      cam.x += (a.x + c.x) / 2 - mx; cam.y += (a.y + c.y) / 2 - my;
      zoomAt((a.x + c.x) / 2 - b.left, (a.y + c.y) / 2 - b.top, was ? Math.hypot(a.x - c.x, a.y - c.y) / was : 1);
    }
  });
  const letGo = ev => { held.delete(ev.pointerId); if (!held.size) box.classList.remove("dragging"); };
  addEventListener("pointerup", letGo);
  addEventListener("pointercancel", letGo);

  box.addEventListener("wheel", ev => {
    // On a small screen the wheel scrolls the page, unless it's a pinch.
    if (!ev.ctrlKey && document.documentElement.scrollHeight > innerHeight + 1) return;
    ev.preventDefault();
    const b = box.getBoundingClientRect(), step = ev.deltaY * (ev.deltaMode === 1 ? 16 : 1);
    zoomAt(ev.clientX - b.left, ev.clientY - b.top, Math.exp(-Math.max(-120, Math.min(120, step)) * (ev.ctrlKey ? 0.01 : 0.0022)));
  }, { passive: false });

  box.addEventListener("click", ev => {
    if (dragged) { dragged = false; return; }
    const id = ev.target.closest("[data-area]")?.dataset.area;
    if (id && by) hooks.pick(byId[id]);
  });

  document.querySelector(".zoom").addEventListener("click", ev => {
    const how = ev.target.closest("button")?.dataset.zoom;
    if (!how) return;
    if (how === "fit") return hooks.fit ? hooks.fit() : show(target);
    const f = free();
    zoomAt(f.x + f.w / 2, f.y + f.h / 2, how === "in" ? 1.6 : 1 / 1.6);
  });

  // ---------- the note beside the pointer ----------

  box.addEventListener("pointermove", ev => {
    const id = ev.target.closest?.("[data-area]")?.dataset.area, tip = $("tip");
    const text = ev.pointerType === "mouse" && id && !held.size ? hooks.tip(byId[id]) : "";
    tip.hidden = !text;
    if (!text) return;
    if (tip.innerHTML !== text) tip.innerHTML = text;
    const b = box.getBoundingClientRect(), x = ev.clientX - b.left, y = ev.clientY - b.top;
    tip.style.transform = `translate(${x > size.w - 280 ? x - tip.offsetWidth - 14 : x + 16}px, ${y > size.h - 90 ? y - tip.offsetHeight - 12 : y + 16}px)`;
  });
  box.addEventListener("pointerleave", () => { $("tip").hidden = true; });

  // Stay on the same part of the map when the window changes size.
  let resizing = 0;
  if (window.ResizeObserver) new ResizeObserver(() => {
    cancelAnimationFrame(resizing);
    resizing = requestAnimationFrame(() => { if (touched) { free(); label(); } else show(target, { jump: true }); });
  }).observe(box);

  return {
    start(h) { hooks = { ...hooks, ...h }; },
    paint, label, show, picking,
    scale: () => cam.k,
    scaleFor: b => cameraFor(b).k,
    area: id => byId[id],
    focus: id => paths[id].focus({ preventScroll: true })
  };
})();
