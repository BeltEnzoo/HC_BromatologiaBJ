"use client";

import Link from "next/link";
import { useActionState } from "react";
import { crearHistoria } from "@/app/actions/pacientes";
import { AtencionFields } from "@/components/atencion-fields";
import { FormError } from "@/components/field";
import { AnimalFields, SanitarioFields } from "@/components/paciente-fields";
import { TutorPicker } from "@/components/tutor-picker";

export function HistoriaForm() {
  const [state, action, pending] = useActionState(crearHistoria, null);

  return (
    <form
      className="sheet form-sheet"
      onSubmit={(event) => {
        event.preventDefault();
        action(new FormData(event.currentTarget));
      }}
    >
      <FormError message={state?.error} />
      <section className="section">
        <h2>
          <em>01</em> Animal
        </h2>
        <AnimalFields />
      </section>
      <section className="section">
        <h2>
          <em>02</em> Tutor
        </h2>
        <TutorPicker />
      </section>
      <section className="section">
        <h2>
          <em>03</em> Estado sanitario
        </h2>
        <SanitarioFields />
      </section>
      <section className="section">
        <h2>
          <em>04</em> Atención de hoy
        </h2>
        <p className="help">El ayuno queda en la atención, porque cambia según el día.</p>
        <AtencionFields />
      </section>
      <div className="actions">
        <Link className="btn btn-line" href="/">
          Cancelar
        </Link>
        <button className="btn btn-primary" disabled={pending}>
          {pending ? "Guardando…" : "Guardar historia"}
        </button>
      </div>
    </form>
  );
}
