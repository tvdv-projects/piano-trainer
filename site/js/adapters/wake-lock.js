// Scherm aan laten (Screen Wake Lock API). Werkt in Chrome op Android en in Safari op iPhone/iPad (iOS 16.4+);
// waar het niet bestaat, gebeurt er niets. Het slot vervalt als de app naar de achtergrond gaat; bij terugkomen vragen we opnieuw.
let lock = null, want = false;

async function request() {
  if (!want || lock || document.hidden || !('wakeLock' in navigator)) return;
  try {
    lock = await navigator.wakeLock.request('screen');
    lock.addEventListener('release', () => { lock = null; });
  } catch (e) { lock = null; /* bijv. batterijbesparing: dan gaat het scherm gewoon uit */ }
}

/** @param {boolean} on  scherm aan houden (true) of weer normaal (false) */
export function keepAwake(on) {
  want = !!on;
  if (want) request();
  else if (lock) { lock.release().catch(() => {}); lock = null; }
}

document.addEventListener('visibilitychange', () => { if (!document.hidden) request(); });
