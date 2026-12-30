import { getSql, isSampleDb } from "@/lib/db";
import * as sample from "@/lib/sample-db";
import { schemaStatements } from "@/lib/schema";
import type {
  CitaAntirrabica,
  Consulta,
  ConsultaInput,
  Especie,
  EstadoReproductivo,
  HistoriaInput,
  Informe,
  OtraFicha,
  Paciente,
  PacienteInput,
  PacienteListItem,
  Sexo,
  Stats,
  Tutor,
  TutorNuevo,
} from "@/lib/types";
import { MOTIVOS } from "@/lib/constants";
import { estadoRabia } from "@/lib/format";

const FOLD_FROM = "áàäâéèëêíìïîóòöôúùüûñ";
const FOLD_TO = "aaaaeeeeiiiioooouuuun";

function fold(value: string) {
  let folded = value.trim().toLowerCase();
  for (let index = 0; index < FOLD_FROM.length; index += 1) {
    folded = folded.replaceAll(FOLD_FROM[index]!, FOLD_TO[index]!);
  }
  return folded;
}

function likePattern(query: string) {
  return `%${fold(query).replace(/[\\%_]/g, (char) => `\\${char}`)}%`;
}

function asString(value: unknown) {
  if (value == null) return null;
  const text = String(value).trim();
  return text.length ? text : null;
}

function asNumber(value: unknown) {
  if (value == null || value === "") return null;
  const number = typeof value === "number" ? value : Number(value);
  return Number.isFinite(number) ? number : null;
}

function asBool(value: unknown) {
  return value === true || value === "t" || value === "true" || value === 1 || value === "1";
}

function asDate(value: unknown) {
  if (value == null || value === "") return null;
  return String(value).slice(0, 10);
}

type PacienteRow = {
  id: string;
  numero_hc: number | string;
  especie: Especie;
  nombre: string;
  sexo: Sexo;
  estado_reproductivo: EstadoReproductivo;
  raza: string | null;
  pelaje: string | null;
  edad_cantidad: number | string | null;
  edad_unidad: Paciente["edadUnidad"];
  peso_kg: number | string | null;
  antirrabica: boolean | string;
  antirrabica_fecha: string | null;
  antiparasitario_interno: string | null;
  antiparasitario_interno_fecha: string | null;
  antiparasitario_externo: string | null;
  antiparasitario_externo_fecha: string | null;
  observaciones: string | null;
  created_at: string;
  tutor_id: string;
  tutor_nombre: string;
  documento: string | null;
  contacto: string;
  domicilio: string;
};

function mapPaciente(row: PacienteRow): Paciente {
  return {
    id: row.id,
    numeroHc: Number(row.numero_hc),
    especie: row.especie,
    nombre: row.nombre ?? "",
    sexo: row.sexo,
    estadoReproductivo: row.estado_reproductivo,
    raza: asString(row.raza),
    pelaje: asString(row.pelaje),
    edadCantidad: asNumber(row.edad_cantidad),
    edadUnidad: row.edad_unidad,
    pesoKg: asNumber(row.peso_kg),
    antirrabica: asBool(row.antirrabica),
    antirrabicaFecha: asDate(row.antirrabica_fecha),
    antiparasitarioInterno: asString(row.antiparasitario_interno),
    antiparasitarioInternoFecha: asDate(row.antiparasitario_interno_fecha),
    antiparasitarioExterno: asString(row.antiparasitario_externo),
    antiparasitarioExternoFecha: asDate(row.antiparasitario_externo_fecha),
    observaciones: asString(row.observaciones),
    createdAt: String(row.created_at),
    tutor: {
      id: row.tutor_id,
      nombre: row.tutor_nombre,
      documento: asString(row.documento),
      contacto: row.contacto,
      domicilio: row.domicilio,
    },
  };
}

const PACIENTE_SELECT = `
  p.id, p.numero_hc, p.especie, p.nombre, p.sexo, p.estado_reproductivo,
  p.raza, p.pelaje, p.edad_cantidad, p.edad_unidad, p.peso_kg,
  p.antirrabica, p.antirrabica_fecha::text, p.antiparasitario_interno,
  p.antiparasitario_interno_fecha::text, p.antiparasitario_externo,
  p.antiparasitario_externo_fecha::text, p.observaciones, p.created_at::text,
  t.id AS tutor_id, t.nombre AS tutor_nombre, t.documento, t.contacto, t.domicilio
`;

