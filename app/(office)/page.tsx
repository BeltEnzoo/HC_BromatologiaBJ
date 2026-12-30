import Link from "next/link";
import { AyunoBadge, EspecieBadge, RabiaBadge } from "@/components/badges";
import { DbState } from "@/components/db-state";
import { withDb } from "@/lib/db";
import { formatDate, formatEdad, formatHc, nombreAnimal } from "@/lib/format";
import { getStats, listPacientes } from "@/lib/queries";

export const metadata = { title: "Historias clínicas" };

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; especie?: string; antirrabica?: string }>;
}) {
  const filters = await searchParams;

  const loaded = await withDb(() => Promise.all([getStats(), listPacientes(filters)]));
  if (!loaded.ok) return <DbState kind={loaded.problem} />;
  const [stats, list] = loaded.data;
  const hasFilters = Boolean(filters.q || filters.especie || filters.antirrabica);

    return (
      <>
        <div className="page-head">
          <div>
            <h1>Historias clínicas</h1>
            <p className="lede">Caninos y felinos. Buscá por animal, tutor, contacto, domicilio o número.</p>
          </div>
          <Link className="btn btn-primary" href="/pacientes/nuevo">
            Nueva historia
          </Link>
        </div>

        <section className="sheet stats stats-4">
          <article className="stat">
            <strong>{stats.total}</strong>
            <span>Historias</span>
          </article>
          <article className={`stat ${stats.sinAntirrabica ? "warn" : ""}`}>
            <strong>{stats.sinAntirrabica}</strong>
            <span>Sin antirrábica</span>
          </article>
          <article className={`stat ${stats.vencidas ? "warn" : ""}`}>
            <strong>{stats.vencidas}</strong>
            <span>Antirrábica vencida</span>
          </article>
          <article className="stat">
            <strong>{stats.hoy}</strong>
            <span>Atendidos hoy</span>
          </article>
        </section>

        <form className="sheet filters" action="/" method="get">
          <input
            name="q"
            defaultValue={filters.q ?? ""}
            placeholder="Nombre, tutor, teléfono, domicilio o HC"
            aria-label="Buscar"
          />
          <select name="especie" defaultValue={filters.especie ?? ""} aria-label="Especie">
            <option value="">Especie</option>
            <option value="canino">Canino</option>
            <option value="felino">Felino</option>
          </select>
          <select name="antirrabica" defaultValue={filters.antirrabica ?? ""} aria-label="Antirrábica">
            <option value="">Antirrábica</option>
            <option value="si">Antirrábica al día</option>
            <option value="no">Sin antirrábica</option>
            <option value="vencida">Antirrábica vencida</option>
            <option value="citar">Para citar</option>
          </select>
          <button className="btn btn-primary" type="submit">
            Buscar
          </button>
        </form>

        {list.items.length === 0 ? (
          <section className="sheet empty">
            <h2>{hasFilters ? "Ninguna ficha coincide" : "El libro está vacío"}</h2>
            <p className="lede">
              {hasFilters
                ? "Probá con otro nombre, un teléfono o el número de historia."
                : "La primera historia abre el registro de la dirección."}
            </p>
            {hasFilters ? (
              <p>
                <Link className="btn btn-line" href="/">
                  Ver todas
                </Link>
              </p>
            ) : null}
          </section>
        ) : (
          <section className="sheet list">
            <div className="list-head" aria-hidden="true">
              <span>Historia</span>
              <span>Animal</span>
              <span>Tutor</span>
              <span>Última atención</span>
            </div>
            {list.items.map((item) => (
              <Link
                key={item.id}
                href={`/pacientes/${item.id}`}
                className={`ficha-link card-${item.especie}`}
              >
                <span className="hc">{formatHc(item.numeroHc)}</span>
                <span>
                  <p className="animal-name">{nombreAnimal(item.nombre)}</p>
                  <p className="meta">
                    {formatEdad(item.edadCantidad, item.edadUnidad)} · {item.sexo === "macho" ? "Macho" : "Hembra"}
                  </p>
                </span>
                <span>
                  <strong>{item.tutorNombre}</strong>
                  <p className="meta">{item.contacto}</p>
                  <p className="meta">{item.domicilio}</p>
                </span>
                <span>
                  <span className="pills">
                    <EspecieBadge especie={item.especie} />
                    <RabiaBadge alDia={item.antirrabica} fecha={item.antirrabicaFecha} />
                    {item.ultimoAyuno ? <AyunoBadge ayuno /> : null}
                  </span>
                  <p className="meta">
                    {item.ultimaFecha
                      ? `${formatDate(item.ultimaFecha)} · ${item.ultimoMotivo}`
                      : "Sin atenciones"}
                  </p>
                </span>
              </Link>
            ))}
            {list.truncated ? (
              <p className="quiet list-note">Hay más fichas. Afiná la búsqueda para verlas.</p>
            ) : null}
          </section>
        )}
      </>
  );
}
