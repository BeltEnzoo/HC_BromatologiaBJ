"use client";

import { useActionState } from "react";
import { login } from "@/app/actions/auth";
import { FormError } from "@/components/field";

export function LoginForm({ configured, next }: { configured: boolean; next?: string }) {
  const [state, action, pending] = useActionState(login, null);

  return (
    <form action={action} className="login-card sheet">
      <div className="mark">HC</div>
      <h1>Historias clínicas</h1>
      <p className="lede">Acceso del personal de la dirección.</p>
      {next ? <input type="hidden" name="next" value={next} /> : null}
      <label className="field" style={{ marginTop: "1rem" }}>
        <span className="field-label">Clave</span>
        <input type="password" name="password" autoComplete="current-password" required autoFocus />
      </label>
      <FormError message={state?.error} />
      {!configured ? (
        <p className="form-error">Falta definir STAFF_PASSWORD en el servidor.</p>
      ) : null}
      <button className="btn btn-primary" style={{ marginTop: "1rem", width: "100%" }} disabled={pending || !configured}>
        {pending ? "Entrando…" : "Entrar"}
      </button>
    </form>
  );
}
