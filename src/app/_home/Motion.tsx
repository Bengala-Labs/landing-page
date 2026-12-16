"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { motionOn, onFrame } from "./scroll";

/** Page-wide motion: smooth scrolling, the nav's scrolled state, and the heading reveals. */
export default function Motion() {
  useEffect(() => {
    const root = document.documentElement;
    const nav = document.querySelector<HTMLElement>(".nav");
    const offNav = onFrame(() => nav?.classList.toggle("is-scrolled", window.scrollY > 24));

    // Headings unmask once as their box enters (measured on the parent: the heading itself is clipped until then).
    let pending = Array.from(document.querySelectorAll<HTMLElement>(".rv"));
    const offReveal = onFrame(() => {
      if (!pending.length) return;
      const line = window.innerHeight * 0.9;
      pending = pending.filter((el) => {
        const r = (el.parentElement ?? el).getBoundingClientRect();
        if (r.top < line && r.bottom > 0) { el.classList.add("is-in"); return false; }
        return true;
      });
    });

    if (!motionOn()) return () => { offNav(); offReveal(); };

    const lenis = new Lenis({ lerp: 0.11, anchors: { offset: -24 }, autoRaf: true });
    root.classList.add("lenis-on");
    return () => {
      offNav();
      offReveal();
      lenis.destroy();
      root.classList.remove("lenis-on");
    };
  }, []);

  return null;
}
