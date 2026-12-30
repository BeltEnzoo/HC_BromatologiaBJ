import { HistoriaForm } from "@/components/historia-form";

export const metadata = { title: "Nueva historia" };

export default function NuevaHistoriaPage() {
  return (
    <>
      <div className="page-head">
        <div>
          <h1>Nueva historia</h1>
          <p className="lede">
            Se abre la ficha del animal, el tutor y la primera atención. Después se suman las visitas.
          </p>
        </div>
      </div>
      <HistoriaForm />
    </>
  );
}
