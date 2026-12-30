"use client";

import { useEffect, useRef } from "react";

const STORAGE_KEY = "hc.profesional";

export function ProfesionalInput({ defaultValue }: { defaultValue?: string }) {
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (defaultValue) return;
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && ref.current && !ref.current.value) ref.current.value = saved;
  }, [defaultValue]);

  return (
    <input
      ref={ref}
      name="profesional"
      maxLength={120}
      defaultValue={defaultValue}
      placeholder="Nombre de quien atiende"
      autoComplete="name"
      onChange={(event) => localStorage.setItem(STORAGE_KEY, event.target.value)}
    />
  );
}
