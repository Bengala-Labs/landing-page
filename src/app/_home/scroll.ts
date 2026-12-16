// One shared animation frame for every scroll-driven piece of the page.
type Listener = (time: number) => void;

const listeners = new Set<Listener>();
let raf = 0;

function tick(time: number) {
  listeners.forEach((f) => f(time));
  raf = requestAnimationFrame(tick);
}

export function onFrame(f: Listener) {
  listeners.add(f);
  if (!raf) raf = requestAnimationFrame(tick);
  return () => {
    listeners.delete(f);
    if (!listeners.size) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  };
}

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** How far the page has scrolled through a tall section whose child is sticky: 0 at its top, 1 at its end. */
export function progressOf(el: HTMLElement) {
  const r = el.getBoundingClientRect();
  const span = r.height - window.innerHeight;
  return span <= 0 ? 0 : clamp(-r.top / span);
}

/** True when the visitor allows motion and scripting runs (set by the inline script in page.tsx). */
export const motionOn = () => document.documentElement.classList.contains("motion");
