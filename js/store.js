/*
  Saves game settings, scores and colors in the player's own browser. Nothing is sent anywhere.

    WB.get("periodic.settings", {})      read a value (second argument is the fallback)
    WB.set("periodic.settings", {...})   save a value
*/
window.WB = (() => {
  const PREFIX = "wb.";
  let memory = {};   // values the browser wouldn't store (blocked or full); lasts until the page closes

  function get(key, fallback) {
    if (key in memory) return memory[key];
    try {
      const raw = localStorage.getItem(PREFIX + key);
      if (raw !== null) return JSON.parse(raw);
    } catch (e) { /* blocked or damaged: fall through */ }
    return fallback;
  }

  function set(key, value) {
    try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); delete memory[key]; }
    catch (e) { memory[key] = value; }
  }

  // Everything saved, as text for a backup file.
  function exportAll() {
    const data = {};
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key.startsWith(PREFIX)) continue;
      try { data[key] = JSON.parse(localStorage.getItem(key)); } catch (e) { /* damaged: leave it out */ }
    }
    for (const key in memory) data[PREFIX + key] = memory[key];
    return JSON.stringify({ app: "workbench", savedAt: new Date().toISOString(), data }, null, 2);
  }

  // Replaces what's saved with a backup. Throws if the text isn't one.
  function importAll(text) {
    const backup = JSON.parse(text);
    if (backup.app !== "workbench" || !backup.data || typeof backup.data !== "object") throw new Error("Not a backup file");
    Object.keys(localStorage).filter(k => k.startsWith(PREFIX)).forEach(k => localStorage.removeItem(k));
    memory = {};
    for (const [key, value] of Object.entries(backup.data)) {
      if (key.startsWith(PREFIX)) localStorage.setItem(key, JSON.stringify(value));
    }
  }

  return { get, set, exportAll, importAll };
})();
