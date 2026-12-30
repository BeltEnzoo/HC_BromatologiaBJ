"use client";

import { useState } from "react";
import { Choices, Field } from "@/components/field";
import { ProfesionalInput } from "@/components/profesional-input";
import { HIDRATACION, MOTIVOS, MUCOSAS } from "@/lib/constants";
import { todayAR } from "@/lib/format";
import type { Consulta } from "@/lib/types";

function decimal(value: number | null) {
  if (value == null) return "";
  return String(value).replace(".", ",");
}

export function AtencionFields({ consulta }: { consulta?: Consulta }) {
  const conocido = consulta ? (MOTIVOS as readonly string[]).includes(consulta.motivo) : true;
  const [motivo, setMotivo] = useState(consulta ? (conocido ? consulta.motivo : "Otro") : "");
  const examOpen = Boolean(
    consulta &&
      (consulta.anamnesis ||
        consulta.pesoKg ||
        consulta.temperatura ||
        consulta.diagnostico ||
        consulta.tratamiento ||
        consulta.observaciones),
  );

  return (
    <div className="grid-2">
      <Field label="Fecha">
        <input type="date" name="fecha" defaultValue={consulta?.fecha ?? todayAR()} required />
      </Field>
      <Field label="Profesional">
        <ProfesionalInput defaultValue={consulta?.profesional ?? undefined} />
      </Field>
      <Field label="Motivo" className={motivo === "Otro" ? "" : "span-2"}>
        <select
          name="motivo"
          required
          defaultValue={consulta ? (conocido ? consulta.motivo : "Otro") : ""}
          onChange={(event) => setMotivo(event.target.value)}
        >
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
          <input
            name="motivo_detalle"
            maxLength={160}
            required
            defaultValue={consulta && !conocido ? consulta.motivo : ""}
          />
        </Field>
      ) : null}
      <div className="span-2">
        <Choices
          name="ayuno"
          legend="Ayuno"
          defaultValue={consulta ? (consulta.ayuno ? "si" : "no") : undefined}
          options={[
            { value: "si", label: "Sí" },
            { value: "no", label: "No" },
          ]}
        />
      </div>
      <details className="exam span-2" open={examOpen || undefined}>
        <summary>Examen clínico, diagnóstico y tratamiento</summary>
        <div className="grid-2">
          <Field label="Anamnesis" className="span-2">
            <textarea name="anamnesis" maxLength={2000} defaultValue={consulta?.anamnesis ?? ""} />
          </Field>
          <Field label="Peso del día" hint="Si lo dejás vacío, se usa el de la ficha.">
            <input name="consulta_peso_kg" inputMode="decimal" placeholder="0,0" defaultValue={decimal(consulta?.pesoKg ?? null)} />
          </Field>
          <Field label="Temperatura °C">
            <input
              name="temperatura"
              inputMode="decimal"
              placeholder="38,5"
              defaultValue={decimal(consulta?.temperatura ?? null)}
            />
          </Field>
          <Field label="Frecuencia cardíaca">
            <input name="frecuencia_cardiaca" inputMode="numeric" defaultValue={consulta?.frecuenciaCardiaca ?? ""} />
          </Field>
          <Field label="Frecuencia respiratoria">
            <input
              name="frecuencia_respiratoria"
              inputMode="numeric"
              defaultValue={consulta?.frecuenciaRespiratoria ?? ""}
            />
          </Field>
          <Field label="Mucosas">
            <select name="mucosas" defaultValue={consulta?.mucosas ?? ""}>
              <option value="">No consta</option>
              {MUCOSAS.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </Field>
          <Field label="Hidratación">
            <select name="hidratacion" defaultValue={consulta?.hidratacion ?? ""}>
              <option value="">No consta</option>
              {HIDRATACION.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </Field>
          <Field label="Diagnóstico" className="span-2">
            <input name="diagnostico" maxLength={500} defaultValue={consulta?.diagnostico ?? ""} />
          </Field>
          <Field label="Tratamiento" className="span-2">
            <textarea name="tratamiento" maxLength={2000} defaultValue={consulta?.tratamiento ?? ""} />
          </Field>
          <Field label="Observaciones de la atención" className="span-2">
            <textarea name="consulta_observaciones" maxLength={2000} defaultValue={consulta?.observaciones ?? ""} />
          </Field>
        </div>
      </details>
    </div>
  );
}
