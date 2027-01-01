/* Small helpers shared by Morse Code, Braille and Mental Math: random picks, and sounds. */
window.Tips = (() => {
  const between = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = list => list[between(0, list.length - 1)];
  const shuffle = list => list.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(p => p[1]);
  const asObject = v => v && typeof v === "object" && !Array.isArray(v) ? v : {};
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

  // Settings saved by an older version, or damaged, fall back to the first choice.
  function settingsFor(key, choices) {
    const saved = asObject(WB.get(key, {}));
    return Object.fromEntries(Object.entries(choices).map(([name, options]) => [name, Object.hasOwn(options, saved[name]) ? saved[name] : Object.keys(options)[0]]));
  }

  // ---------- sound ----------

  let audio;
  function ready() {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    audio.resume?.()?.catch?.(() => {});   // phones start it paused
    return audio;
  }

  // Plays a note `wait` seconds from now. Without a length it goes on until the function it returns is called.
  function note(hz, { wait = 0, length = 0, type = "sine", loud = 0.1 } = {}) {
    try {
      const to = ready(), tone = to.createOscillator(), volume = to.createGain(), level = volume.gain, at = to.currentTime + wait;
      const end = when => {
        level.setValueAtTime(loud, when);
        level.exponentialRampToValueAtTime(0.0001, when + 0.012);
        tone.stop(when + 0.02);
      };
      tone.type = type;
      tone.frequency.value = hz;
      level.setValueAtTime(0.0001, at);
      level.exponentialRampToValueAtTime(loud, at + 0.008);
      tone.connect(volume).connect(to.destination);
      tone.start(at);
      if (length) end(at + length);
      return () => { try { level.cancelScheduledValues?.(to.currentTime); end(to.currentTime); } catch (e) { /* already over */ } };
    } catch (e) { return () => {}; /* no sound available */ }
  }

  function beep(ok) {
    if (!WB.look.soundOn()) return;
    (ok ? [660, 990] : [220, 165]).forEach((hz, i) => note(hz, { wait: i * 0.08, length: 0.13, type: ok ? "sine" : "triangle" }));
  }

  return { between, pick, shuffle, asObject, esc, settingsFor, note, beep };
})();
