import { readFileSync } from "node:fs";
import { join } from "node:path";

export function schemaStatements() {
  const text = readFileSync(join(process.cwd(), "sql", "schema.sql"), "utf8");
  return text
    .split(/\r?\n/)
    .filter((line) => !line.trim().startsWith("--"))
    .join("\n")
    .split(";")
    .map((part) => part.trim())
    .filter(Boolean);
}
