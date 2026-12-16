"use client";

import { useEffect, useRef } from "react";
import { motionOn, onFrame } from "./scroll";


// A few lines of the example call on the next screen, played as live captions.
const CAPTIONS = [
  { who: "Lucía", role: "agent", text: "Del 0 al 10, ¿qué tan probable es que nos recomiendes?" },
  { who: "Rosa", role: "client", text: "Diría que un 8, bien pero mejorable." },
  { who: "Lucía", role: "agent", text: "¿Qué es lo que más valoras de nuestro servicio?" },
  { who: "Rosa", role: "client", text: "La confianza y la seguridad que me dan." },
  { who: "Lucía", role: "agent", text: "¿Volverías a comprar con nosotros?" },
  { who: "Rosa", role: "client", text: "Sí, seguiría con ustedes sin problema." },
] as const;

const CHAR_MS = 46;
const PAUSE_MS = 1100;
const BARS = 48;

type Row = { phone: string; name: string; status: "done" | "live" | "wait"; nps?: string; values?: string; again?: string };

// Fictional contacts, the same ones the product screenshots use.
const ROWS: Row[] = [
  { phone: "+1 (809) 830-9835", name: "Rosa Vargas", status: "live" },
  { phone: "+1 (829) 970-1079", name: "María Guzmán", status: "done", nps: "7", values: "La atención telefónica", again: "Sí" },
  { phone: "+1 (829) 765-1490", name: "Carlos Núñez", status: "done", nps: "10", values: "La aplicación", again: "Sí" },
  { phone: "+1 (849) 424-3483", name: "Pedro Cabrera", status: "wait" },
  { phone: "+1 (829) 545-4944", name: "Gabriela Rosario", status: "wait" },
];

// Which caption fills which of Rosa's cells.
const FILLS = { nps: 1, values: 3, again: 5 } as const;
const ROSA = { nps: "8", values: "La confianza", again: "Sí" };
const HOLD_MS = 2600;

const STATUS = { done: "Completada", live: "En llamada", wait: "Pendiente" } as const;

