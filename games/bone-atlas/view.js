/*
  The 3D skeleton: loads it, draws it, moves the camera, and says which bone was clicked.

    const view = BoneView.open(host, { ready(), failed(message), pick(hit, event), hover(id, x, y) });

    view.paint({ live, parts, side, marks, see, xray, hidden })
        live     the ids that are solid and can be clicked; the rest are faint
        parts    the parts whose teeth, discs and cartilage are solid too
        side     "both", "left" or "right"
        marks    { id: "at" | "good" | "bad" }
        see      ids to keep in sight: whatever is in front of them turns see-through
    view.frame(ids, { from, room, smallest })   moves the camera to fit these bones
    view.back()                                 returns to where the camera was before a frame with { peek: true }
    view.turn(x, y), view.zoom(times)           for the keyboard and the + and - buttons

  A hit is { id }, with `extra` ("tooth", "disc" or "cartilage") if it isn't a bone.
  three.js and the skeleton are big, so they load after the page has been drawn.
*/
window.BoneView = (() => {
  const FOLDER = document.currentScript ? document.currentScript.src.replace(/[^/]*$/, "") : "";
  const SMALL = 1e-4;

  const script = name => new Promise((done, fail) => {
    const tag = document.createElement("script");
    tag.src = FOLDER + name;
    tag.onload = done;
    tag.onerror = () => { tag.remove(); fail(new Error("Couldn’t load " + name)); };
    document.head.append(tag);
  });

  // The model is stored as text, so it can be read without a web server.
  async function unpack(text) {
    const packed = atob(text), bytes = new Uint8Array(packed.length);
    for (let i = 0; i < packed.length; i++) bytes[i] = packed.charCodeAt(i);
    return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer();
  }

  function open(host, on) {
    const pieces = new Map();   // id → { id, mesh, extra, part, side, size, corners, samples }
    let THREE, renderer, scene, camera, controls, caster;
    let want = { live: new Set(), parts: new Set(), side: "both", marks: {}, see: [], xray: false, hidden: new Set() };
    let inFront = new Set();    // pieces turned see-through because they hide a bone in `see`
    let checkSight = false, dragging = false, waiting = false, flight = null, before = null, pointer = null, hovered = null;
    let queued = null;          // the last frame() asked for before the model was ready
    const materials = new Map();

    // ---------- loading ----------

    async function load() {
      try {
        if (!window.Three) await script("three.js");
        ({ THREE } = window.Three);
        try { setUp(); }
        catch (e) { return on.failed("This browser couldn’t start 3D graphics. Try another browser, or turn on hardware acceleration in its settings."); }
        if (!window.DecompressionStream) return on.failed("This browser is too old to show the skeleton. Updating it should fix that.");
        if (!window.BONE_MODEL) await script("model.js");
        const data = await unpack(window.BONE_MODEL);
        window.BONE_MODEL = "";   // it's big, and only needed once
        await addSkeleton(data);
      } catch (e) {
        console.error(e);
        return on.failed("The skeleton didn’t load. Check your connection, then reload the page.");
      }
      addFloor();
      resize();
      repaint();
      if (queued) frame(...queued);
      on.ready();
    }

    function setUp() {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.toneMapping = THREE.NeutralToneMapping;
      const canvas = renderer.domElement;
      canvas.tabIndex = 0;
      canvas.setAttribute("role", "img");
      canvas.setAttribute("aria-label", "3D skeleton. Arrow keys turn it, plus and minus zoom.");
      host.prepend(canvas);

      scene = new THREE.Scene();
      scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new window.Three.RoomEnvironment(), 0.04).texture;
      scene.environmentIntensity = 0.5;
      camera = new THREE.PerspectiveCamera(32, 1, 0.005, 40);
      camera.position.set(0, 0.9, 3.6);
      scene.add(camera);
      // The lights move with the camera, so every side is lit the same way.
      const key = new THREE.DirectionalLight(0xfff3e2, 1.9), rim = new THREE.DirectionalLight(0xffffff, 1), ahead = new THREE.Object3D();
      key.position.set(0.9, 1.3, 1); rim.position.set(-1.2, 0.6, -1.4); ahead.position.set(0, 0, -1);
      key.target = rim.target = ahead;
      camera.add(key, rim, ahead);
      scene.add(new THREE.HemisphereLight(0xffffff, 0x20242c, 0.55));

      caster = new THREE.Raycaster();
      controls = new window.Three.OrbitControls(camera, canvas);
      Object.assign(controls, { enableDamping: true, dampingFactor: 0.12, zoomToCursor: true, minDistance: 0.03, maxDistance: 6, rotateSpeed: 0.8 });
      controls.target.set(0, 0.85, 0);
      controls.addEventListener("change", draw);
      controls.addEventListener("start", () => { flight = null; dragging = true; draw(); });
      controls.addEventListener("end", () => { dragging = false; checkSight = true; draw(); });

      let down = null;
      canvas.addEventListener("pointerdown", ev => { down = ev.isPrimary && ev.button === 0 ? { x: ev.clientX, y: ev.clientY } : null; setHover(null); });
      canvas.addEventListener("pointerup", ev => {
        // A drag turns the skeleton. Only a press that stays put is a click.
        if (!down || !ev.isPrimary || Math.hypot(ev.clientX - down.x, ev.clientY - down.y) > 6) return;
        down = null;
        const hit = at(ev.clientX, ev.clientY);
        if (hit) on.pick({ id: hit.id, extra: hit.extra }, ev);
      });
      canvas.addEventListener("pointermove", ev => { if (ev.pointerType === "mouse") { pointer = ev.buttons ? null : { x: ev.clientX, y: ev.clientY }; draw(); } });
      canvas.addEventListener("pointerleave", () => { pointer = null; setHover(null); });
      canvas.addEventListener("webglcontextrestored", draw);
      new ResizeObserver(resize).observe(host);
    }

    async function addSkeleton(data) {
      const { scene: model } = await new window.Three.GLTFLoader().parseAsync(data, "");
      model.updateMatrixWorld(true);
      scene.add(model);
      const kinds = window.BONES.kinds, about = new Map(window.BONES.list.map(([id, kind]) => [id, { part: kinds[kind].part }]));
      for (const [extra, parts] of Object.entries(window.BONES.extras)) {
        for (const [part, ids] of Object.entries(parts)) for (const id of ids) about.set(id, { part, extra });
      }
      const meshes = [];
      model.traverse(o => { if (o.isMesh) meshes.push(o); });
      for (const mesh of meshes) {
        const info = about.get(mesh.name);
        if (!info) { mesh.visible = false; continue; }
        const { geometry } = mesh;
        geometry.computeBoundingBox();
        geometry.computeBoundingSphere();
        const { min, max } = geometry.boundingBox, spots = geometry.attributes.position, corners = [], samples = [];
        for (let i = 0; i < 8; i++) corners.push(new THREE.Vector3(i & 1 ? max.x : min.x, i & 2 ? max.y : min.y, i & 4 ? max.z : min.z).applyMatrix4(mesh.matrixWorld));
        for (let i = 0; i < 48; i++) samples.push(new THREE.Vector3().fromBufferAttribute(spots, Math.floor((i + 0.5) * spots.count / 48)).applyMatrix4(mesh.matrixWorld));
        const piece = { id: mesh.name, mesh, ...info, side: (mesh.name.match(/_([lr])$/) || [])[1] || "", size: geometry.boundingSphere.radius * mesh.matrixWorld.getMaxScaleOnAxis(), corners, samples };
        mesh.userData.piece = piece;
        pieces.set(piece.id, piece);
      }
    }

    // A ring to stand on, marked with the skeleton's own left and right.
    let floor;
    function addFloor() {
      if (!floor) {
        const sheet = document.createElement("canvas");
        sheet.width = sheet.height = 512;
        floor = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sheet), transparent: true, depthWrite: false }));
        floor.material.map.colorSpace = THREE.SRGBColorSpace;
        floor.rotation.x = -Math.PI / 2;
        scene.add(floor);
      }
      const { map } = floor.material, pen = map.image.getContext("2d"), { accent, ink } = window.WB.look.current();
      pen.clearRect(0, 0, 512, 512);
      Object.assign(pen, { strokeStyle: accent, fillStyle: ink, lineWidth: 3, font: "800 44px Montserrat, sans-serif", textAlign: "center", textBaseline: "middle" });
      for (const [size, strength] of [[246, 0.75], [170, 0.25]]) {
        pen.globalAlpha = strength;
        pen.beginPath(); pen.arc(256, 256, size, 0, 2 * Math.PI); pen.stroke();
      }
      pen.globalAlpha = 0.9;
      pen.fillText("R", 48, 258); pen.fillText("L", 464, 258);
      map.needsUpdate = true;
    }

    function resize() {
      const { clientWidth: w, clientHeight: h } = host;
      if (!renderer || !w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      draw();
    }

    // ---------- drawing, only when something has changed ----------

    function draw() {
      if (waiting || !renderer) return;
      waiting = true;
      requestAnimationFrame(now => {
        waiting = false;
        if (flight) fly(now);
        const moving = controls.update() || !!flight;
        if (moving) draw();
        else if (checkSight && !dragging) { checkSight = false; clearTheWay(); }
        if (pointer && !moving && !dragging) { setHover(at(pointer.x, pointer.y)); pointer = null; }
        renderer.render(scene, camera);
      });
    }

    function material(color, opacity, glow) {
      const key = [color, opacity, glow].join();
      if (!materials.has(key)) {
        const solid = opacity === 1;
        materials.set(key, new THREE.MeshStandardMaterial({ color, roughness: 0.55, emissive: color, emissiveIntensity: glow, transparent: !solid, opacity, depthWrite: solid }));
      }
      return materials.get(key);
    }

    // The theme's colors. Bones are a little darker on a light background, so they stand out from it.
    function colors() {
      const look = window.WB.look.current(), light = window.WB.look.textOn(look.bg) !== "#ffffff";
      return {
        light, at: look.accent, good: "#2fae62", bad: "#e04545", bone: light ? "#cdb591" : "#e6d9bf",
        tooth: light ? "#e3dccb" : "#f4f0e8", disc: light ? "#8fa9b8" : "#93b4c1", cartilage: light ? "#8fb0c0" : "#a8c7d3"
      };
    }

    const isLive = p => (p.extra ? want.parts.has(p.part) && (want.side === "both" || !p.side || p.side === want.side[0]) : want.live.has(p.id)) && !want.hidden.has(p.id);

    function repaint() {
      const c = colors();
      for (const p of pieces.values()) {
        const mark = want.marks[p.id], live = isLive(p) || (mark && !want.hidden.has(p.id));
        let opacity = 1;
        if (!live) opacity = c.light ? 0.1 : 0.07;
        else if (mark) opacity = 1;
        else if (inFront.has(p)) opacity = c.light ? 0.16 : 0.12;
        else if (want.xray) opacity = 0.22;
        else if (p.extra && p.extra !== "tooth") opacity = 0.6;
        p.mesh.visible = !want.hidden.has(p.id);
        p.mesh.material = material(mark ? c[mark] : c[p.extra || "bone"], opacity, mark ? (c.light ? 0.25 : 0.45) : p === hovered ? 0.35 : 0);
      }
      draw();
    }

    function paint(next) {
      const moved = next.see.join() !== want.see.join() || next.xray !== want.xray;
      want = next;
      if (moved) inFront = new Set();
      checkSight = true;
      if (pieces.size) repaint();
    }

    // Finds what stands between the camera and the bones to keep in sight, and turns it see-through.
    function clearTheWay() {
      const hides = new Map(), block = new Set(), targets = new Set(want.see), others = [];
      for (const p of pieces.values()) if ((isLive(p) || want.marks[p.id]) && !want.hidden.has(p.id)) others.push(p.mesh);
      if (!want.xray && want.see.length) {
        const step = Math.max(1, Math.floor(want.see.length / 2)), way = new THREE.Vector3();
        let facing = 0, covered = 0;
        want.see.forEach((id, n) => {
          const piece = pieces.get(id);
          if (!piece) return;
          for (let i = n % step; i < piece.samples.length; i += step) {
            const spot = piece.samples[i], far = way.copy(spot).sub(camera.position).length();
            caster.set(camera.position, way.normalize());
            caster.far = far * (1 - SMALL) - 0.0005;
            const hits = caster.intersectObjects(others, false).map(h => h.object.userData.piece);
            if (hits.some(p => targets.has(p.id))) continue;   // the bone's own far side
            facing++;
            const hiding = hits.filter(p => !want.marks[p.id]);
            if (hiding.length) covered++;
            for (const p of new Set(hiding)) hides.set(p, (hides.get(p) || 0) + 1);
          }
        });
        caster.far = Infinity;
        // Only when half of it is hidden, and only the pieces that hide a fair share.
        if (covered >= facing * 0.5) for (const [p, n] of hides) if (n >= facing * 0.1) block.add(p);
      }
      if (block.size !== inFront.size || [...block].some(p => !inFront.has(p))) { inFront = block; repaint(); }
    }

    // ---------- pointing ----------

    // The bone under a point on the screen. Small bones are hard to hit, so it also looks a few pixels around.
    function at(x, y) {
      const box = renderer.domElement.getBoundingClientRect(), spot = new THREE.Vector2();
      const targets = [...pieces.values()].filter(p => isLive(p) && !inFront.has(p)).map(p => p.mesh);
      for (const [dx, dy] of [[0, 0], [6, 0], [-6, 0], [0, 6], [0, -6], [8, 8], [-8, 8], [8, -8], [-8, -8]]) {
        spot.set((x + dx - box.left) / box.width * 2 - 1, 1 - (y + dy - box.top) / box.height * 2);
        caster.setFromCamera(spot, camera);
        const hits = caster.intersectObjects(targets, false).map(h => h.object.userData.piece);
        if (!hits.length) continue;
        // In X-ray the smallest bone wins, so the ones inside can be reached.
        const bones = hits.filter(p => !p.extra);
        return want.xray && bones.length ? bones.reduce((a, b) => b.size < a.size ? b : a) : hits[0];
      }
      return null;
    }

    function setHover(piece) {
      const bone = piece && !piece.extra ? piece : null;
      if (bone && pointer) on.hover(bone.id, pointer.x, pointer.y);
      if (bone === hovered) return;
      hovered = bone;
      if (!bone) on.hover(null);
      host.classList.toggle("pointing", !!bone);
      repaint();
    }

    // ---------- the camera ----------

    const FROM = { front: [0, 0.05, 1], back: [0, 0.05, -1], side: [1, 0.05, 0.12], corner: [0.75, 0.05, 1], top: [0, 1, 0.75] };

    function pose() { return { target: controls.target.clone(), place: new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target)) }; }

    // Fits bones in the picture. `room` above 1 leaves space around them, and `smallest` keeps tiny bones from filling it.
    function frame(ids, { from = "front", room = 1.08, smallest = 0, peek = false } = {}) {
      if (!pieces.size) { queued = [ids, { from, room, smallest, peek }]; return; }
      const spots = ids.flatMap(id => pieces.has(id) ? pieces.get(id).corners : []);
      if (!spots.length) return;
      if (peek && !before) before = flight ? flight.to : pose();
      if (!peek) before = null;
      const target = new THREE.Box3().setFromPoints(spots).getCenter(new THREE.Vector3());
      const away = new THREE.Vector3(...FROM[from]);
      // "side" and "corner" mean the outside, which is the other way for a bone on the right.
      if (target.x < -0.002) away.x *= -1;
      away.normalize();
      const across = new THREE.Vector3(0, 1, 0).cross(away).normalize(), up = new THREE.Vector3().crossVectors(away, across);
      const tall = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)), wide = tall * camera.aspect * (host.clientWidth > 700 ? 1 - 230 / host.clientWidth : 1);
      let far = 0;
      for (const spot of spots) {
        const s = spot.clone().sub(target), toward = s.dot(away);
        far = Math.max(far, toward + room * Math.abs(s.dot(across)) / wide, toward + room * Math.abs(s.dot(up)) / tall);
      }
      far = Math.max(far, smallest / Math.min(tall, wide), controls.minDistance);
      go({ target, place: new THREE.Spherical().setFromVector3(away.multiplyScalar(far)) });
    }

    function back() {
      if (before) go(before);
      before = null;
    }

    function go(to) {
      const start = pose();
      let turn = (to.place.theta - start.place.theta) % (2 * Math.PI);
      if (turn > Math.PI) turn -= 2 * Math.PI;
      if (turn < -Math.PI) turn += 2 * Math.PI;
      const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
      flight = { from: start, to, turn, began: null, lasts: still ? 0 : 550 + 350 * Math.min(1, Math.abs(turn) / Math.PI) };
      checkSight = true;
      draw();
    }

    // Swings around the skeleton instead of cutting through it.
    function fly(now) {
      const { from, to, turn, lasts } = flight;
      if (flight.began === null) flight.began = now;
      const t = lasts ? Math.min(1, (now - flight.began) / lasts) : 1, ease = t < 0.5 ? 4 * t * t * t : 1 - (2 - 2 * t) ** 3 / 2;
      const mix = (a, b) => a + (b - a) * ease;
      controls.target.lerpVectors(from.target, to.target, ease);
      const place = new THREE.Spherical(mix(from.place.radius, to.place.radius), mix(from.place.phi, to.place.phi), from.place.theta + turn * ease).makeSafe();
      camera.position.setFromSpherical(place).add(controls.target);
      if (t === 1) flight = null;
    }

    function move(change) {
      if (!pieces.size) return;
      const to = flight ? flight.to : pose();
      const { target } = to, place = to.place.clone();
      change(place);
      place.phi = Math.min(Math.PI - 0.05, Math.max(0.05, place.phi));
      place.radius = Math.min(controls.maxDistance, Math.max(controls.minDistance, place.radius));
      go({ target, place });
      flight.lasts = Math.min(flight.lasts, 220);
    }

    document.addEventListener("lookchange", () => { materials.clear(); if (pieces.size) { addFloor(); repaint(); } });
    load();

    return {
      paint, frame, back,
      turn: (x, y) => move(place => { place.theta += x; place.phi += y; }),
      zoom: times => move(place => { place.radius /= times; })
    };
  }

  return { open };
})();
