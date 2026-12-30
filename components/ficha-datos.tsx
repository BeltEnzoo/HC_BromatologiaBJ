import { formatDate, formatEdad, formatPeso, labelEspecie, labelReproductivo, labelSexo, venceAntirrabica } from "@/lib/format";
import type { Paciente } from "@/lib/types";

function antiparasitario(producto: string | null, fecha: string | null) {
  if (!producto && !fecha) return "No consta";
  if (producto && fecha) return `${producto} · ${formatDate(fecha)}`;
  return producto ?? formatDate(fecha);
}

export function FichaDatos({ paciente }: { paciente: Paciente }) {
  return (
    <dl className="kv">
      <dt>Especie</dt>
      <dd>{labelEspecie(paciente.especie)}</dd>
      <dt>Sexo</dt>
      <dd>{labelSexo(paciente.sexo)}</dd>
      <dt>Edad</dt>
      <dd>{formatEdad(paciente.edadCantidad, paciente.edadUnidad)}</dd>
      <dt>Estado</dt>
      <dd>{labelReproductivo(paciente.estadoReproductivo)}</dd>
      <dt>Raza</dt>
      <dd>{paciente.raza || "No consta"}</dd>
      <dt>Pelaje</dt>
      <dd>{paciente.pelaje || "No consta"}</dd>
      <dt>Peso</dt>
      <dd>{formatPeso(paciente.pesoKg) || "No consta"}</dd>
      <dt>Antirrábica</dt>
      <dd>
        {paciente.antirrabica ? "Sí" : "No"}
        {paciente.antirrabicaFecha ? ` · ${formatDate(paciente.antirrabicaFecha)}` : ""}
        {paciente.antirrabica && paciente.antirrabicaFecha
          ? ` · vence ${formatDate(venceAntirrabica(paciente.antirrabicaFecha))}`
          : ""}
      </dd>
      <dt>Antiparasitario interno</dt>
      <dd>{antiparasitario(paciente.antiparasitarioInterno, paciente.antiparasitarioInternoFecha)}</dd>
      <dt>Antiparasitario externo</dt>
      <dd>{antiparasitario(paciente.antiparasitarioExterno, paciente.antiparasitarioExternoFecha)}</dd>
      <dt>Otros</dt>
      <dd>{paciente.observaciones || "No consta"}</dd>
    </dl>
  );
}

export function TutorDatos({ paciente }: { paciente: Paciente }) {
  return (
    <dl className="kv">
      <dt>Tutor</dt>
      <dd>{paciente.tutor.nombre}</dd>
      <dt>DNI</dt>
      <dd>{paciente.tutor.documento || "No consta"}</dd>
      <dt>Contacto</dt>
      <dd>{paciente.tutor.contacto}</dd>
      <dt>Domicilio</dt>
      <dd>{paciente.tutor.domicilio}</dd>
    </dl>
  );
}
