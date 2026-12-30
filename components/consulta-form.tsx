"use client";

import { useActionState } from "react";
import { registrarAtencion } from "@/app/actions/pacientes";
import { AtencionFields } from "@/components/atencion-fields";
import { FormError } from "@/components/field";

export function ConsultaForm({ pacienteId }: { pacienteId: string }) {
  const [state, action, pending] = useActionState(registrarAtencion, null);

  return (
    <form
      className="sheet form-sheet"
      onSubmit={(event) => {
        event.preventDefault();
        action(new FormData(event.currentTarget));
      }}
    >
      <input type="hidden" name="paciente_id" value={pacienteId} />
      <FormError message={state?.error} />
      <section className="section">
        <h2>
          <em>Nueva</em> Atención
        </h2>
        <AtencionFields />
      </section>
      <div className="actions">
        <button className="btn btn-primary" disabled={pending}>
          {pending ? "Guardando…" : "Registrar atención"}
        </button>
      </div>
    </form>
  );
}
