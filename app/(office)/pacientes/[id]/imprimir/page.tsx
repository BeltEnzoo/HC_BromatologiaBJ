import Link from "next/link";
import { notFound } from "next/navigation";
import { DbState } from "@/components/db-state";
import { FichaDatos, TutorDatos } from "@/components/ficha-datos";
import { PrintButton } from "@/components/print-button";
import { Visitas } from "@/components/visitas";
import { UUID_RE } from "@/lib/constants";
import { withDb } from "@/lib/db";
import { formatDate, formatHc, nombreAnimal, orgDetail, orgName, todayAR } from "@/lib/format";
import { getFicha } from "@/lib/queries";

export const metadata = { title: "Imprimir ficha" };

export default async function ImprimirPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID_RE.test(id)) notFound();

  const loaded = await withDb(() => getFicha(id));
  if (!loaded.ok) return <DbState kind={loaded.problem} />;
  if (!loaded.data) notFound();
  const { paciente, consultas } = loaded.data;

  return (
      <article className="sheet print-sheet">
        <div className="page-head no-print">
          <Link className="btn btn-line" href={`/pacientes/${paciente.id}`}>
            Volver a la ficha
          </Link>
          <PrintButton />
        </div>
        <header className="print-head">
          <p className="print-kicker">{orgName()}</p>
          <h1>
            {formatHc(paciente.numeroHc)} · {nombreAnimal(paciente.nombre)}
          </h1>
          <p className="lede">{orgDetail()}</p>
        </header>
        <section className="section">
          <h2>Identificación y estado sanitario</h2>
          <FichaDatos paciente={paciente} />
        </section>
        <section className="section">
          <h2>Tutor</h2>
          <TutorDatos paciente={paciente} />
        </section>
        <section className="section">
          <h2>Atenciones</h2>
          <Visitas consultas={consultas} />
        </section>
        <div className="sign">
          <div>Profesional</div>
          <div>Firma y sello</div>
        </div>
        <p className="quiet">Impreso el {formatDate(todayAR())}. Uso interno de la dirección.</p>
      </article>
  );
}
