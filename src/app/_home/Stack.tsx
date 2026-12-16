"use client";

import { useEffect } from "react";
import { clamp, motionOn, onFrame } from "./scroll";

/**
 * The stacked panels: each one sticks under the nav and the next slides over it.
 * Sets two variables per panel for the CSS:
 *   --e  0 while the panel is below the screen, 1 once it has risen into place
 *   --c  0 while it is on top, 1 once the next panel has covered it
 */
export default function Stack() {
  useEffect(() => {
    if (!motionOn()) return;
    const panels = Array.from(document.querySelectorAll<HTMLElement>(".panel"));
    const last = { e: [] as number[], c: [] as number[] };
    return onFrame(() => {
      const vh = window.innerHeight;
      const tops = panels.map((p) => p.getBoundingClientRect().top);
      const stick = parseFloat(getComputedStyle(panels[0]).top) || 0;
      panels.forEach((p, i) => {
        const e = clamp((vh - tops[i]) / (vh - stick));
        const next = tops[i + 1];
        const c = next === undefined ? 0 : clamp((vh - next) / (vh - stick));
        if (Math.abs(e - (last.e[i] ?? -1)) > 0.001) { p.style.setProperty("--e", e.toFixed(3)); last.e[i] = e; }
        if (Math.abs(c - (last.c[i] ?? -1)) > 0.001) { p.style.setProperty("--c", c.toFixed(3)); last.c[i] = c; }
      });
    });
  }, []);

  return null;
}
