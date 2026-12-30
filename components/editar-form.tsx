"use client";

import Link from "next/link";
import { useActionState } from "react";
import { guardarFicha } from "@/app/actions/pacientes";
import { FormError } from "@/components/field";
import { AnimalFields, SanitarioFields, TutorFields } from "@/components/paciente-fields";
import type { Paciente } from "@/lib/types";

export function EditarForm({ paciente, otras }: { paciente: Paciente; otras: number }) {
  const [state, action, pending] = useActionState(guardarFicha, null);

  return (
    <form
      className="sheet form-sheet"
      onSubmit={(event) => {
        event.preventDefault();
        action(new FormData(event.currentTarget));
      }}
    >
      <input type="hidden" name="paciente_id" value={paciente.id} />
      <FormError message={state?.error} />
      <section className="section">
        <h2>
          <em>01</em> Animal
        </h2>
        <AnimalFields paciente={paciente} />
      </section>
      <section className="section">
        <h2>
          <em>02</em> Tutor
        </h2>
        {otras > 0 ? (
          <p className="help">
            Este tutor tiene {otras} {otras === 1 ? "animal más" : "animales más"}. El contacto y el
            domicilio se actualizan en todas sus fichas.
          </p>
        ) : null}
        <TutorFields tutor={paciente.tutor} />
      </section>
      <section className="section">
        <h2>
          <em>03</em> Estado sanitario
        </h2>
        <SanitarioFields paciente={paciente} />
      </section>
      <div className="actions">
        <Link className="btn btn-line" href={`/pacientes/${paciente.id}`}>
          Volver
        </Link>
        <button className="btn btn-primary" disabled={pending}>
          {pending ? "Guardando…" : "Guardar cambios"}
        </button>
      </div>
    </form>
  );
}
