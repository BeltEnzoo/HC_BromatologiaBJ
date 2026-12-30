import { DbState } from "@/components/db-state";
import { withDb } from "@/lib/db";
import { getInforme } from "@/lib/queries";
import type { Conteo } from "@/lib/types";

export const metadata = { title: "Estadísticas" };

function porcentaje(parte: number, total: number) {
  if (!total) return "0%";
  return `${Math.round((parte / total) * 100)}%`;
}

function Barras({ items, total }: { items: Conteo[]; total: number }) {
  return (
    <ul className="bars">
      {items.map((item) => (
        <li key={item.etiqueta}>
          <div className="bar-label">
            <span>{item.etiqueta}</span>
            <strong>
              {item.cantidad} · {porcentaje(item.cantidad, total)}
            </strong>
          </div>
          <div className="bar-track">
            <span style={{ width: porcentaje(item.cantidad, total) }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

export default async function EstadisticasPage() {
  const loaded = await withDb(() => getInforme());
  if (!loaded.ok) return <DbState kind={loaded.problem} />;
  const informe = loaded.data;

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Estadísticas</h1>
          <p className="lede">Resumen del registro. Los porcentajes se calculan sobre el total de historias o de atenciones.</p>
        </div>
        <div className="row-actions">
          <a className="btn btn-line" href="/exportar?tipo=historias">
            Historias
          </a>
          <a className="btn btn-line" href="/exportar?tipo=atenciones-mes">
            Atenciones del mes
          </a>
          <a className="btn btn-line" href="/exportar?tipo=citar">
            Para citar
          </a>
        </div>
      </div>

      <section className="sheet stats stats-4">
        <article className="stat">
          <strong>{informe.pacientes}</strong>
          <span>Historias</span>
        </article>
        <article className="stat">
          <strong>{informe.tutores}</strong>
          <span>Tutores</span>
        </article>
        <article className="stat">
          <strong>{informe.atenciones}</strong>
          <span>Atenciones</span>
        </article>
        <article className={`stat ${informe.sinAntirrabica ? "warn" : ""}`}>
          <strong>{informe.sinAntirrabica}</strong>
          <span>Sin antirrábica</span>
        </article>
      </section>

      <div className="report-grid">
        <section className="sheet block">
          <h2>Animales</h2>
          <Barras
            total={informe.pacientes}
            items={[
              { etiqueta: "Caninos", cantidad: informe.caninos },
              { etiqueta: "Felinos", cantidad: informe.felinos },
              { etiqueta: "Machos", cantidad: informe.machos },
              { etiqueta: "Hembras", cantidad: informe.hembras },
              { etiqueta: "Castrados", cantidad: informe.castrados },
              { etiqueta: "Enteros", cantidad: informe.enteros },
              { etiqueta: "Estado reproductivo no consta", cantidad: informe.reproDesconocido },
              { etiqueta: "Sin nombre", cantidad: informe.sinNombre },
            ]}
          />
        </section>

        <section className="sheet block">
          <h2>Estado sanitario</h2>
          <Barras
            total={informe.pacientes}
            items={[
              { etiqueta: "Con antirrábica", cantidad: informe.conAntirrabica },
              { etiqueta: "Sin antirrábica", cantidad: informe.sinAntirrabica },
              { etiqueta: "Antirrábica vencida", cantidad: informe.antirrabicaVencida },
              { etiqueta: "Antirrábica sin fecha", cantidad: informe.antirrabicaSinFecha },
              { etiqueta: "Con antiparasitario interno", cantidad: informe.conAntiparasitarioInterno },
              { etiqueta: "Con antiparasitario externo", cantidad: informe.conAntiparasitarioExterno },
            ]}
          />
        </section>

        <section className="sheet block">
          <h2>Atenciones</h2>
          <dl className="kv">
            <dt>Hoy</dt>
            <dd>{informe.atencionesHoy}</dd>
            <dt>Este mes</dt>
            <dd>{informe.atencionesMes}</dd>
            <dt>Este año</dt>
            <dd>{informe.atencionesAnio}</dd>
            <dt>Total</dt>
            <dd>{informe.atenciones}</dd>
          </dl>
        </section>

        <section className="sheet block">
          <h2>Motivos de atención</h2>
          <Barras total={informe.atenciones} items={informe.motivos} />
        </section>
      </div>
    </>
  );
}
