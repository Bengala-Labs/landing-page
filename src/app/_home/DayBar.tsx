"use client";

import { useEffect, useState } from "react";

const fmt = (h: number, m = 0) => {
  const suffix = h < 12 || h === 24 ? "a.\u00a0m." : "p.\u00a0m.";
  const hh = h % 12 === 0 ? 12 : h % 12;
  return `${hh}:${String(m).padStart(2, "0")}\u00a0${suffix}`;
};

function nowInSantoDomingo() {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: "America/Santo_Domingo", hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(new Date());
  const h = Number(parts.find((p) => p.type === "hour")?.value ?? 0);
  const m = Number(parts.find((p) => p.type === "minute")?.value ?? 0);
  return { h, m };
}

const pct = (h: number) => `${((h / 24) * 100).toFixed(3)}%`;

/** The 24 hours of a Dominican day: INDOTEL's calling window, a campaign's own hours, and now. */
export default function DayBar() {
  const [now, setNow] = useState<{ h: number; m: number } | null>(null);

  useEffect(() => {
    const tick = () => setNow(nowInSantoDomingo());
    tick();
    const id = window.setInterval(tick, 30_000);
    return () => window.clearInterval(id);
  }, []);

  const at = now ? now.h + now.m / 60 : null;
  const inCampaign = at !== null && at >= 9 && at < 20;
  const inIndotel = at !== null && at >= 6 && at < 21;
  const status = at === null
    ? ""
    : inCampaign
      ? "y tu campaña puede llamar."
      : inIndotel
        ? "y estás fuera de tu horario: la campaña espera."
        : `y estás fuera del horario del INDOTEL: la campaña espera hasta las ${fmt(9)}`;

  return (
    <figure className="day">
      <div className="day__bar" role="img" aria-label="Horario permitido por el INDOTEL de 6:00 a. m. a 9:00 p. m.; horario de ejemplo de una campaña de 9:00 a. m. a 8:00 p. m.">
        <span className="day__indotel" style={{ left: pct(6), width: pct(15) }}>
          <span>INDOTEL</span>
        </span>
        <span className="day__campaign" style={{ left: pct(9), width: pct(11) }}>
          <span>Tu horario</span>
        </span>
        {at !== null && (
          <span className="day__now" style={{ left: pct(at) }} data-edge={at > 19 ? "end" : at < 4 ? "start" : undefined}>
            <span className="num">{fmt(now!.h, now!.m)}</span>
          </span>
        )}
      </div>
      <div className="day__scale" aria-hidden="true">
        {[0, 6, 12, 18, 21].map((h) => (
          <span key={h} style={{ left: pct(h) }} data-key={h === 6 || h === 21 || undefined}>{fmt(h).replace(":00", "")}</span>
        ))}
      </div>
      <figcaption className="day__cap">
        {at === null ? "Hora de Santo Domingo." : <>En Santo Domingo son las <span className="num">{fmt(now!.h, now!.m)}</span> {status}</>}
      </figcaption>
    </figure>
  );
}
