"use client";

import { useState } from "react";
import { Choices, Field } from "@/components/field";
import { ProfesionalInput } from "@/components/profesional-input";
import { HIDRATACION, MOTIVOS, MUCOSAS } from "@/lib/constants";
import { todayAR } from "@/lib/format";

export function AtencionFields() {
  const [motivo, setMotivo] = useState("");

  return (
    <div className="grid-2">
      <Field label="Fecha">
        <input type="date" name="fecha" defaultValue={todayAR()} required />
      </Field>
      <Field label="Profesional">
        <ProfesionalInput />
      </Field>
      <Field label="Motivo" className={motivo === "Otro" ? "" : "span-2"}>
        <select name="motivo" required defaultValue="" onChange={(event) => setMotivo(event.target.value)}>
          <option value="" disabled>
            Elegir…
          </option>
          {MOTIVOS.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </Field>
      {motivo === "Otro" ? (
        <Field label="Cuál">
          <input name="motivo_detalle" maxLength={160} required />
        </Field>
      ) : null}
      <div className="span-2">
        <Choices
          name="ayuno"
          legend="Ayuno"
          options={[
            { value: "si", label: "Sí" },
            { value: "no", label: "No" },
          ]}
        />
      </div>
      <details className="exam span-2">
        <summary>Examen clínico, diagnóstico y tratamiento</summary>
        <div className="grid-2">
          <Field label="Anamnesis" className="span-2">
            <textarea name="anamnesis" maxLength={2000} />
          </Field>
          <Field label="Peso del día" hint="Si lo dejás vacío, se usa el de la ficha.">
            <input name="consulta_peso_kg" inputMode="decimal" placeholder="0,0" />
          </Field>
          <Field label="Temperatura °C">
            <input name="temperatura" inputMode="decimal" placeholder="38,5" />
          </Field>
          <Field label="Frecuencia cardíaca">
            <input name="frecuencia_cardiaca" inputMode="numeric" />
          </Field>
          <Field label="Frecuencia respiratoria">
            <input name="frecuencia_respiratoria" inputMode="numeric" />
          </Field>
          <Field label="Mucosas">
            <select name="mucosas" defaultValue="">
              <option value="">No consta</option>
              {MUCOSAS.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </Field>
          <Field label="Hidratación">
            <select name="hidratacion" defaultValue="">
              <option value="">No consta</option>
              {HIDRATACION.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </Field>
          <Field label="Diagnóstico" className="span-2">
            <input name="diagnostico" maxLength={500} />
          </Field>
          <Field label="Tratamiento" className="span-2">
            <textarea name="tratamiento" maxLength={2000} />
          </Field>
          <Field label="Observaciones de la atención" className="span-2">
            <textarea name="consulta_observaciones" maxLength={2000} />
          </Field>
        </div>
      </details>
    </div>
  );
}