export async function getStats(): Promise<Stats> {
  if (isSampleDb()) return sample.getStats();
  const sql = getSql();
  const rows = await sql`
    SELECT
      count(*)::int AS total,
      count(*) FILTER (WHERE NOT antirrabica)::int AS sin_antirrabica,
      count(*) FILTER (
        WHERE antirrabica
          AND antirrabica_fecha IS NOT NULL
          AND (antirrabica_fecha + interval '1 year')::date
            <= (timezone('America/Argentina/Buenos_Aires', now()))::date
      )::int AS vencidas,
      count(*) FILTER (
        WHERE EXISTS (
          SELECT 1
          FROM consultas c
          WHERE c.paciente_id = pacientes.id
            AND c.fecha = (timezone('America/Argentina/Buenos_Aires', now()))::date
        )
      )::int AS hoy
    FROM pacientes
  `;
  const row = rows[0] as { total: number; sin_antirrabica: number; vencidas: number; hoy: number } | undefined;
  return {
    total: Number(row?.total ?? 0),
    sinAntirrabica: Number(row?.sin_antirrabica ?? 0),
    vencidas: Number(row?.vencidas ?? 0),
    hoy: Number(row?.hoy ?? 0),
  };
}

function num(value: unknown) {
  return Number(value ?? 0);
}

export async function getInforme(): Promise<Informe> {
  if (isSampleDb()) return sample.getInforme();
  const sql = getSql();
  const hoy = `(timezone('America/Argentina/Buenos_Aires', now()))::date`;
  const pacientes = await sql.query(`
    SELECT
      count(*)::int AS pacientes,
      count(*) FILTER (WHERE especie = 'canino')::int AS caninos,
      count(*) FILTER (WHERE especie = 'felino')::int AS felinos,
      count(*) FILTER (WHERE sexo = 'macho')::int AS machos,
      count(*) FILTER (WHERE sexo = 'hembra')::int AS hembras,
      count(*) FILTER (WHERE estado_reproductivo = 'castrado')::int AS castrados,
      count(*) FILTER (WHERE estado_reproductivo = 'entero')::int AS enteros,
      count(*) FILTER (WHERE estado_reproductivo = 'desconocido')::int AS repro_desconocido,
      count(*) FILTER (WHERE antirrabica)::int AS con_antirrabica,
      count(*) FILTER (WHERE NOT antirrabica)::int AS sin_antirrabica,
      count(*) FILTER (
        WHERE antirrabica
          AND antirrabica_fecha IS NOT NULL
          AND (antirrabica_fecha + interval '1 year')::date <= ${hoy}
      )::int AS antirrabica_vencida,
      count(*) FILTER (WHERE antirrabica AND antirrabica_fecha IS NULL)::int AS antirrabica_sin_fecha,
      count(*) FILTER (WHERE antiparasitario_interno IS NOT NULL)::int AS antiparasitario_interno,
      count(*) FILTER (WHERE antiparasitario_externo IS NOT NULL)::int AS antiparasitario_externo,
      count(*) FILTER (WHERE btrim(nombre) = '')::int AS sin_nombre
    FROM pacientes
  `);
  const tutores = await sql.query(`SELECT count(*)::int AS tutores FROM tutores`);
  const atenciones = await sql.query(`
    SELECT
      count(*)::int AS total,
      count(*) FILTER (WHERE fecha = ${hoy})::int AS hoy,
      count(*) FILTER (
        WHERE fecha >= date_trunc('month', ${hoy})::date AND fecha <= ${hoy}
      )::int AS mes,
      count(*) FILTER (
        WHERE fecha >= date_trunc('year', ${hoy})::date AND fecha <= ${hoy}
      )::int AS anio
    FROM consultas
  `);
  const motivos = await sql.query(`
    SELECT motivo, count(*)::int AS cantidad
    FROM consultas
    GROUP BY motivo
  `);

  const fila = (pacientes[0] ?? {}) as Record<string, unknown>;
  const visitas = (atenciones[0] ?? {}) as Record<string, unknown>;
  const porMotivo = new Map(
    (motivos as { motivo: string; cantidad: number }[]).map((item) => [item.motivo, Number(item.cantidad)]),
  );

  return {
    pacientes: num(fila.pacientes),
    caninos: num(fila.caninos),
    felinos: num(fila.felinos),
    machos: num(fila.machos),
    hembras: num(fila.hembras),
    castrados: num(fila.castrados),
    enteros: num(fila.enteros),
    reproDesconocido: num(fila.repro_desconocido),
    conAntirrabica: num(fila.con_antirrabica),
    sinAntirrabica: num(fila.sin_antirrabica),
    antirrabicaVencida: num(fila.antirrabica_vencida),
    antirrabicaSinFecha: num(fila.antirrabica_sin_fecha),
    conAntiparasitarioInterno: num(fila.antiparasitario_interno),
    conAntiparasitarioExterno: num(fila.antiparasitario_externo),
    sinNombre: num(fila.sin_nombre),
    tutores: num((tutores[0] as { tutores?: number } | undefined)?.tutores),
    atenciones: num(visitas.total),
    atencionesHoy: num(visitas.hoy),
    atencionesMes: num(visitas.mes),
    atencionesAnio: num(visitas.anio),
    motivos: [
      ...MOTIVOS.map((motivo) => ({ etiqueta: motivo, cantidad: porMotivo.get(motivo) ?? 0 })),
      ...[...porMotivo.entries()]
        .filter(([motivo]) => !MOTIVOS.includes(motivo as (typeof MOTIVOS)[number]))
        .map(([motivo, cantidad]) => ({ etiqueta: motivo, cantidad })),
    ],
  };
}