/** The hero's scene: a campaign table, and the call that is filling its first row right now. */
export function CallBoard() {
  const scene = useRef<HTMLDivElement>(null);
  const text = useRef<HTMLSpanElement>(null);
  const who = useRef<HTMLSpanElement>(null);
  const clock = useRef<HTMLSpanElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = scene.current;
    const cv = canvas.current;
    if (!el || !cv || !motionOn()) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const root = document.documentElement;
    const color = getComputedStyle(cv).color;
    const dim = getComputedStyle(cv).getPropertyValue("--bar-dim").trim() || color;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const size = () => {
      const r = cv.getBoundingClientRect();
      cv.width = Math.round(r.width * dpr);
      cv.height = Math.round(r.height * dpr);
    };
    size();
    window.addEventListener("resize", size);

    const cells = Array.from(el.querySelectorAll<HTMLElement>("[data-fill]"));
    const status = el.querySelector<HTMLElement>("[data-rosa-status]");
    const levels = new Float32Array(BARS);
    const start = performance.now() + 1500; // the call connects after the headline lands
    const durations = [...CAPTIONS.map((c) => c.text.length * CHAR_MS + PAUSE_MS), HOLD_MS];
    const total = durations.reduce((a, b) => a + b, 0);
    let shown = -1;
    let level = 0;
    let visible = true;
    const vis = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    vis.observe(el);

    const setState = (said: number, done: boolean) => {
      cells.forEach((c) => c.classList.toggle("is-on", said > Number(c.dataset.fill)));
      if (status) { status.dataset.status = done ? "done" : "live"; status.textContent = done ? STATUS.done : STATUS.live; }
      if (done) el.dataset.done = "";
      else delete el.dataset.done;
    };

    const off = onFrame((now) => {
      if (!visible) { root.dataset.voice = "0"; return; }
      const t = now - start;
      let speaking = false;
      if (t < 0) {
        if (shown !== -2) { shown = -2; if (text.current) text.current.textContent = "Llamando a Rosa Vargas…"; if (who.current) who.current.textContent = "Lucía"; el.dataset.role = "agent"; setState(0, false); }
      } else {
        let local = t % total;
        let i = 0;
        while (local > durations[i]) { local -= durations[i]; i++; }
        if (i >= CAPTIONS.length) {
          if (shown !== i) {
            shown = i;
            if (who.current) who.current.textContent = "Lucía";
            el.dataset.role = "agent";
            if (text.current) text.current.textContent = "Llamada completada. Marcando el siguiente número…";
            setState(CAPTIONS.length, true);
          }
        } else {
          const c = CAPTIONS[i];
          const count = Math.min(c.text.length, Math.floor(local / CHAR_MS));
          speaking = count < c.text.length;
          if (i !== shown) {
            shown = i;
            if (who.current) who.current.textContent = c.who;
            el.dataset.role = c.role;
          }
          if (text.current) text.current.textContent = c.text.slice(0, count);
          setState(count === c.text.length ? i + 1 : i, false);
        }
        if (clock.current) {
          const s = Math.floor((t % total) / 1000) + 9;
          clock.current.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
        }
      }
      // The voice level eases toward speech or silence; the headline reads it.
      level += ((speaking ? 1 : 0) - level) * 0.12;
      root.dataset.voice = level.toFixed(3);

      for (let b = 0; b < BARS - 1; b++) levels[b] = levels[b + 1];
      levels[BARS - 1] = level * (0.25 + 0.75 * Math.abs(Math.sin(now * 0.021) * Math.sin(now * 0.0063 + 1)));
      const w = cv.width, h = cv.height, gap = w / BARS, bw = Math.max(2, gap * 0.42);
      ctx.clearRect(0, 0, w, h);
      for (let b = 0; b < BARS; b++) {
        const bh = Math.max(bw, levels[b] * h * 0.92);
        ctx.fillStyle = levels[b] > 0.04 ? color : dim;
        const x = b * gap + (gap - bw) / 2, y = (h - bh) / 2;
        ctx.beginPath();
        ctx.roundRect(x, y, bw, bh, bw / 2);
        ctx.fill();
      }
    });
    return () => { off(); vis.disconnect(); window.removeEventListener("resize", size); root.dataset.voice = "0"; };
  }, []);

  return (
    <div className="scene" ref={scene} data-role="client" aria-hidden="true">
      <div className="board" data-speed="0.05" data-from="top">
        <div className="board__bar">
          <span className="board__title">Encuesta de satisfacción</span>
          <span className="board__tab">Respuestas</span>
        </div>
        <table className="board__table">
          <thead>
            <tr>
              <th>Teléfono</th>
              <th className="board__name">Nombre</th>
              <th>Estado</th>
              <th>Recomendación</th>
              <th className="board__wide">Lo que más valora</th>
              <th className="board__wide">Volvería a comprar</th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map((r, i) => {
              const rosa = i === 0;
              const cell = (k: keyof typeof FILLS, cls?: string) =>
                rosa ? (
                  <td className={cls} data-fill={FILLS[k]}><span>{ROSA[k]}</span></td>
                ) : (
                  <td className={cls}>{r[k] ? <span>{r[k]}</span> : <span className="board__empty">—</span>}</td>
                );
              return (
                <tr key={r.phone} data-row={rosa ? "rosa" : undefined}>
                  <td className="num board__phone">{r.phone}</td>
                  <td className="board__name">{r.name}</td>
                  <td>
                    <span className="status" data-status={rosa ? "done" : r.status} data-rosa-status={rosa ? "" : undefined}>
                      {rosa ? STATUS.done : STATUS[r.status]}
                    </span>
                  </td>
                  {cell("nps", "num")}
                  {cell("values", "board__wide")}
                  {cell("again", "board__wide")}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="callcard" data-speed="-0.12" data-from="top">
        <div className="callcard__head">
          <span className="callcard__avatar" />
          <span className="callcard__who">
            <span ref={who}>Rosa</span>
            <span className="callcard__sub">Lucía llama a Rosa Vargas</span>
          </span>
          <span className="callcard__clock num" ref={clock}>1:05</span>
        </div>
        <p className="callcard__text"><span ref={text}>{CAPTIONS[5].text}</span></p>
        <canvas className="callcard__wave" ref={canvas} />
      </div>

      <span className="chip chip--a" data-speed="-0.22" data-from="top">Aviso de grabación dicho</span>
      <span className="chip chip--b" data-speed="0.16" data-from="top">Reintento a las 3:40 p.&nbsp;m.</span>
    </div>
  );
}
