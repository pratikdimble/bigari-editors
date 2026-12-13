// Shared "is the visitor interacting?" signal. The heavy visuals (WebGL ocean, particles) only draw
// while the page is being scrolled or resized, plus a short tail so the motion eases out. When the
// visitor stops, they stop, so an idle tab costs almost nothing in GPU, CPU or battery.
let last = 0;
const subs = new Set();
let started = false;

export const poke = () => { last = performance.now(); subs.forEach((f) => f()); };
export const sinceActive = () => performance.now() - last;
export const onActive = (f) => { subs.add(f); return () => subs.delete(f); };

export function startActivity() {
  if (started) return;
  started = true;
  ['scroll', 'wheel', 'touchmove', 'keydown', 'resize'].forEach((e) => window.addEventListener(e, poke, { passive: true }));
}

// The preloader waits for the ocean's first frame, so the heavy setup happens behind the loader.
let oceanReady = false;
export const markOceanReady = () => { oceanReady = true; window.dispatchEvent(new Event('ocean:ready')); };
export const whenOceanReady = () => new Promise((res) => {
  if (oceanReady) res(); else window.addEventListener('ocean:ready', res, { once: true });
});

// Set when the preloader hands over to the page: the ocean's short ambient intro is timed from here.
export const shown = { t: 0 };
export const markShown = () => { shown.t = performance.now(); poke(); };
