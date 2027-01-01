/*
  The pop-up that greets people on a phone or tablet before the home page. The words are in index.html.
  It shows once per visit, so coming back from a game doesn't bring it up again.
*/
(() => {
  const SEEN = "game-corner:hello";
  const box = document.getElementById("hello");

  // A finger is the main way to point on phones and tablets. Computers have a mouse or trackpad.
  if (!matchMedia("(pointer: coarse)").matches) return;
  try { if (sessionStorage.getItem(SEEN)) return; } catch { /* storage unavailable: show it */ }

  box.querySelector("button").addEventListener("click", () => box.close());
  box.addEventListener("close", () => {
    try { sessionStorage.setItem(SEEN, "1"); } catch { /* storage unavailable */ }
  });
  box.showModal();
})();
