"use client";

import { useState } from "react";

export function AntirrabicaField({
  vacunado,
  fecha,
}: {
  vacunado?: boolean;
  fecha?: string | null;
}) {
  const [value, setValue] = useState<"si" | "no" | "">(
    vacunado == null ? "" : vacunado ? "si" : "no",
  );

  return (
    <div className="span-2 grid-2">
      <fieldset className="choices">
        <legend>Antirrábica</legend>
        <div className="choice-row">
          <label className="choice">
            <input
              type="radio"
              name="antirrabica"
              value="si"
              checked={value === "si"}
              onChange={() => setValue("si")}
              required
            />
            <span>Sí</span>
          </label>
          <label className="choice">
            <input
              type="radio"
              name="antirrabica"
              value="no"
              checked={value === "no"}
              onChange={() => setValue("no")}
              required
            />
            <span>No</span>
          </label>
        </div>
      </fieldset>
      {value === "si" ? (
        <label className="field">
          <span className="field-label">Fecha de la antirrábica</span>
          <input type="date" name="antirrabica_fecha" defaultValue={fecha ?? ""} />
          <span className="field-hint">Si no recuerdan el día, podés dejarla vacía.</span>
        </label>
      ) : null}
    </div>
  );
}