export async function listPacientes(filters: {
  q?: string;
  especie?: string;
  antirrabica?: string;
  completo?: boolean;
}): Promise<{ items: PacienteListItem[]; truncated: boolean }> {
  if (isSampleDb()) return sample.listPacientes(filters);
  const sql = getSql();
  const query = filters.q?.trim() ?? "";
  const hasQuery = query.length > 0;
  const especie = filters.especie === "canino" || filters.especie === "felino" ? filters.especie : null;
  const rabies =
    filters.antirrabica === "si" ||
    filters.antirrabica === "no" ||
    filters.antirrabica === "vencida" ||
    filters.antirrabica === "citar"
      ? filters.antirrabica
      : null;
  const like = hasQuery ? likePattern(query) : "%";
  const exact = hasQuery ? fold(query) : "";

  const rows = await sql`
    SELECT
      p.id,
      p.numero_hc,
      p.especie,
      p.nombre,
      p.sexo,
      p.edad_cantidad,
      p.edad_unidad,
      p.antirrabica,
      p.antirrabica_fecha::text,
      t.nombre AS tutor_nombre,
      t.contacto,
      t.domicilio,
      c.fecha::text AS ultima_fecha,
      c.motivo AS ultimo_motivo,
      c.ayuno AS ultimo_ayuno
    FROM pacientes p
    JOIN tutores t ON t.id = p.tutor_id
    LEFT JOIN LATERAL (
      SELECT fecha, motivo, ayuno
      FROM consultas
      WHERE paciente_id = p.id
      ORDER BY fecha DESC, created_at DESC
      LIMIT 1
    ) c ON true
    WHERE (${especie}::text IS NULL OR p.especie = ${especie})
      AND (
        ${rabies}::text IS NULL
        OR (${rabies} = 'si' AND p.antirrabica AND p.antirrabica_fecha IS NOT NULL
          AND (p.antirrabica_fecha + interval '1 year')::date
            > (timezone('America/Argentina/Buenos_Aires', now()))::date)
        OR (${rabies} = 'no' AND NOT p.antirrabica)
        OR (${rabies} = 'vencida' AND p.antirrabica AND p.antirrabica_fecha IS NOT NULL
          AND (p.antirrabica_fecha + interval '1 year')::date
            <= (timezone('America/Argentina/Buenos_Aires', now()))::date)
        OR (${rabies} = 'citar' AND (
          NOT p.antirrabica
          OR p.antirrabica_fecha IS NULL
          OR (p.antirrabica_fecha + interval '1 year')::date
            <= (timezone('America/Argentina/Buenos_Aires', now()))::date
        ))
      )
      AND (
        ${hasQuery} = false
        OR translate(lower(coalesce(p.nombre, '')), ${FOLD_FROM}, ${FOLD_TO}) LIKE ${like} ESCAPE '\\'
        OR translate(lower(t.nombre), ${FOLD_FROM}, ${FOLD_TO}) LIKE ${like} ESCAPE '\\'
        OR translate(lower(t.contacto), ${FOLD_FROM}, ${FOLD_TO}) LIKE ${like} ESCAPE '\\'
        OR translate(lower(t.domicilio), ${FOLD_FROM}, ${FOLD_TO}) LIKE ${like} ESCAPE '\\'
        OR translate(lower(coalesce(t.documento, '')), ${FOLD_FROM}, ${FOLD_TO}) LIKE ${like} ESCAPE '\\'
        OR translate(lower(p.numero_hc::text), ${FOLD_FROM}, ${FOLD_TO}) = ${exact}
        OR lpad(p.numero_hc::text, 5, '0') = ${exact}
        OR translate(lower('hc-' || lpad(p.numero_hc::text, 5, '0')), ${FOLD_FROM}, ${FOLD_TO}) = ${exact}
      )
    ORDER BY p.numero_hc DESC
    LIMIT ${filters.completo ? 5000 : 81}
  `;

  const mapped = rows.map((row) => {
    const item = row as {
      id: string;
      numero_hc: number | string;
      especie: Especie;
      nombre: string;
      sexo: Sexo;
      edad_cantidad: number | string | null;
      edad_unidad: Paciente["edadUnidad"];
      antirrabica: boolean | string;
      antirrabica_fecha: string | null;
      tutor_nombre: string;
      contacto: string;
      domicilio: string;
      ultima_fecha: string | null;
      ultimo_motivo: string | null;
      ultimo_ayuno: boolean | string | null;
    };
    return {
      id: item.id,
      numeroHc: Number(item.numero_hc),
      especie: item.especie,
      nombre: item.nombre ?? "",
      sexo: item.sexo,
      edadCantidad: asNumber(item.edad_cantidad),
      edadUnidad: item.edad_unidad,
      antirrabica: asBool(item.antirrabica),
      antirrabicaFecha: asDate(item.antirrabica_fecha),
      tutorNombre: item.tutor_nombre,
      contacto: item.contacto,
      domicilio: item.domicilio,
      ultimaFecha: asDate(item.ultima_fecha),
      ultimoMotivo: asString(item.ultimo_motivo),
      ultimoAyuno: item.ultimo_ayuno == null ? null : asBool(item.ultimo_ayuno),
    } satisfies PacienteListItem;
  });

  if (filters.completo) return { items: mapped, truncated: false };
  return { items: mapped.slice(0, 80), truncated: mapped.length > 80 };
}

