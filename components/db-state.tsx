import Link from "next/link";
import type { DbProblem } from "@/lib/db";

const copy: Record<DbProblem, { title: string; body: string }> = {
  "sin-url": {
    title: "Falta conectar Neon",
    body: "La aplicación ya está lista, pero todavía no tiene la cadena DATABASE_URL.",
  },
  "sin-tablas": {
    title: "Falta crear las tablas",
    body: "Neon responde, pero la base todavía no tiene las tablas de la historia clínica.",
  },
  "sin-conexion": {
    title: "No pude entrar a Neon",
    body: "La cadena está cargada, pero la base rechazó la conexión. Revisá usuario, clave y host.",
  },
};

export function DbState({ kind }: { kind: DbProblem }) {
  const item = copy[kind];
  return (
    <section className="sheet empty">
      <h2>{item.title}</h2>
      <p className="lede">{item.body}</p>
      <ol className="config-list">
        <li>Creá un proyecto en Neon y copiá la connection string pooled.</li>
        <li>En Vercel, cargala como DATABASE_URL. En tu máquina, va en .env.local.</li>
        <li>Entrá a Configuración y creá las tablas. También podés correr npm run db:setup.</li>
      </ol>
      <p>
        <Link className="btn btn-primary" href="/configuracion">
          Ir a configuración
        </Link>
      </p>
    </section>
  );
}
