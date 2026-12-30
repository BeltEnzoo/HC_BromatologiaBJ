import { HIDRATACION, MOTIVOS, MUCOSAS, UUID_RE } from "@/lib/constants";
import { todayAR } from "@/lib/format";
import type {
  ConsultaInput,
  EdadUnidad,
  Especie,
  EstadoReproductivo,
  HistoriaInput,
  PacienteInput,
  Sexo,
  TutorNuevo,
} from "@/lib/types";

function text(form: FormData, key: string) {
  const value = form.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function emptyToNull(value: string) {
  return value.length ? value : null;
}

function parseDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }
  if (year < 1990 || year > 2100) return null;
  return value;
}

function parseDecimal(value: string) {
  if (!value) return null;
  const number = Number(value.replace(",", "."));
  if (!Number.isFinite(number)) return null;
  return Math.round(number * 100) / 100;
}

function parseIntInRange(value: string, min: number, max: number) {
  if (!value) return null;
  if (!/^\d+$/.test(value)) return Number.NaN;
  const number = Number(value);
  if (number < min || number > max) return Number.NaN;
  return number;
}

function fail(errors: string[]): { ok: false; error: string } {
  const shown = errors.slice(0, 3).join(" ");
  return { error: errors.length > 3 ? `${shown} Y algún dato más.` : shown, ok: false };
}

function parseAnimal(form: FormData, errors: string[]): PacienteInput | null {
  const especie = text(form, "especie");
  const sexo = text(form, "sexo");
  const reproductivo = text(form, "estado_reproductivo");
  const edadDesconocida = form.get("edad_desconocida") === "1";
  const antirrabica = text(form, "antirrabica");

  if (especie !== "canino" && especie !== "felino") errors.push("Elegí la especie.");
  if (sexo !== "macho" && sexo !== "hembra") errors.push("Elegí el sexo.");
  if (reproductivo !== "entero" && reproductivo !== "castrado" && reproductivo !== "desconocido") {
    errors.push("Indicá si está entero o castrado.");
  }
  if (antirrabica !== "si" && antirrabica !== "no") errors.push("Indicá si tiene antirrábica.");

  const nombre = text(form, "nombre");
  const raza = text(form, "raza");
  const pelaje = text(form, "pelaje");
  const observaciones = text(form, "observaciones");
  if (nombre.length > 80) errors.push("El nombre es demasiado largo.");
  if (raza.length > 80) errors.push("La raza es demasiado larga.");
  if (pelaje.length > 80) errors.push("El pelaje es demasiado largo.");
  if (observaciones.length > 2000) errors.push("Otros admite hasta 2000 caracteres.");

  let edadCantidad: number | null = null;
  let edadUnidad: EdadUnidad | null = null;
  if (!edadDesconocida) {
    const unidad = text(form, "edad_unidad");
    const max = unidad === "meses" ? 240 : 40;
    const cantidad = parseIntInRange(text(form, "edad_cantidad"), 0, max);
    if (unidad !== "meses" && unidad !== "anos") errors.push("Elegí si la edad está en meses o en años.");
    if (cantidad == null || Number.isNaN(cantidad)) errors.push("La edad tiene que ser un número.");
    if (!Number.isNaN(cantidad ?? 0)) edadCantidad = cantidad;
    if (unidad === "meses" || unidad === "anos") edadUnidad = unidad;
  }

  const peso = parseDecimal(text(form, "peso_kg"));
  if (peso != null && (peso <= 0 || peso > 120)) errors.push("El peso tiene que estar entre 0 y 120 kg.");
  if (text(form, "peso_kg") && peso == null) errors.push("El peso no es un número.");

  const fechaAntirrabicaRaw = text(form, "antirrabica_fecha");
  let antirrabicaFecha: string | null = null;
  if (antirrabica === "si" && fechaAntirrabicaRaw) {
    antirrabicaFecha = parseDate(fechaAntirrabicaRaw);
    if (!antirrabicaFecha) errors.push("La fecha de la antirrábica no es válida.");
    else if (antirrabicaFecha > todayAR()) errors.push("La antirrábica no puede tener fecha futura.");
  }

  const interno = text(form, "antiparasitario_interno");
  const externo = text(form, "antiparasitario_externo");
  const internoFechaRaw = text(form, "antiparasitario_interno_fecha");
  const externoFechaRaw = text(form, "antiparasitario_externo_fecha");
  if (interno.length > 120 || externo.length > 120) errors.push("El antiparasitario es demasiado largo.");

  let internoFecha: string | null = null;
  let externoFecha: string | null = null;
  if (internoFechaRaw) {
    internoFecha = parseDate(internoFechaRaw);
    if (!internoFecha) errors.push("La fecha del antiparasitario interno no es válida.");
    else if (!interno) errors.push("Escribí el producto del antiparasitario interno.");
  }
  if (externoFechaRaw) {
    externoFecha = parseDate(externoFechaRaw);
    if (!externoFecha) errors.push("La fecha del antiparasitario externo no es válida.");
    else if (!externo) errors.push("Escribí el producto del antiparasitario externo.");
  }

  if (errors.length) return null;

  return {
    especie: especie as Especie,
    nombre,
    sexo: sexo as Sexo,
    estadoReproductivo: reproductivo as EstadoReproductivo,
    raza: emptyToNull(raza),
    pelaje: emptyToNull(pelaje),
    edadCantidad,
    edadUnidad,
    pesoKg: peso,
    antirrabica: antirrabica === "si",
    antirrabicaFecha,
    antiparasitarioInterno: emptyToNull(interno),
    antiparasitarioInternoFecha: internoFecha,
    antiparasitarioExterno: emptyToNull(externo),
    antiparasitarioExternoFecha: externoFecha,
    observaciones: emptyToNull(observaciones),
  };
}

