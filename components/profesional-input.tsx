"use client";

import { useEffect, useRef } from "react";

const STORAGE_KEY = "hc.profesional";

export function ProfesionalInput() {
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && ref.current && !ref.current.value) ref.current.value = saved;
  }, []);

  return (
    <input
      ref={ref}
      name="profesional"
      maxLength={120}
      placeholder="Nombre de quien atiende"
      autoComplete="name"
      onChange={(event) => localStorage.setItem(STORAGE_KEY, event.target.value)}
    />
  );
}
