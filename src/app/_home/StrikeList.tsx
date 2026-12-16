"use client";

import { useEffect, useRef } from "react";
import { motionOn, onFrame, seg } from "./scroll";

const ITEMS = [
  { manual: "Marcar, esperar, colgar y volver a marcar.", bengala: "Muchas llamadas a la vez, al ritmo que tú digas." },
  { manual: "Pasar las respuestas del papel a Excel.", bengala: "Cada respuesta cae en su columna, con lo que dijo el cliente." },
  { manual: "Perseguir a quien dijo «llámame más tarde».", bengala: "Los reintentos se programan solos, dentro de tu horario." },
  { manual: "Buscar a mano quién pidió que no lo llamen.", bengala: "La lista No llamar se cumple en todas tus campañas, al momento." },
  { manual: "Armar el informe a fin de mes.", bengala: "Analíticas en vivo y un informe en PDF listo para la gerencia." },
];

/** Each manual task gets struck through as it crosses the middle of the screen. */
export default function StrikeList() {
  const ref = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const list = ref.current;
    if (!list || !motionOn()) return;
    const rows = Array.from(list.querySelectorAll<HTMLElement>(".strike"));
    list.dataset.live = "";
    return onFrame(() => {
      const vh = window.innerHeight;
      rows.forEach((row) => {
        const r = row.getBoundingClientRect();
        const mid = r.top + r.height / 2;
        row.style.setProperty("--s", seg(vh * 0.72 - mid, 0, vh * 0.22).toFixed(3));
      });
    });
  }, []);

  return (
    <ol className="strikes" ref={ref}>
      {ITEMS.map((it) => (
        <li className="strike" key={it.manual}>
          <p className="strike__manual"><s>{it.manual}</s></p>
          <p className="strike__bengala">{it.bengala}</p>
        </li>
      ))}
    </ol>
  );
}