function oneOf(value: string, options: readonly string[]) {
  return options.includes(value) ? value : null;
}

export function parseConsulta(form: FormData): { ok: true; data: ConsultaInput } | { ok: false; error: string } {
  const errors: string[] = [];
  const fecha = parseDate(text(form, "fecha"));
  const motivoBase = text(form, "motivo");
  const detalle = text(form, "motivo_detalle");
  const ayuno = text(form, "ayuno");

  if (!fecha) errors.push("La fecha de la atención no es válida.");
  else if (fecha > todayAR()) errors.push("La atención no puede cargarse a futuro.");
  if (!(MOTIVOS as readonly string[]).includes(motivoBase)) errors.push("Elegí el motivo.");
  let motivo = motivoBase;
  if (motivoBase === "Otro") {
    if (detalle.length < 2) errors.push("Escribí el motivo.");
    motivo = detalle;
  }
  if (motivo.length > 160) errors.push("El motivo es demasiado largo.");
  if (ayuno !== "si" && ayuno !== "no") errors.push("Indicá si está en ayuno.");

  const anamnesis = text(form, "anamnesis");
  const diagnostico = text(form, "diagnostico");
  const tratamiento = text(form, "tratamiento");
  const observaciones = text(form, "consulta_observaciones");
  const profesional = text(form, "profesional");
  for (const [value, max, label] of [
    [anamnesis, 2000, "La anamnesis"],
    [diagnostico, 500, "El diagnóstico"],
    [tratamiento, 2000, "El tratamiento"],
    [observaciones, 2000, "Las observaciones de la atención"],
    [profesional, 120, "El profesional"],
  ] as const) {
    if (value.length > max) errors.push(`${label} supera el máximo de ${max} caracteres.`);
  }

  const pesoRaw = text(form, "consulta_peso_kg");
  const peso = parseDecimal(pesoRaw);
  if (pesoRaw && peso == null) errors.push("El peso de la atención no es un número.");
  if (peso != null && (peso <= 0 || peso > 120)) errors.push("El peso de la atención está fuera de rango.");

  const tempRaw = text(form, "temperatura");
  const temperatura = parseDecimal(tempRaw);
  if (tempRaw && temperatura == null) errors.push("La temperatura no es un número.");
  if (temperatura != null && (temperatura < 32 || temperatura > 43)) {
    errors.push("La temperatura tiene que estar entre 32 y 43 °C.");
  }

  const fc = parseIntInRange(text(form, "frecuencia_cardiaca"), 20, 320);
  const fr = parseIntInRange(text(form, "frecuencia_respiratoria"), 5, 120);
  if (Number.isNaN(fc)) errors.push("La frecuencia cardíaca está fuera de rango.");
  if (Number.isNaN(fr)) errors.push("La frecuencia respiratoria está fuera de rango.");

  const mucosasRaw = text(form, "mucosas");
  const hidratacionRaw = text(form, "hidratacion");
  const mucosas = mucosasRaw ? oneOf(mucosasRaw, MUCOSAS) : null;
  const hidratacion = hidratacionRaw ? oneOf(hidratacionRaw, HIDRATACION) : null;
  if (mucosasRaw && !mucosas) errors.push("Las mucosas no son una opción válida.");
  if (hidratacionRaw && !hidratacion) errors.push("La hidratación no es una opción válida.");

  if (errors.length || !fecha) return fail(errors);

  return {
    ok: true,
    data: {
      fecha,
      motivo,
      ayuno: ayuno === "si",
      anamnesis: emptyToNull(anamnesis),
      pesoKg: peso,
      temperatura,
      frecuenciaCardiaca: fc,
      frecuenciaRespiratoria: fr,
      mucosas,
      hidratacion,
      diagnostico: emptyToNull(diagnostico),
      tratamiento: emptyToNull(tratamiento),
      observaciones: emptyToNull(observaciones),
      profesional: emptyToNull(profesional),
    },
  };
}

