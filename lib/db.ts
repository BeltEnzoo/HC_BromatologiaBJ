import { neon, type NeonQueryFunction } from "@neondatabase/serverless";

export class MissingDatabaseError extends Error {
  readonly code = "MISSING_DATABASE";
}

export function isSampleDb() {
  return !process.env.DATABASE_URL?.trim();
}

export function getSql(): NeonQueryFunction<false, false> {
  const url = process.env.DATABASE_URL;
  if (!url) throw new MissingDatabaseError("Falta DATABASE_URL");
  return neon(url);
}

export type DbProblem = "sin-url" | "sin-tablas" | "sin-conexion";

export function dbProblem(error: unknown): DbProblem | null {
  if (error instanceof MissingDatabaseError) return "sin-url";
  const code =
    error && typeof error === "object" && "code" in error ? String(error.code) : "";
  if (code === "42P01") return "sin-tablas";
  if (code === "28P01" || code === "28000" || code === "3D000") return "sin-conexion";
  if (!(error instanceof Error)) return null;
  if (/does not exist/i.test(error.message)) return "sin-tablas";
  if (/password authentication|getaddrinfo|fetch failed|ECONNREFUSED|ENOTFOUND/i.test(error.message)) {
    return "sin-conexion";
  }
  return null;
}

export async function withDb<T>(work: () => Promise<T>) {
  try {
    const data = await work();
    return { ok: true as const, data };
  } catch (error) {
    const problem = dbProblem(error);
    if (!problem) throw error;
    return { ok: false as const, problem };
  }
}

export function dbErrorMessage(error: unknown) {
  const problem = dbProblem(error);
  if (problem === "sin-url") return "Falta DATABASE_URL en el servidor.";
  if (problem === "sin-tablas") return "Faltan las tablas. Entrá a Configuración y creálas.";
  if (problem === "sin-conexion") return "No pude conectar con Neon. Revisá la cadena de conexión.";
  if (error instanceof Error && error.message === "NO_TUTOR") {
    return "Ese tutor ya no está cargado. Buscalo de nuevo.";
  }
  const code =
    error && typeof error === "object" && "code" in error ? String(error.code) : "desconocido";
  console.error("Error de base", code);
  return "No pude guardar. Probá otra vez.";
}
