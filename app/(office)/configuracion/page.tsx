import { crearTablas, restaurarMuestra } from "@/app/actions/pacientes";
import { databaseHost } from "@/lib/format";
import { databaseStatus } from "@/lib/queries";

export const metadata = { title: "Configuración" };

const statusCopy = {
  muestra: "Base de muestra local. Los datos están en este equipo, en data/muestra.json.",
  "sin-url": "Falta DATABASE_URL.",
  "sin-conexion": "La cadena está cargada, pero Neon no aceptó la conexión.",
  "sin-tablas": "Neon responde. Falta crear las tablas.",
  ok: "Neon está conectado y las tablas existen.",
};

export default async function ConfiguracionPage({
  searchParams,
}: {
  searchParams: Promise<{ listo?: string; error?: string; muestra?: string }>;
}) {
  const params = await searchParams;
  const status = await databaseStatus();
  const host = databaseHost();

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Configuración</h1>
          <p className="lede">
            Esta pantalla es para dejar la base andando. El trabajo diario se hace en Historias y Estadísticas.
          </p>
        </div>
      </div>
      <section className="sheet block stack">
        {params.listo ? <p className="notice">Tablas listas. Ya podés cargar historias.</p> : null}
        {params.muestra ? <p className="notice">Volví a cargar las cinco fichas de ejemplo.</p> : null}
        {params.error ? (
          <p className="form-error">No pude crear las tablas. Revisá que DATABASE_URL sea de Neon y tenga permiso de escritura.</p>
        ) : null}
        <p>
          <strong>Base: </strong>
          {statusCopy[status]}
        </p>
        {host ? (
          <p className="quiet">
            Host: {host}. La clave no se muestra y el navegador no se conecta directo a Neon.
          </p>
        ) : null}
        <div>
          <h2>Cómo dejarla andando</h2>
          <ol className="config-list">
            <li>En Neon, creá un proyecto y copiá la connection string pooled.</li>
            <li>En Vercel, variables de entorno: DATABASE_URL y STAFF_PASSWORD.</li>
            <li>Opcional: ORG_NAME con el nombre de la dirección.</li>
            <li>Volvé a desplegar y tocá el botón de abajo, o corré npm run db:setup en tu máquina.</li>
          </ol>
        </div>
        {status === "muestra" ? (
          <form action={restaurarMuestra}>
            <button className="btn btn-primary" type="submit">
              Restaurar datos de muestra
            </button>
          </form>
        ) : (
          <form action={crearTablas}>
            <button className="btn btn-primary" type="submit" disabled={status === "sin-url" || status === "sin-conexion"}>
              {status === "ok" ? "Verificar tablas" : "Crear tablas en Neon"}
            </button>
          </form>
        )}
        <p className="quiet">
          {status === "muestra"
            ? "Restaurar borra lo que hayas cargado en la muestra y vuelve a las fichas de ejemplo."
            : "Crear las tablas no borra fichas. Si ya existen, el comando no las pisa."}
        </p>
      </section>
    </>
  );
}
