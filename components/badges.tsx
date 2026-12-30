import type { Especie } from "@/lib/types";
import { labelEspecie } from "@/lib/format";

export function EspecieBadge({ especie }: { especie: Especie }) {
  return <span className={`pill ${especie}`}>{labelEspecie(especie)}</span>;
}

export function RabiaBadge({ alDia }: { alDia: boolean }) {
  return <span className={`pill ${alDia ? "" : "warn"}`}>{alDia ? "Antirrábica" : "Sin antirrábica"}</span>;
}

export function AyunoBadge({ ayuno }: { ayuno: boolean }) {
  return <span className={`pill ${ayuno ? "warn" : "neutral"}`}>{ayuno ? "En ayuno" : "Sin ayuno"}</span>;
}
