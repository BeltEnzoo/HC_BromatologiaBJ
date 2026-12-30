import Link from "next/link";
import { notFound } from "next/navigation";
import { EspecieBadge, RabiaBadge } from "@/components/badges";
import { ConsultaForm } from "@/components/consulta-form";
import { DbState } from "@/components/db-state";
import { FichaDatos, TutorDatos } from "@/components/ficha-datos";
import { Visitas } from "@/components/visitas";
import { UUID_RE } from "@/lib/constants";
import { withDb } from "@/lib/db";
import { formatHc, nombreAnimal } from "@/lib/format";
import { getFicha } from "@/lib/queries";

export const metadata = { title: "Ficha" };

export default async function FichaPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ creada?: string; guardada?: string; atencion?: string; corregida?: string }>;
}) {
  const { id } = await params;
  if (!UUID_RE.test(id)) notFound();
  const notice = await searchParams;

  const loaded = await withDb(() => getFicha(id));
  if (!loaded.ok) return <DbState kind={loaded.problem} />;
  if (!loaded.data) notFound();
  const { paciente, consultas, otras } = loaded.data;
    const mensaje = notice.creada
      ? "Historia clínica creada."
      : notice.guardada
        ? "Cambios guardados."
        : notice.atencion
          ? "Atención registrada."
          : notice.corregida
            ? "Atención corregida."
            : null;

    return (
      <>
        {mensaje ? <p className="notice">{mensaje}</p> : null}
        <article className="sheet ficha-hero">
          <div>
            <p className="hc">{formatHc(paciente.numeroHc)}</p>
            <h1>{nombreAnimal(paciente.nombre)}</h1>
            <p className="pills" style={{ marginTop: "0.6rem" }}>
              <EspecieBadge especie={paciente.especie} />
              <RabiaBadge alDia={paciente.antirrabica} fecha={paciente.antirrabicaFecha} />
            </p>
          </div>
          <div className="row-actions">
            <Link className="btn btn-line" href={`/pacientes/${paciente.id}/editar`}>
              Editar ficha
            </Link>
            <Link className="btn btn-primary" href={`/pacientes/${paciente.id}/imprimir`}>
              Imprimir
            </Link>
          </div>
        </article>

        <div className="layout">
          <section className="stack">
            <div className="sheet block">
              <h2>Identificación</h2>
              <FichaDatos paciente={paciente} />
            </div>
            <div>
              <h2 className="block-title">Atenciones</h2>
              <Visitas consultas={consultas} pacienteId={paciente.id} editable />
            </div>
            <ConsultaForm pacienteId={paciente.id} />
          </section>
          <aside className="stack">
            <section className="sheet block">
              <h2>Tutor</h2>
              <TutorDatos paciente={paciente} />
            </section>
            {otras.length > 0 ? (
              <section className="sheet block">
                <h2>Otros animales</h2>
                <ul className="config-list">
                  {otras.map((otra) => (
                    <li key={otra.id}>
                      <Link href={`/pacientes/${otra.id}`}>
                        {formatHc(otra.numeroHc)} · {nombreAnimal(otra.nombre)}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </aside>
        </div>
      </>
  );
}
