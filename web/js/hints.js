// A device preference. Only the home screen changes it, so switching modes
// cannot turn an assisted puzzle into an independent solve mid-round.
const key = "kmg.noHints";
let locked = false;
try { locked = localStorage.getItem(key) === "true"; } catch { /* session only */ }

export function hintsLocked() {
  return locked;
}

export function lockHints(value) {
  locked = value;
  try { localStorage.setItem(key, String(value)); } catch { /* session only */ }
}
