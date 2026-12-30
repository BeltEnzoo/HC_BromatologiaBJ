"use client";

import { useEffect, useState } from "react";
import { buscarTutores } from "@/app/actions/pacientes";
import { TutorFields } from "@/components/paciente-fields";
import type { Tutor } from "@/lib/types";

export function TutorPicker() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Tutor[]>([]);
  const [selected, setSelected] = useState<Tutor | null>(null);

  useEffect(() => {
    if (selected || query.trim().length < 2) return;
    const handle = setTimeout(async () => {
      try {
        setResults(await buscarTutores(query));
      } catch {
        setResults([]);
      }
    }, 250);
    return () => clearTimeout(handle);
  }, [query, selected]);

  const visible = !selected && query.trim().length >= 2 ? results : [];

  if (selected) {
    return (
      <div className="tutor-selected">
        <input type="hidden" name="tutor_id" value={selected.id} />
        <div>
          <strong>{selected.nombre}</strong>
          <p>
            {selected.documento ? `DNI ${selected.documento} · ` : ""}
            {selected.contacto}
            <br />
            {selected.domicilio}
          </p>
        </div>
        <button
          type="button"
          className="btn btn-line"
          onClick={() => {
            setSelected(null);
            setQuery("");
          }}
        >
          Cambiar
        </button>
      </div>
    );
  }

  return (
    <div>
      <label className="field">
        <span className="field-label">Buscar un tutor que ya exista</span>
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Nombre, DNI, teléfono o domicilio"
        />
      </label>
      {visible.length > 0 ? (
        <ul className="tutor-results">
          {visible.map((tutor) => (
            <li key={tutor.id}>
              <button type="button" onClick={() => setSelected(tutor)}>
                <span>
                  <strong>{tutor.nombre}</strong>
                  <span>
                    {tutor.documento ? `DNI ${tutor.documento} · ` : ""}
                    {tutor.contacto} · {tutor.domicilio}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      <p className="or">o cargar uno nuevo</p>
      <TutorFields />
    </div>
  );
}