export async function searchTutores(query: string): Promise<Tutor[]> {
  if (isSampleDb()) return sample.searchTutores(query);
  const sql = getSql();
  const like = likePattern(query);
  const rows = await sql`
    SELECT id, nombre, documento, contacto, domicilio
    FROM tutores
    WHERE translate(lower(nombre), ${FOLD_FROM}, ${FOLD_TO}) LIKE ${like} ESCAPE '\\'
      OR translate(lower(contacto), ${FOLD_FROM}, ${FOLD_TO}) LIKE ${like} ESCAPE '\\'
      OR translate(lower(coalesce(documento, '')), ${FOLD_FROM}, ${FOLD_TO}) LIKE ${like} ESCAPE '\\'
      OR translate(lower(domicilio), ${FOLD_FROM}, ${FOLD_TO}) LIKE ${like} ESCAPE '\\'
    ORDER BY nombre
    LIMIT 8
  `;
  return rows.map((row) => {
    const tutor = row as Tutor;
    return {
      id: tutor.id,
      nombre: tutor.nombre,
      documento: asString(tutor.documento),
      contacto: tutor.contacto,
      domicilio: tutor.domicilio,
    };
  });
}

async function selectPaciente(id: string) {
  const sql = getSql();
  const rows = await sql.query(
    `SELECT ${PACIENTE_SELECT}
     FROM pacientes p
     JOIN tutores t ON t.id = p.tutor_id
     WHERE p.id = $1::uuid`,
    [id],
  );
  return (rows as PacienteRow[])[0] ?? null;
}

