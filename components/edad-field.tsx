"use client";

import { useState } from "react";

export function EdadField({
  initialUnknown,
  cantidad,
  unidad,
}: {
  initialUnknown: boolean;
  cantidad: number | null;
  unidad: string | null;
}) {
  const [unknown, setUnknown] = useState(initialUnknown);

  return (
    <div className="field">
      <span className="field-label">Edad</span>
      <div className="grid-2">
        <input
          name="edad_cantidad"
          inputMode="numeric"
          defaultValue={cantidad ?? ""}
          disabled={unknown}
          placeholder="Cantidad"
          required={!unknown}
        />
        <select name="edad_unidad" defaultValue={unidad ?? "anos"} disabled={unknown} required={!unknown}>
          <option value="anos">Años</option>
          <option value="meses">Meses</option>
        </select>
      </div>
      <label className="checkline">
        <input
          type="checkbox"
          name="edad_desconocida"
          value="1"
          checked={unknown}
          onChange={(event) => setUnknown(event.target.checked)}
        />
        No consta
      </label>
    </div>
  );
}