function parseTutor(form: FormData, errors: string[]): TutorNuevo | null {
  const nombre = text(form, "tutor_nombre");
  const documento = text(form, "tutor_documento");
  const contacto = text(form, "tutor_contacto");
  const domicilio = text(form, "tutor_domicilio");
  if (nombre.length < 2) errors.push("Escribí el nombre del tutor.");
  if (contacto.length < 5) errors.push("Escribí un contacto del tutor.");
  if (domicilio.length < 4) errors.push("Escribí el domicilio.");
  if (nombre.length > 120) errors.push("El nombre del tutor es demasiado largo.");
  if (documento.length > 20) errors.push("El DNI es demasiado largo.");
  if (contacto.length > 80) errors.push("El contacto es demasiado largo.");
  if (domicilio.length > 200) errors.push("El domicilio es demasiado largo.");
  if (errors.length) return null;
  return {
    nombre,
    documento: emptyToNull(documento),
    contacto,
    domicilio,
  };
}

export function parseHistoria(form: FormData): { ok: true; data: HistoriaInput } | { ok: false; error: string } {
  const errors: string[] = [];
  const tutorId = text(form, "tutor_id");
  const paciente = parseAnimal(form, errors);
  const consultaResult = parseConsulta(form);
  if (!consultaResult.ok) errors.push(consultaResult.error);

  let tutor: TutorNuevo | null = null;
  if (tutorId) {
    if (!UUID_RE.test(tutorId)) errors.push("El tutor elegido no es válido.");
  } else {
    tutor = parseTutor(form, errors);
  }

  if (errors.length || !paciente || !consultaResult.ok) return fail(errors);

  if (consultaResult.data.pesoKg == null) consultaResult.data.pesoKg = paciente.pesoKg;

  return {
    ok: true,
    data: {
      tutorId: tutorId || null,
      tutor,
      paciente,
      consulta: consultaResult.data,
    },
  };
}

export function parseFicha(form: FormData): { ok: true; data: { paciente: PacienteInput; tutor: TutorNuevo } } | { ok: false; error: string } {
  const errors: string[] = [];
  const paciente = parseAnimal(form, errors);
  const tutor = parseTutor(form, errors);
  if (errors.length || !paciente || !tutor) return fail(errors);
  return { ok: true, data: { paciente, tutor } };
}

export function parseCorreccion(form: FormData): { ok: true; data: ConsultaInput; correccion: string } | { ok: false; error: string } {
  const parsed = parseConsulta(form);
  if (!parsed.ok) return parsed;
  const correccion = text(form, "correccion");
  if (correccion.length < 4) return { ok: false, error: "Escribí por qué se corrige la atención." };
  if (correccion.length > 400) return { ok: false, error: "El motivo de la corrección es demasiado largo." };
  return { ok: true, data: parsed.data, correccion };
}

export function parseConsultaId(form: FormData) {
  const id = text(form, "consulta_id");
  if (!UUID_RE.test(id)) return null;
  return id;
}

export function parsePacienteId(form: FormData) {
  const id = text(form, "paciente_id");
  if (!UUID_RE.test(id)) return null;
  return id;
}