export async function getFicha(id: string): Promise<{ paciente: Paciente; consultas: Consulta[]; otras: OtraFicha[] } | null> {
  if (isSampleDb()) return sample.getFicha(id);
  const row = await selectPaciente(id);
  if (!row) return null;
  const sql = getSql();
  const [consultasRows, otrasRows] = await Promise.all([
    sql`
      SELECT
        id, fecha::text, motivo, ayuno, anamnesis, peso_kg, temperatura,
        frecuencia_cardiaca, frecuencia_respiratoria, mucosas, hidratacion,
        diagnostico, tratamiento, observaciones, profesional,
        corregida_en::text, correccion
      FROM consultas
      WHERE paciente_id = ${id}::uuid
      ORDER BY fecha DESC, created_at DESC
    `,
    sql`
      SELECT id, numero_hc, nombre, especie
      FROM pacientes
      WHERE tutor_id = ${row.tutor_id}::uuid AND id <> ${id}::uuid
      ORDER BY numero_hc DESC
    `,
  ]);

  const consultas = consultasRows.map((item) => {
    const consulta = item as {
      id: string;
      fecha: string;
      motivo: string;
      ayuno: boolean | string;
      anamnesis: string | null;
      peso_kg: number | string | null;
      temperatura: number | string | null;
      frecuencia_cardiaca: number | string | null;
      frecuencia_respiratoria: number | string | null;
      mucosas: string | null;
      hidratacion: string | null;
      diagnostico: string | null;
      tratamiento: string | null;
      observaciones: string | null;
      profesional: string | null;
      corregida_en: string | null;
      correccion: string | null;
    };
    return {
      id: consulta.id,
      fecha: asDate(consulta.fecha) ?? "",
      motivo: consulta.motivo,
      ayuno: asBool(consulta.ayuno),
      anamnesis: asString(consulta.anamnesis),
      pesoKg: asNumber(consulta.peso_kg),
      temperatura: asNumber(consulta.temperatura),
      frecuenciaCardiaca: asNumber(consulta.frecuencia_cardiaca),
      frecuenciaRespiratoria: asNumber(consulta.frecuencia_respiratoria),
      mucosas: asString(consulta.mucosas),
      hidratacion: asString(consulta.hidratacion),
      diagnostico: asString(consulta.diagnostico),
      tratamiento: asString(consulta.tratamiento),
      observaciones: asString(consulta.observaciones),
      profesional: asString(consulta.profesional),
      corregidaEn: asString(consulta.corregida_en),
      correccion: asString(consulta.correccion),
    } satisfies Consulta;
  });

  const otras = otrasRows.map((item) => {
    const otra = item as { id: string; numero_hc: number | string; nombre: string; especie: Especie };
    return {
      id: otra.id,
      numeroHc: Number(otra.numero_hc),
      nombre: otra.nombre ?? "",
      especie: otra.especie,
    } satisfies OtraFicha;
  });

  return { paciente: mapPaciente(row), consultas, otras };
}

function pacienteValues(paciente: PacienteInput) {
  return {
    especie: paciente.especie,
    nombre: paciente.nombre,
    sexo: paciente.sexo,
    estadoReproductivo: paciente.estadoReproductivo,
    raza: paciente.raza,
    pelaje: paciente.pelaje,
    edadCantidad: paciente.edadCantidad,
    edadUnidad: paciente.edadUnidad,
    pesoKg: paciente.pesoKg,
    antirrabica: paciente.antirrabica,
    antirrabicaFecha: paciente.antirrabicaFecha,
    antiparasitarioInterno: paciente.antiparasitarioInterno,
    antiparasitarioInternoFecha: paciente.antiparasitarioInternoFecha,
    antiparasitarioExterno: paciente.antiparasitarioExterno,
    antiparasitarioExternoFecha: paciente.antiparasitarioExternoFecha,
    observaciones: paciente.observaciones,
  };
}

