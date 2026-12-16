"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef } from "react";
import { motionOn, onFrame, progressOf } from "./scroll";

export type Step = { title: string; body: string; src: string; width: number; height: number; alt: string };

/** Four steps in a row that slides sideways while the section is pinned (wide screens). */
export default function StepsTrack({ steps }: { steps: Step[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const el = ref.current;
    const track = rail.current;
    if (!el || !track || !motionOn()) return;
    const wide = window.matchMedia("(min-width: 60rem)");
    let shift = 0;
    const measure = () => {
      shift = Math.max(0, track.scrollWidth - (track.parentElement?.clientWidth ?? window.innerWidth));
      el.style.setProperty("--rail-shift", `${shift}px`);
    };
    measure();
    window.addEventListener("resize", measure);
    const shots = Array.from(track.querySelectorAll<HTMLElement>(".step__shot img"));
    const off = onFrame(() => {
      if (!wide.matches) { track.style.transform = ""; shots.forEach((s) => (s.style.transform = "")); return; }
      const p = progressOf(el);
      track.style.transform = `translate3d(${(-p * shift).toFixed(1)}px,0,0)`;
      // Each picture slides a little against its card, so it looks deeper than the card.
      const mid = window.innerWidth / 2;
      shots.forEach((img) => {
        const r = img.parentElement!.getBoundingClientRect();
        const d = (r.left + r.width / 2 - mid) / window.innerWidth;
        img.style.transform = `translate3d(${(-d * 9).toFixed(2)}%,0,0) scale(1.14)`;
      });
      el.style.setProperty("--steps-p", p.toFixed(4));
    });
    return () => { off(); window.removeEventListener("resize", measure); };
  }, []);

  return (
    <div className="steps__track" ref={ref}>
      <div className="steps__stage">
        <div className="container steps__head">
          <h2 id="steps-title" className="rv"><span className="ln">De la lista a la primera llamada,</span> <span className="ln ln--accent">sin programar nada.</span></h2>
          <span className="steps__progress" aria-hidden="true"><span /></span>
        </div>
        <ol className="steps__rail" ref={rail}>
          {steps.map((s, i) => (
            <li className="step" key={s.title}>
              <div className="step__text">
                <span className="step__n" aria-hidden="true">{i + 1}</span>
                <h3>{s.title}</h3>
                <p>{s.body}</p>
              </div>
              <figure className="step__shot">
                <img src={s.src} width={s.width} height={s.height} alt={s.alt} loading="lazy" />
              </figure>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
