import Link from "next/link";
import { EspecieBadge, RabiaBadge } from "@/components/badges";
import { DbState } from "@/components/db-state";
import { withDb } from "@/lib/db";
import { formatDate, formatHc, labelRabia, nombreAnimal, venceAntirrabica } from "@/lib/format";
import { listCitas } from "@/lib/queries";

export const metadata = { title: "Antirrábica" };

export default async function AntirrabicaPage() {
  const loaded = await withDb(() => listCitas());
  if (!loaded.ok) return <DbState kind={loaded.problem} />;
  const citas = loaded.data;

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Antirrábica</h1>
          <p className="lede">
            Animales sin vacuna, con la vacuna vencida o sin fecha. La antirrábica se considera vencida al año de la
            aplicación.
          </p>
        </div>
        <a className="btn btn-line" href="/exportar?tipo=citar">
          Descargar para Excel
        </a>
      </div>

      {citas.length === 0 ? (
        <section className="sheet empty">
          <h2>Nadie para citar</h2>
          <p className="lede">Todas las fichas tienen la antirrábica al día.</p>
        </section>
      ) : (
        <section className="sheet list">
          <div className="list-head cita-head" aria-hidden="true">
            <span>Historia</span>
            <span>Animal</span>
            <span>Tutor</span>
            <span>Estado</span>
          </div>
          {citas.map((item) => (
            <Link key={item.id} href={`/pacientes/${item.id}`} className={`ficha-link cita-link card-${item.especie}`}>
              <span className="hc">{formatHc(item.numeroHc)}</span>
              <span>
                <p className="animal-name">{nombreAnimal(item.nombre)}</p>
                <p className="meta">
                  <EspecieBadge especie={item.especie} />
                </p>
              </span>
              <span>
                <strong>{item.tutorNombre}</strong>
                <p className="meta">{item.contacto}</p>
                <p className="meta">{item.domicilio}</p>
              </span>
              <span>
                <RabiaBadge alDia={item.antirrabica} fecha={item.antirrabicaFecha} />
                <p className="meta">
                  {item.antirrabicaFecha
                    ? `Aplicada ${formatDate(item.antirrabicaFecha)} · vence ${formatDate(venceAntirrabica(item.antirrabicaFecha))}`
                    : labelRabia(item.estado)}
                </p>
              </span>
            </Link>
          ))}
        </section>
      )}
    </>
  );
}