export async function insertHistoria(input: HistoriaInput) {
  if (isSampleDb()) return sample.insertHistoria(input);
  const sql = getSql();
  const paciente = pacienteValues(input.paciente);
  const consulta = input.consulta;
  const rows = input.tutorId
    ? await sql`
        WITH tutor_ok AS (
          SELECT id FROM tutores WHERE id = ${input.tutorId}::uuid
        ),
        nuevo_paciente AS (
          INSERT INTO pacientes (
            tutor_id, especie, nombre, sexo, estado_reproductivo, raza, pelaje,
            edad_cantidad, edad_unidad, peso_kg, antirrabica, antirrabica_fecha,
            antiparasitario_interno, antiparasitario_interno_fecha,
            antiparasitario_externo, antiparasitario_externo_fecha, observaciones
          )
          SELECT
            id, ${paciente.especie}::text, ${paciente.nombre}::text, ${paciente.sexo}::text,
            ${paciente.estadoReproductivo}::text, ${paciente.raza}::text, ${paciente.pelaje}::text,
            ${paciente.edadCantidad}::int, ${paciente.edadUnidad}::text, ${paciente.pesoKg}::numeric,
            ${paciente.antirrabica}::boolean, ${paciente.antirrabicaFecha}::date,
            ${paciente.antiparasitarioInterno}::text, ${paciente.antiparasitarioInternoFecha}::date,
            ${paciente.antiparasitarioExterno}::text, ${paciente.antiparasitarioExternoFecha}::date,
            ${paciente.observaciones}::text
          FROM tutor_ok
          RETURNING id
        )
        INSERT INTO consultas (
          paciente_id, fecha, motivo, ayuno, anamnesis, peso_kg, temperatura,
          frecuencia_cardiaca, frecuencia_respiratoria, mucosas, hidratacion,
          diagnostico, tratamiento, observaciones, profesional
        )
        SELECT
          id, ${consulta.fecha}::date, ${consulta.motivo}::text, ${consulta.ayuno}::boolean,
          ${consulta.anamnesis}::text, ${consulta.pesoKg}::numeric, ${consulta.temperatura}::numeric,
          ${consulta.frecuenciaCardiaca}::int, ${consulta.frecuenciaRespiratoria}::int,
          ${consulta.mucosas}::text, ${consulta.hidratacion}::text, ${consulta.diagnostico}::text,
          ${consulta.tratamiento}::text, ${consulta.observaciones}::text, ${consulta.profesional}::text
        FROM nuevo_paciente
        RETURNING paciente_id
      `
    : await sql`
        WITH nuevo_tutor AS (
          INSERT INTO tutores (nombre, documento, contacto, domicilio)
          VALUES (
            ${input.tutor!.nombre}, ${input.tutor!.documento},
            ${input.tutor!.contacto}, ${input.tutor!.domicilio}
          )
          RETURNING id
        ),
        nuevo_paciente AS (
          INSERT INTO pacientes (
            tutor_id, especie, nombre, sexo, estado_reproductivo, raza, pelaje,
            edad_cantidad, edad_unidad, peso_kg, antirrabica, antirrabica_fecha,
            antiparasitario_interno, antiparasitario_interno_fecha,
            antiparasitario_externo, antiparasitario_externo_fecha, observaciones
          )
          SELECT
            id, ${paciente.especie}::text, ${paciente.nombre}::text, ${paciente.sexo}::text,
            ${paciente.estadoReproductivo}::text, ${paciente.raza}::text, ${paciente.pelaje}::text,
            ${paciente.edadCantidad}::int, ${paciente.edadUnidad}::text, ${paciente.pesoKg}::numeric,
            ${paciente.antirrabica}::boolean, ${paciente.antirrabicaFecha}::date,
            ${paciente.antiparasitarioInterno}::text, ${paciente.antiparasitarioInternoFecha}::date,
            ${paciente.antiparasitarioExterno}::text, ${paciente.antiparasitarioExternoFecha}::date,
            ${paciente.observaciones}::text
          FROM nuevo_tutor
          RETURNING id
        )
        INSERT INTO consultas (
          paciente_id, fecha, motivo, ayuno, anamnesis, peso_kg, temperatura,
          frecuencia_cardiaca, frecuencia_respiratoria, mucosas, hidratacion,
          diagnostico, tratamiento, observaciones, profesional
        )
        SELECT
          id, ${consulta.fecha}::date, ${consulta.motivo}::text, ${consulta.ayuno}::boolean,
          ${consulta.anamnesis}::text, ${consulta.pesoKg}::numeric, ${consulta.temperatura}::numeric,
          ${consulta.frecuenciaCardiaca}::int, ${consulta.frecuenciaRespiratoria}::int,
          ${consulta.mucosas}::text, ${consulta.hidratacion}::text, ${consulta.diagnostico}::text,
          ${consulta.tratamiento}::text, ${consulta.observaciones}::text, ${consulta.profesional}::text
        FROM nuevo_paciente
        RETURNING paciente_id
      `;

  const id = (rows[0] as { paciente_id?: string } | undefined)?.paciente_id;
  if (!id) throw new Error("NO_TUTOR");
  return id;
}

export async function insertConsulta(pacienteId: string, consulta: ConsultaInput) {
  if (isSampleDb()) return sample.insertConsulta(pacienteId, consulta);
  const sql = getSql();
  const rows = await sql`
    INSERT INTO consultas (
      paciente_id, fecha, motivo, ayuno, anamnesis, peso_kg, temperatura,
      frecuencia_cardiaca, frecuencia_respiratoria, mucosas, hidratacion,
      diagnostico, tratamiento, observaciones, profesional
    )
    SELECT
      id, ${consulta.fecha}::date, ${consulta.motivo}::text, ${consulta.ayuno}::boolean,
      ${consulta.anamnesis}::text, ${consulta.pesoKg}::numeric, ${consulta.temperatura}::numeric,
      ${consulta.frecuenciaCardiaca}::int, ${consulta.frecuenciaRespiratoria}::int,
      ${consulta.mucosas}::text, ${consulta.hidratacion}::text, ${consulta.diagnostico}::text,
      ${consulta.tratamiento}::text, ${consulta.observaciones}::text, ${consulta.profesional}::text
    FROM pacientes
    WHERE id = ${pacienteId}::uuid
    RETURNING id
  `;
  if (!rows[0]) throw new Error("NO_TUTOR");
}

