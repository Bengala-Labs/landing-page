"use client";

import { useState, type FormEvent } from "react";

// The same Formspree form the previous site used for access requests.
const ENDPOINT = "https://formspree.io/f/mqpaorpv";

type Status = { tone: "idle" | "error" | "success"; text: string };

export default function DemoForm() {
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<Status>({ tone: "idle", text: "" });

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fields = Array.from(form.querySelectorAll<HTMLInputElement>("input[required]"));
    fields.forEach((f) => f.setAttribute("aria-invalid", String(!f.checkValidity())));
    const firstBad = fields.find((f) => !f.checkValidity());
    if (firstBad) {
      setStatus({ tone: "error", text: firstBad.type === "email" ? "Revisa el correo: escríbelo como nombre@empresa.com." : "Completa los campos marcados para poder enviarla." });
      firstBad.focus();
      return;
    }
    setBusy(true);
    setStatus({ tone: "idle", text: "Enviando tu solicitud…" });
    try {
      const data = new FormData(form);
      data.append("_subject", "Solicitud de demostración desde bengala.ai");
      const res = await fetch(ENDPOINT, { method: "POST", body: data, headers: { Accept: "application/json" } });
      if (!res.ok) throw new Error(String(res.status));
      const email = String(data.get("email") ?? "").trim();
      form.reset();
      setStatus({ tone: "success", text: `Recibimos tu solicitud. Te escribiremos a ${email} para coordinar la demostración.` });
    } catch {
      setStatus({ tone: "error", text: "No pudimos enviar tu solicitud. Intenta de nuevo en un minuto o escríbenos a hola@bengala.ai." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="form" onSubmit={onSubmit} noValidate aria-describedby="demo-help">
      <div className="field">
        <label htmlFor="d-name">Nombre y apellido</label>
        <input id="d-name" name="name" type="text" autoComplete="name" required />
      </div>
      <div className="field">
        <label htmlFor="d-email">Correo de trabajo</label>
        <input id="d-email" name="email" type="email" autoComplete="email" inputMode="email" required />
      </div>
      <div className="field">
        <label htmlFor="d-company">Empresa</label>
        <input id="d-company" name="company" type="text" autoComplete="organization" required />
      </div>
      <div className="field">
        <label htmlFor="d-role">Cargo</label>
        <input id="d-role" name="role" type="text" autoComplete="organization-title" />
      </div>
      <div className="field">
        <label htmlFor="d-team">Agentes en tu equipo</label>
        <select id="d-team" name="team_size" defaultValue="">
          <option value="" disabled>Elige una opción</option>
          <option>1 a 10</option>
          <option>11 a 50</option>
          <option>51 a 200</option>
          <option>Más de 200</option>
        </select>
      </div>
      <div className="field">
        <label htmlFor="d-volume">Llamadas al mes</label>
        <select id="d-volume" name="monthly_calls" defaultValue="">
          <option value="" disabled>Elige una opción</option>
          <option>Menos de 5,000</option>
          <option>5,000 a 50,000</option>
          <option>Más de 50,000</option>
        </select>
      </div>
      <div className="form__foot">
        <button className="btn" type="submit" disabled={busy} aria-busy={busy || undefined}>
          {busy ? "Enviando…" : "Solicitar demostración"}
        </button>
        <p id="demo-help" className="form__help" aria-live="polite" data-tone={status.tone}>{status.text}</p>
      </div>
    </form>
  );
}
