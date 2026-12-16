"use client";

import { useRef, useState, type KeyboardEvent } from "react";

type Case = {
  id: string;
  tab: string;
  line: string;
  questions: string[];
  cols: string[];
  rows: { who: string; phone?: boolean; v: string[] }[];
  quote: string;
};

// Fictional campaigns built from the product's templates. Names and numbers are made up.
const CASES: Case[] = [
  {
    id: "nps",
    tab: "Satisfacción y NPS",
    line: "Pregunta qué tal lo hiciste, cliente por cliente, y mira la nota subir o bajar en vivo.",
    questions: ["Del 0 al 10, ¿qué tan probable es que nos recomiendes?", "¿Qué es lo que más valoras de nuestro servicio?", "¿Volverías a comprar con nosotros?"],
    cols: ["Recomendación", "Lo que más valora", "Volvería"],
    rows: [
      { who: "Rosa Vargas", v: ["8", "La confianza", "Sí"] },
      { who: "María Guzmán", v: ["7", "La atención telefónica", "Sí"] },
      { who: "Carlos Núñez", v: ["10", "La aplicación", "Sí"] },
    ],
    quote: "Diría que un 8, bien pero mejorable.",
  },
  {
    id: "cobranza",
    tab: "Cobranza preventiva",
    line: "Recuerda la cuota antes de que venza y anota la fecha en que cada cliente promete pagar.",
    questions: ["Tu cuota vence el día 20. ¿Ya tienes fecha para pagarla?", "¿Por qué canal vas a pagar?", "¿Te enviamos el enlace de pago por mensaje?"],
    cols: ["Promete pagar", "Canal", "Enlace"],
    rows: [
      { who: "Pedro Cabrera", v: ["18 de diciembre", "Aplicación", "Sí"] },
      { who: "Gabriela Rosario", v: ["20 de diciembre", "Sucursal", "No"] },
      { who: "Wilson Reyes", v: ["Pide un acuerdo", "Teléfono", "Sí"] },
    ],
    quote: "El viernes cobro y lo pago por la app.",
  },
  {
    id: "citas",
    tab: "Confirmación de citas",
    line: "Confirma o mueve cada cita un día antes, sin que nadie de tu equipo levante el teléfono.",
    questions: ["¿Confirmas tu cita del jueves a las 10:00 a. m.?", "¿Qué otro día te queda mejor?", "¿Vienes en persona o por videollamada?"],
    cols: ["Confirma", "Otro día", "Modalidad"],
    rows: [
      { who: "Altagracia Rodríguez", v: ["Sí", "—", "En persona"] },
      { who: "Ricardo Encarnación", v: ["No", "Lunes en la tarde", "Videollamada"] },
      { who: "Daniela Rodríguez", v: ["Sí", "—", "En persona"] },
    ],
    quote: "Mejor el lunes en la tarde, si se puede.",
  },
  {
    id: "leads",
    tab: "Cualificación de leads",
    line: "Habla con cada interesado primero y pasa a tus asesores solo los que están listos.",
    questions: ["¿Tu empresa tiene más de 50 empleados?", "¿Para cuándo piensas decidir?", "¿Quieres que un asesor te llame?"],
    cols: ["Más de 50", "Decide", "Asesor"],
    rows: [
      { who: "Yolanda Santana", v: ["Sí", "Este trimestre", "Sí"] },
      { who: "Wilson Martínez", v: ["No", "Sin fecha", "No"] },
      { who: "Gabriela Guzmán", v: ["Sí", "Este mes", "Sí"] },
    ],
    quote: "Sí, que me llame mañana temprano.",
  },
  {
    id: "encuestas",
    tab: "Encuestas sin lista",
    line: "Sin lista de contactos: Bengala marca números al azar por provincia y tipo de línea hasta llenar tu muestra.",
    questions: ["¿En qué provincia vives?", "¿Usas la banca en línea?", "Del 1 al 5, ¿qué tan satisfecho estás con tu banco?"],
    cols: ["Provincia", "Banca en línea", "Satisfacción"],
    rows: [
      { who: "+1 (809) 547-2210", phone: true, v: ["Santo Domingo", "Sí", "4"] },
      { who: "+1 (829) 581-0396", phone: true, v: ["Santiago", "No", "3"] },
      { who: "+1 (849) 266-7731", phone: true, v: ["La Romana", "Sí", "5"] },
    ],
    quote: "En Santiago. Y sí, uso la app del banco.",
  },
];

/** Clay-style tabbed showcase: one campaign per kind of call a team makes by hand today. */
export default function UseCases() {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const c = CASES[active];

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const next = (active + d + CASES.length) % CASES.length;
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    <div className="cases">
      <div className="cases__tabs" role="tablist" aria-label="Tipos de campaña" onKeyDown={onKey}>
        {CASES.map((x, i) => (
          <button
            key={x.id}
            ref={(b) => { tabs.current[i] = b; }}
            type="button"
            role="tab"
            id={`case-tab-${x.id}`}
            aria-controls={`case-panel-${x.id}`}
            aria-selected={i === active}
            tabIndex={i === active ? 0 : -1}
            className="cases__tab"
            onClick={() => setActive(i)}
          >
            {x.tab}
          </button>
        ))}
      </div>

      <div className="wide cases__stage" role="tabpanel" id={`case-panel-${c.id}`} aria-labelledby={`case-tab-${c.id}`} key={c.id}>
        <p className="cases__line">{c.line}</p>
        <div className="cases__scene">
          <div className="qcard">
            <p className="qcard__title">Lo que Lucía pregunta</p>
            <ol>
              {c.questions.map((q) => <li key={q}>{q}</li>)}
            </ol>
          </div>
          <div className="tcard">
            <table>
              <thead>
                <tr>
                  <th>{c.rows[0].phone ? "Teléfono" : "Nombre"}</th>
                  {c.cols.map((h) => <th key={h}>{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {c.rows.map((r) => (
                  <tr key={r.who}>
                    <td className={r.phone ? "num" : undefined}>{r.who}</td>
                    {r.v.map((v, i) => <td key={i}><span>{v}</span></td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="bubble"><span className="visually-hidden">Lo que dijo un cliente: </span><q>{c.quote}</q></p>
        </div>
        <p className="cases__note">Ejemplo con datos ficticios.</p>
      </div>
    </div>
  );
}
