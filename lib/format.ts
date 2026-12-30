import type { EdadUnidad, Especie, EstadoReproductivo, Sexo } from "@/lib/types";

export function orgName() {
  return process.env.ORG_NAME?.trim() || "Dirección de Bromatología";
}

export function orgDetail() {
  return process.env.ORG_DETAIL?.trim() || "Historias clínicas veterinarias";
}

export function formatHc(numero: number) {
  return `HC-${String(numero).padStart(5, "0")}`;
}

export function nombreAnimal(nombre: string) {
  return nombre.trim() || "Sin nombre";
}

export function formatEdad(cantidad: number | null, unidad: EdadUnidad | null) {
  if (cantidad == null || !unidad) return "Edad no consta";
  if (unidad === "anos") return cantidad === 1 ? "1 año" : `${cantidad} años`;
  return cantidad === 1 ? "1 mes" : `${cantidad} meses`;
}

export function formatDate(iso: string | null | undefined) {
  if (!iso) return "—";
  const [year, month, day] = iso.slice(0, 10).split("-");
  if (!year || !month || !day) return iso;
  return `${day}/${month}/${year}`;
}

export function todayAR() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Argentina/Buenos_Aires",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function formatPeso(value: number | null) {
  if (value == null) return null;
  return `${value.toLocaleString("es-AR", { maximumFractionDigits: 2 })} kg`;
}

export function formatTemp(value: number | null) {
  if (value == null) return null;
  return `${value.toLocaleString("es-AR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} °C`;
}

export function labelEspecie(especie: Especie) {
  return especie === "canino" ? "Canino" : "Felino";
}

export function labelSexo(sexo: Sexo) {
  return sexo === "macho" ? "Macho" : "Hembra";
}

export function labelReproductivo(estado: EstadoReproductivo) {
  if (estado === "entero") return "Entero";
  if (estado === "castrado") return "Castrado";
  return "Reproductivo no consta";
}

export function databaseHost() {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  try {
    return new URL(url.replace(/^postgres(ql)?:/i, "https:")).host;
  } catch {
    return null;
  }
}
