import Link from "next/link";
import { AyunoBadge } from "@/components/badges";
import { formatDate, formatPeso, formatTemp } from "@/lib/format";
import type { Consulta } from "@/lib/types";

function Line({ label, value }: { label: string; value: string | null | undefined }) {
  if (!value) return null;
  return (
    <p>
      <span>{label}. </span>
      {value}
    </p>
  );
}

export function Visitas({
  consultas,
  pacienteId,
  editable = false,
}: {
  consultas: Consulta[];
  pacienteId?: string;
  editable?: boolean;
}) {
  if (consultas.length === 0) {
    return <p className="quiet">Todavía no hay atenciones en esta ficha.</p>;
  }

  return (
    <div className="stack">
      {consultas.map((consulta) => (
        <article key={consulta.id} className="sheet visit">
          <header>
            <time dateTime={consulta.fecha}>{formatDate(consulta.fecha)}</time>
            <strong>{consulta.motivo}</strong>
            <AyunoBadge ayuno={consulta.ayuno} />
            {editable && pacienteId ? (
              <Link className="btn btn-line no-print" href={`/pacientes/${pacienteId}/atenciones/${consulta.id}/editar`}>
                Corregir
              </Link>
            ) : null}
          </header>
          <div className="prose">
            <Line label="Profesional" value={consulta.profesional} />
            <Line label="Anamnesis" value={consulta.anamnesis} />
            <Line label="Peso" value={formatPeso(consulta.pesoKg)} />
            <Line label="Temperatura" value={formatTemp(consulta.temperatura)} />
            <Line
              label="Frecuencia cardíaca"
              value={consulta.frecuenciaCardiaca ? `${consulta.frecuenciaCardiaca} lpm` : null}
            />
            <Line
              label="Frecuencia respiratoria"
              value={consulta.frecuenciaRespiratoria ? `${consulta.frecuenciaRespiratoria} rpm` : null}
            />
            <Line label="Mucosas" value={consulta.mucosas} />
            <Line label="Hidratación" value={consulta.hidratacion} />
            <Line label="Diagnóstico" value={consulta.diagnostico} />
            <Line label="Tratamiento" value={consulta.tratamiento} />
            <Line label="Observaciones" value={consulta.observaciones} />
            {consulta.correccion ? (
              <Line
                label="Corrección"
                value={`${consulta.correccion}${consulta.corregidaEn ? ` · ${formatDate(consulta.corregidaEn)}` : ""}`}
              />
            ) : null}
          </div>
        </article>
      ))}
    </div>
  );
}
