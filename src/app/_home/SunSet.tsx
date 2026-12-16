"use client";

import { useEffect, useRef } from "react";
import { motionOn, onFrame, progressOf } from "./scroll";

/** "La lista no se acaba. El día sí." The sun (Sol) goes down behind the line while the page scrolls. */
export default function SunSet() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !motionOn()) return;
    let last = -1;
    return onFrame(() => {
      const p = progressOf(el);
      if (Math.abs(p - last) < 0.0005) return;
      last = p;
      el.style.setProperty("--sun", p.toFixed(4));
    });
  }, []);

  return (
    <div className="sunset__track" ref={ref}>
      <div className="sunset__stage">
        <div className="sunset__sky" aria-hidden="true">
          <span className="sunset__sun" />
        </div>
        <div className="container sunset__copy">
          <h2 id="sunset-title" className="sunset__title">
            <span className="sunset__a">La lista no se acaba.</span>
            <span className="sunset__b">El día sí.</span>
          </h2>
          <p className="sunset__lead">
            Con un teléfono por agente, la mitad de la lista se queda para mañana. Bengala llama a muchos clientes a la vez, dentro de tu horario, y tu equipo atiende solo las conversaciones que de verdad necesitan a una persona.
          </p>
        </div>
      </div>
    </div>
  );
}