export async function updateFicha(pacienteId: string, tutor: TutorNuevo, paciente: PacienteInput) {
  if (isSampleDb()) return sample.updateFicha(pacienteId, tutor, paciente);
  const sql = getSql();
  const current = await selectPaciente(pacienteId);
  if (!current) throw new Error("NO_TUTOR");
  await sql.transaction([
    sql`
      UPDATE tutores
      SET nombre = ${tutor.nombre}::text,
          documento = ${tutor.documento}::text,
          contacto = ${tutor.contacto}::text,
          domicilio = ${tutor.domicilio}::text
      WHERE id = ${current.tutor_id}::uuid
    `,
    sql`
      UPDATE pacientes
      SET especie = ${paciente.especie}::text,
          nombre = ${paciente.nombre}::text,
          sexo = ${paciente.sexo}::text,
          estado_reproductivo = ${paciente.estadoReproductivo}::text,
          raza = ${paciente.raza}::text,
          pelaje = ${paciente.pelaje}::text,
          edad_cantidad = ${paciente.edadCantidad}::int,
          edad_unidad = ${paciente.edadUnidad}::text,
          peso_kg = ${paciente.pesoKg}::numeric,
          antirrabica = ${paciente.antirrabica}::boolean,
          antirrabica_fecha = ${paciente.antirrabicaFecha}::date,
          antiparasitario_interno = ${paciente.antiparasitarioInterno}::text,
          antiparasitario_interno_fecha = ${paciente.antiparasitarioInternoFecha}::date,
          antiparasitario_externo = ${paciente.antiparasitarioExterno}::text,
          antiparasitario_externo_fecha = ${paciente.antiparasitarioExternoFecha}::date,
          observaciones = ${paciente.observaciones}::text,
          updated_at = now()
      WHERE id = ${pacienteId}::uuid
    `,
  ]);
}

export async function listCitas(): Promise<CitaAntirrabica[]> {
  if (isSampleDb()) return sample.listCitas();
  const sql = getSql();
  const rows = await sql`
    SELECT
      p.id, p.numero_hc, p.especie, p.nombre, p.antirrabica, p.antirrabica_fecha::text,
      t.nombre AS tutor_nombre, t.contacto, t.domicilio
    FROM pacientes p
    JOIN tutores t ON t.id = p.tutor_id
    WHERE NOT p.antirrabica
      OR p.antirrabica_fecha IS NULL
      OR (p.antirrabica_fecha + interval '1 year')::date
        <= (timezone('America/Argentina/Buenos_Aires', now()))::date
    ORDER BY p.numero_hc
  `;
  return rows.map((row) => {
    const item = row as {
      id: string;
      numero_hc: number | string;
      especie: Especie;
      nombre: string;
      antirrabica: boolean | string;
      antirrabica_fecha: string | null;
      tutor_nombre: string;
      contacto: string;
      domicilio: string;
    };
    const antirrabica = asBool(item.antirrabica);
    const fecha = asDate(item.antirrabica_fecha);
    return {
      id: item.id,
      numeroHc: Number(item.numero_hc),
      especie: item.especie,
      nombre: item.nombre ?? "",
      tutorNombre: item.tutor_nombre,
      contacto: item.contacto,
      domicilio: item.domicilio,
      antirrabica,
      antirrabicaFecha: fecha,
      estado: estadoRabia(antirrabica, fecha),
    };
  });
}

export async function getConsulta(pacienteId: string, consultaId: string): Promise<Consulta | null> {
  if (isSampleDb()) return sample.getConsulta(pacienteId, consultaId);
  const sql = getSql();
  const rows = await sql`
    SELECT
      id, fecha::text, motivo, ayuno, anamnesis, peso_kg, temperatura,
      frecuencia_cardiaca, frecuencia_respiratoria, mucosas, hidratacion,
      diagnostico, tratamiento, observaciones, profesional,
      corregida_en::text, correccion
    FROM consultas
    WHERE id = ${consultaId}::uuid AND paciente_id = ${pacienteId}::uuid
  `;
  const consulta = rows[0] as
    | {
        id: string;
        fecha: string;
        motivo: string;
        ayuno: boolean | string;
        anamnesis: string | null;
        peso_kg: number | string | null;
        temperatura: number | string | null;
        frecuencia_cardiaca: number | string | null;
        frecuencia_respiratoria: number | string | null;
        mucosas: string | null;
        hidratacion: string | null;
        diagnostico: string | null;
        tratamiento: string | null;
        observaciones: string | null;
        profesional: string | null;
        corregida_en: string | null;
        correccion: string | null;
      }
    | undefined;
  if (!consulta) return null;
  return {
    id: consulta.id,
    fecha: asDate(consulta.fecha) ?? "",
    motivo: consulta.motivo,
    ayuno: asBool(consulta.ayuno),
    anamnesis: asString(consulta.anamnesis),
    pesoKg: asNumber(consulta.peso_kg),
    temperatura: asNumber(consulta.temperatura),
    frecuenciaCardiaca: asNumber(consulta.frecuencia_cardiaca),
    frecuenciaRespiratoria: asNumber(consulta.frecuencia_respiratoria),
    mucosas: asString(consulta.mucosas),
    hidratacion: asString(consulta.hidratacion),
    diagnostico: asString(consulta.diagnostico),
    tratamiento: asString(consulta.tratamiento),
    observaciones: asString(consulta.observaciones),
    profesional: asString(consulta.profesional),
    corregidaEn: asString(consulta.corregida_en),
    correccion: asString(consulta.correccion),
  };
}

