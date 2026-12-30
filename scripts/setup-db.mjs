import { readFileSync } from "node:fs";
import { neon } from "@neondatabase/serverless";

function loadEnv(file) {
  try {
    const text = readFileSync(file, "utf8");
    for (const line of text.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eq = trimmed.indexOf("=");
      if (eq === -1) continue;
      const key = trimmed.slice(0, eq).trim();
      let value = trimmed.slice(eq + 1).trim();
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }
      if (!process.env[key]) process.env[key] = value;
    }
  } catch {
    // El archivo es opcional: en Vercel las variables ya están en el entorno.
  }
}

loadEnv(".env.local");
loadEnv(".env");

if (!process.env.DATABASE_URL) {
  console.error("Falta DATABASE_URL. Copiá .env.example a .env.local y completá la cadena de Neon.");
  process.exit(1);
}

const text = readFileSync(new URL("../sql/schema.sql", import.meta.url), "utf8");
const statements = text
  .split(/\r?\n/)
  .filter((line) => !line.trim().startsWith("--"))
  .join("\n")
  .split(";")
  .map((part) => part.trim())
  .filter(Boolean);

const sql = neon(process.env.DATABASE_URL);

for (const statement of statements) {
  await sql.query(statement);
}

console.log(`Listo. Se aplicaron ${statements.length} sentencias en Neon.`);
