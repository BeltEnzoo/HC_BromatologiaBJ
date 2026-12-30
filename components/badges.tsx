import type { Especie } from "@/lib/types";
import { estadoRabia, labelEspecie, labelRabia } from "@/lib/format";

export function EspecieBadge({ especie }: { especie: Especie }) {
  return <span className={`pill ${especie}`}>{labelEspecie(especie)}</span>;
}

export function RabiaBadge({ alDia, fecha }: { alDia: boolean; fecha?: string | null }) {
  const estado = estadoRabia(alDia, fecha ?? null);
  return <span className={`pill ${estado === "al-dia" ? "" : "warn"}`}>{labelRabia(estado)}</span>;
}

export function AyunoBadge({ ayuno }: { ayuno: boolean }) {
  return <span className={`pill ${ayuno ? "warn" : "neutral"}`}>{ayuno ? "En ayuno" : "Sin ayuno"}</span>;
}