export async function updateConsulta(
  pacienteId: string,
  consultaId: string,
  consulta: ConsultaInput,
  correccion: string,
) {
  if (isSampleDb()) return sample.updateConsulta(pacienteId, consultaId, consulta, correccion);
  const sql = getSql();
  const rows = await sql`
    UPDATE consultas
    SET fecha = ${consulta.fecha}::date,
        motivo = ${consulta.motivo}::text,
        ayuno = ${consulta.ayuno}::boolean,
        anamnesis = ${consulta.anamnesis}::text,
        peso_kg = ${consulta.pesoKg}::numeric,
        temperatura = ${consulta.temperatura}::numeric,
        frecuencia_cardiaca = ${consulta.frecuenciaCardiaca}::int,
        frecuencia_respiratoria = ${consulta.frecuenciaRespiratoria}::int,
        mucosas = ${consulta.mucosas}::text,
        hidratacion = ${consulta.hidratacion}::text,
        diagnostico = ${consulta.diagnostico}::text,
        tratamiento = ${consulta.tratamiento}::text,
        observaciones = ${consulta.observaciones}::text,
        profesional = ${consulta.profesional}::text,
        corregida_en = now(),
        correccion = ${correccion}::text
    WHERE id = ${consultaId}::uuid AND paciente_id = ${pacienteId}::uuid
    RETURNING id
  `;
  if (!rows[0]) throw new Error("NO_TUTOR");
}

export async function listAtencionesMes(): Promise<
  {
    fecha: string;
    numeroHc: number;
    nombre: string;
    tutorNombre: string;
    motivo: string;
    profesional: string | null;
    diagnostico: string | null;
    tratamiento: string | null;
  }[]
> {
  if (isSampleDb()) return sample.listAtencionesMes();
  const sql = getSql();
  const rows = await sql`
    SELECT
      c.fecha::text, p.numero_hc, p.nombre, t.nombre AS tutor_nombre,
      c.motivo, c.profesional, c.diagnostico, c.tratamiento
    FROM consultas c
    JOIN pacientes p ON p.id = c.paciente_id
    JOIN tutores t ON t.id = p.tutor_id
    WHERE c.fecha >= date_trunc('month', (timezone('America/Argentina/Buenos_Aires', now()))::date)::date
      AND c.fecha <= (timezone('America/Argentina/Buenos_Aires', now()))::date
    ORDER BY c.fecha, p.numero_hc
  `;
  return rows.map((row) => {
    const item = row as {
      fecha: string;
      numero_hc: number | string;
      nombre: string;
      tutor_nombre: string;
      motivo: string;
      profesional: string | null;
      diagnostico: string | null;
      tratamiento: string | null;
    };
    return {
      fecha: asDate(item.fecha) ?? "",
      numeroHc: Number(item.numero_hc),
      nombre: item.nombre ?? "",
      tutorNombre: item.tutor_nombre,
      motivo: item.motivo,
      profesional: asString(item.profesional),
      diagnostico: asString(item.diagnostico),
      tratamiento: asString(item.tratamiento),
    };
  });
}

export async function applySchema() {
  if (isSampleDb()) return;
  const sql = getSql();
  for (const statement of schemaStatements()) {
    await sql.query(statement);
  }
}

export async function databaseStatus(): Promise<"muestra" | "sin-url" | "sin-conexion" | "sin-tablas" | "ok"> {
  if (isSampleDb()) return "muestra";
  if (!process.env.DATABASE_URL) return "sin-url";
  const sql = getSql();
  try {
    await sql`SELECT 1`;
  } catch {
    return "sin-conexion";
  }
  try {
    await sql`SELECT 1 FROM pacientes LIMIT 1`;
    return "ok";
  } catch (error) {
    const code = error && typeof error === "object" && "code" in error ? String(error.code) : "";
    if (code === "42P01" || (error instanceof Error && /does not exist/i.test(error.message))) {
      return "sin-tablas";
    }
    return "sin-conexion";
  }
}
