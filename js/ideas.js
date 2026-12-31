/* The note pad on the homepage: ideas are saved in this browser, and can be sent to the project's issues on GitHub. */
(() => {
  const ISSUES = "https://github.com/reedmusial/game-corner/issues";
  const $ = id => document.getElementById(id);
  const load = () => WB.get("ideas", []);   // [{ text, sent }], newest first; read fresh each time in case another tab changed it
  const pad = $("ideas");
  const save = ideas => { WB.set("ideas", ideas); draw(); };

  const button = (text, label, onClick) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = text;
    b.setAttribute("aria-label", label);
    b.addEventListener("click", onClick);
    return b;
  };

  // GitHub opens with the idea filled in; nothing is posted until the person submits it there.
  function issueLink(text) {
    const line = text.split("\n")[0];
    const title = line.length > 70 ? line.slice(0, 67).trimEnd() + "..." : line;
    return `${ISSUES}/new?title=${encodeURIComponent(title)}&body=${encodeURIComponent(`${text}\n\nSent from the Game Corner note pad.`)}`;
  }

  function draw() {
    const ideas = load();
    $("idea-count").textContent = ideas.length ? `${ideas.length} in your note pad` : "Jot it in the note pad";
    $("idea-list").replaceChildren(...ideas.map((idea, i) => {
      const item = document.createElement("li"), text = document.createElement("p"), send = document.createElement("a");
      text.textContent = idea.text;
      send.href = issueLink(idea.text);
      send.target = "_blank";
      send.rel = "noopener";
      send.textContent = idea.sent ? "Send again" : "Send";
      send.setAttribute("aria-label", `${send.textContent}: ${idea.text}`);
      send.addEventListener("click", () => setTimeout(() => {   // after the link has opened
        const ideas = load();
        if (ideas[i]?.text === idea.text) { ideas[i].sent = true; save(ideas); }
      }));
      item.append(text, send, button("Delete", `Delete: ${idea.text}`, () => remove(i, idea)));
      return item;
    }));
  }

  function remove(i, idea) {
    const ideas = load();
    if (ideas[i]?.text !== idea.text) return draw();
    ideas.splice(i, 1);
    save(ideas);
    const undo = button("Undo", "Undo delete", () => {
      const now = load();
      now.splice(i, 0, idea);
      save(now);
      $("idea-status").textContent = "";
      $("idea").focus();
    });
    $("idea-status").replaceChildren("Deleted. ", undo);
    undo.focus();
  }

  $("idea-form").addEventListener("submit", e => {
    e.preventDefault();
    const text = $("idea").value.trim();
    $("idea").focus();
    if (!text) return;
    $("idea").value = "";
    save([{ text }, ...load()]);
    $("idea-status").textContent = "Saved.";
  });
  // Enter adds the idea; Shift+Enter starts a new line.
  $("idea").addEventListener("keydown", e => {
    if (e.key !== "Enter" || e.shiftKey || e.isComposing) return;
    e.preventDefault();
    $("idea-form").requestSubmit();
  });
  addEventListener("storage", draw);

  $("open-ideas").addEventListener("click", () => { pad.showModal(); $("idea").focus(); });
  $("close-ideas").addEventListener("click", () => pad.close());
  pad.addEventListener("click", e => { if (e.target === pad) pad.close(); });   // outside the pad

  $("sent-ideas").href = ISSUES;
  draw();
})();
