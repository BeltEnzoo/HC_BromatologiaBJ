"use client";

import Link from "next/link";
import { useActionState } from "react";
import { corregirAtencion } from "@/app/actions/pacientes";
import { AtencionFields } from "@/components/atencion-fields";
import { Field, FormError } from "@/components/field";
import type { Consulta } from "@/lib/types";

export function CorregirForm({ pacienteId, consulta }: { pacienteId: string; consulta: Consulta }) {
  const [state, action, pending] = useActionState(corregirAtencion, null);

  return (
    <form
      className="sheet form-sheet"
      onSubmit={(event) => {
        event.preventDefault();
        action(new FormData(event.currentTarget));
      }}
    >
      <input type="hidden" name="paciente_id" value={pacienteId} />
      <input type="hidden" name="consulta_id" value={consulta.id} />
      <FormError message={state?.error} />
      <section className="section">
        <h2>Atención</h2>
        <AtencionFields consulta={consulta} />
      </section>
      <section className="section">
        <Field label="Motivo de la corrección" hint="Queda asentado en la ficha.">
          <textarea name="correccion" maxLength={400} required minLength={4} />
        </Field>
      </section>
      <div className="actions">
        <Link className="btn btn-line" href={`/pacientes/${pacienteId}`}>
          Volver
        </Link>
        <button className="btn btn-primary" disabled={pending}>
          {pending ? "Guardando…" : "Guardar corrección"}
        </button>
      </div>
    </form>
  );
}
