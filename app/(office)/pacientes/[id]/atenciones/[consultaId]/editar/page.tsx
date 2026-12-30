import { notFound } from "next/navigation";
import { CorregirForm } from "@/components/corregir-form";
import { DbState } from "@/components/db-state";
import { UUID_RE } from "@/lib/constants";
import { withDb } from "@/lib/db";
import { formatDate, formatHc, nombreAnimal } from "@/lib/format";
import { getConsulta, getFicha } from "@/lib/queries";

export const metadata = { title: "Corregir atención" };

export default async function CorregirPage({
  params,
}: {
  params: Promise<{ id: string; consultaId: string }>;
}) {
  const { id, consultaId } = await params;
  if (!UUID_RE.test(id) || !UUID_RE.test(consultaId)) notFound();

  const loaded = await withDb(() => Promise.all([getFicha(id), getConsulta(id, consultaId)]));
  if (!loaded.ok) return <DbState kind={loaded.problem} />;
  const [ficha, consulta] = loaded.data;
  if (!ficha || !consulta) notFound();

  return (
    <>
      <div className="page-head">
        <div>
          <p className="hc">{formatHc(ficha.paciente.numeroHc)}</p>
          <h1>Corregir atención</h1>
          <p className="lede">
            {nombreAnimal(ficha.paciente.nombre)} · {formatDate(consulta.fecha)} · {consulta.motivo}
          </p>
        </div>
      </div>
      <CorregirForm pacienteId={id} consulta={consulta} />
    </>
  );
}
