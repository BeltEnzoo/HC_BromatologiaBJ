import { notFound } from "next/navigation";
import { EditarForm } from "@/components/editar-form";
import { DbState } from "@/components/db-state";
import { UUID_RE } from "@/lib/constants";
import { withDb } from "@/lib/db";
import { formatHc, nombreAnimal } from "@/lib/format";
import { getFicha } from "@/lib/queries";

export const metadata = { title: "Editar ficha" };

export default async function EditarPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID_RE.test(id)) notFound();

  const loaded = await withDb(() => getFicha(id));
  if (!loaded.ok) return <DbState kind={loaded.problem} />;
  if (!loaded.data) notFound();
  const ficha = loaded.data;

  return (
      <>
        <div className="page-head">
          <div>
            <p className="hc">{formatHc(ficha.paciente.numeroHc)}</p>
            <h1>Editar {nombreAnimal(ficha.paciente.nombre)}</h1>
            <p className="lede">Las atenciones ya cargadas no se modifican desde acá.</p>
          </div>
        </div>
        <EditarForm paciente={ficha.paciente} otras={ficha.otras.length} />
      </>
  );
}
