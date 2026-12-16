"use client";

import { useEffect } from "react";
import { motionOn, onFrame } from "./scroll";

type Item = { el: HTMLElement; top: number; h: number; speed: number; drift: number; fromTop: boolean };

/**
 * Depth for the whole page. Any element can opt in:
 *   data-speed="0.2"   moves vertically faster than the page (negative: slower, it sits further back)
 *   data-drift="-0.5"  slides sideways as it crosses the screen
 *   data-from="top"    measures from the top of the page instead of the middle of the screen (hero layers)
 * Only for elements outside pinned stages: their resting position is measured once per layout.
 */
export default function Parallax() {
  useEffect(() => {
    if (!motionOn()) return;
    let items: Item[] = [];

    const measure = () => {
      const els = Array.from(document.querySelectorAll<HTMLElement>("[data-speed], [data-drift]"));
      els.forEach((el) => (el.style.transform = ""));
      items = els.map((el) => {
        const r = el.getBoundingClientRect();
        return {
          el,
          top: r.top + window.scrollY,
          h: r.height,
          speed: Number(el.dataset.speed ?? 0),
          drift: Number(el.dataset.drift ?? 0),
          fromTop: el.dataset.from === "top",
        };
      });
    };

    measure();
    const ro = new ResizeObserver(() => measure());
    ro.observe(document.body);
    document.fonts.ready.then(measure);

    const off = onFrame(() => {
      const y = window.scrollY;
      const vh = window.innerHeight;
      // Sideways drift is in pixels: scale it down on narrow screens so rows never leave a phone.
      const k = Math.min(1, window.innerWidth / 1200);
      for (const it of items) {
        const d = it.fromTop ? -y : it.top + it.h / 2 - y - vh / 2;
        // Skip what is far off screen.
        if (!it.fromTop && Math.abs(d) > vh * 1.6) continue;
        const ty = d * it.speed;
        const tx = -d * it.drift * k;
        it.el.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0)`;
      }
    });
    return () => { off(); ro.disconnect(); };
  }, []);

  return null;
}
