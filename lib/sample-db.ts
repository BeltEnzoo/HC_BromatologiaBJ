import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { estadoRabia, formatHc, todayAR } from "@/lib/format";
import type {
  Consulta,
  ConsultaInput,
  HistoriaInput,
  Informe,
  OtraFicha,
  Paciente,
  PacienteInput,
  CitaAntirrabica,
  PacienteListItem,
  Stats,
  Tutor,
  TutorNuevo,
} from "@/lib/types";
import { MOTIVOS } from "@/lib/constants";

type StoredPaciente = Omit<Paciente, "tutor"> & {
  tutorId: string;
  updatedAt: string;
};

type StoredConsulta = Consulta & {
  pacienteId: string;
  createdAt: string;
};

type Store = {
  tutores: Tutor[];
  pacientes: StoredPaciente[];
  consultas: StoredConsulta[];
};

const FILE = join(process.cwd(), "data", "muestra.json");

const FOLD_FROM = "áàäâéèëêíìïîóòöôúùüûñ";
const FOLD_TO = "aaaaeeeeiiiioooouuuun";

function fold(value: string) {
  let folded = value.trim().toLowerCase();
  for (let index = 0; index < FOLD_FROM.length; index += 1) {
    folded = folded.replaceAll(FOLD_FROM[index]!, FOLD_TO[index]!);
  }
  return folded;
}

function includesFolded(value: string | null | undefined, query: string) {
  return fold(value ?? "").includes(query);
}

function seed(): Store {
  const hoy = todayAR();
  const maria = "a1000000-0000-4000-8000-000000000001";
  const juan = "a1000000-0000-4000-8000-000000000002";
  const lucia = "a1000000-0000-4000-8000-000000000003";
  const rocco = "b2000000-0000-4000-8000-000000000001";
  const luna = "b2000000-0000-4000-8000-000000000002";
  const china = "b2000000-0000-4000-8000-000000000003";
  const blanco = "b2000000-0000-4000-8000-000000000004";
  const tomi = "b2000000-0000-4000-8000-000000000005";

  return {
    tutores: [
      { id: maria, nombre: "María López", documento: "30111222", contacto: "11 5555-0101", domicilio: "Av. San Martín 450" },
      { id: juan, nombre: "Juan Pereyra", documento: "28444555", contacto: "11 4444-2020", domicilio: "Calle Belgrano 88" },
      { id: lucia, nombre: "Lucía Fernández", documento: "35666777", contacto: "11 3333-9090", domicilio: "Pasaje Los Aromos 12" },
    ],
    pacientes: [
      animal(rocco, 1, maria, {
        especie: "canino",
        nombre: "Rocco",
        sexo: "macho",
        estadoReproductivo: "castrado",
        raza: "Labrador",
        pelaje: "Dorado",
        edadCantidad: 4,
        edadUnidad: "anos",
        pesoKg: 28.5,
        antirrabica: true,
        antirrabicaFecha: "2026-03-12",
        antiparasitarioInterno: "Drontal",
        antiparasitarioInternoFecha: "2026-11-02",
        antiparasitarioExterno: "Revolution",
        antiparasitarioExternoFecha: "2026-11-02",
        observaciones: "Se asusta con los ruidos fuertes.",
      }),
      animal(luna, 2, maria, {
        especie: "felino",
        nombre: "Luna",
        sexo: "hembra",
        estadoReproductivo: "entero",
        raza: "Común europeo",
        pelaje: "Atigrado",
        edadCantidad: 2,
        edadUnidad: "anos",
        pesoKg: 4.2,
        antirrabica: false,
        antirrabicaFecha: null,
        antiparasitarioInterno: null,
        antiparasitarioInternoFecha: null,
        antiparasitarioExterno: "Frontline",
        antiparasitarioExternoFecha: "2026-12-01",
        observaciones: null,
      }),
      animal(china, 3, juan, {
        especie: "canino",
        nombre: "China",
        sexo: "hembra",
        estadoReproductivo: "entero",
        raza: "Mestiza",
        pelaje: "Negro",
        edadCantidad: 8,
        edadUnidad: "meses",
        pesoKg: 9,
        antirrabica: true,
        antirrabicaFecha: hoy,
        antiparasitarioInterno: null,
        antiparasitarioInternoFecha: null,
        antiparasitarioExterno: null,
        antiparasitarioExternoFecha: null,
        observaciones: null,
      }),
      animal(blanco, 4, lucia, {
        especie: "felino",
        nombre: "",
        sexo: "macho",
        estadoReproductivo: "desconocido",
        raza: null,
        pelaje: "Blanco",
        edadCantidad: null,
        edadUnidad: null,
        pesoKg: 3.4,
        antirrabica: false,
        antirrabicaFecha: null,
        antiparasitarioInterno: null,
        antiparasitarioInternoFecha: null,
        antiparasitarioExterno: null,
        antiparasitarioExternoFecha: null,
        observaciones: "Ingresó sin tutor identificado. Señas: mancha gris en la oreja izquierda.",
      }),
      animal(tomi, 5, juan, {
        especie: "canino",
        nombre: "Tomi",
        sexo: "macho",
        estadoReproductivo: "castrado",
        raza: "Caniche",
        pelaje: "Blanco",
        edadCantidad: 7,
        edadUnidad: "anos",
        pesoKg: 6.1,
        antirrabica: true,
        antirrabicaFecha: "2026-01-20",
        antiparasitarioInterno: "Panacur",
        antiparasitarioInternoFecha: "2026-09-20",
        antiparasitarioExterno: null,
        antiparasitarioExternoFecha: null,
        observaciones: null,
      }),
    ],
    consultas: [
      visita("c3000000-0000-4000-8000-000000000001", rocco, "2026-06-15", {
        motivo: "Castración",
        ayuno: true,
        anamnesis: "Programado para castración. Comió anoche.",
        pesoKg: 27.8,
        temperatura: 38.6,
        frecuenciaCardiaca: 110,
        frecuenciaRespiratoria: 24,
        mucosas: "Rosadas",
        hidratacion: "Normal",
        diagnostico: "Apto para cirugía",
        tratamiento: "Castración. Meloxicam 0,1 mg/kg.",
        observaciones: "Recuperación sin novedades.",
        profesional: "Dra. Suárez",
      }),
      visita("c3000000-0000-4000-8000-000000000002", rocco, "2026-11-02", {
        motivo: "Desparasitación",
        ayuno: false,
        anamnesis: null,
        pesoKg: 28.2,
        temperatura: null,
        frecuenciaCardiaca: null,
        frecuenciaRespiratoria: null,
        mucosas: null,
        hidratacion: null,
        diagnostico: null,
        tratamiento: "Drontal y Revolution.",
        observaciones: null,
        profesional: "Dra. Suárez",
      }),
      visita("c3000000-0000-4000-8000-000000000003", rocco, hoy, {
        motivo: "Control",
        ayuno: false,
        anamnesis: "Come bien. Sin vómitos.",
        pesoKg: 28.5,
        temperatura: 38.4,
        frecuenciaCardiaca: 100,
        frecuenciaRespiratoria: 22,
        mucosas: "Rosadas",
        hidratacion: "Normal",
        diagnostico: "Control favorable",
        tratamiento: "Ninguno.",
        observaciones: null,
        profesional: "Dra. Suárez",
      }),
      visita("c3000000-0000-4000-8000-000000000004", luna, "2026-12-01", {
        motivo: "Consulta clínica",
        ayuno: false,
        anamnesis: "Estornudos desde hace tres días.",
        pesoKg: 4.2,
        temperatura: 39.1,
        frecuenciaCardiaca: 180,
        frecuenciaRespiratoria: 32,
        mucosas: "Rosadas",
        hidratacion: "Normal",
        diagnostico: "Resfrío",
        tratamiento: "Control en una semana si persiste.",
        observaciones: "No tiene antirrábica.",
        profesional: "Dr. Molina",
      }),
      visita("c3000000-0000-4000-8000-000000000005", china, hoy, {
        motivo: "Vacunación antirrábica",
        ayuno: false,
        anamnesis: null,
        pesoKg: 9,
        temperatura: 38.5,
        frecuenciaCardiaca: null,
        frecuenciaRespiratoria: null,
        mucosas: "Rosadas",
        hidratacion: "Normal",
        diagnostico: null,
        tratamiento: "Vacuna antirrábica.",
        observaciones: null,
        profesional: "Dra. Suárez",
      }),
      visita("c3000000-0000-4000-8000-000000000006", blanco, "2026-12-10", {
        motivo: "Observación antirrábica",
        ayuno: false,
        anamnesis: "Mordedura reportada por un vecino.",
        pesoKg: 3.4,
        temperatura: 38.7,
        frecuenciaCardiaca: 190,
        frecuenciaRespiratoria: 30,
        mucosas: "Rosadas",
        hidratacion: "Leve",
        diagnostico: "En observación",
        tratamiento: "Agua y alimento. Control diario.",
        observaciones: "Día 1 de observación.",
        profesional: "Dr. Molina",
      }),
      visita("c3000000-0000-4000-8000-000000000007", tomi, "2026-09-20", {
        motivo: "Control",
        ayuno: false,
        anamnesis: "Control anual.",
        pesoKg: 6.1,
        temperatura: 38.3,
        frecuenciaCardiaca: 96,
        frecuenciaRespiratoria: 20,
        mucosas: "Rosadas",
        hidratacion: "Normal",
        diagnostico: "Sano",
        tratamiento: "Panacur.",
        observaciones: null,
        profesional: "Dra. Suárez",
      }),
    ],
  };
}

function animal(
  id: string,
  numeroHc: number,
  tutorId: string,
  data: PacienteInput,
): StoredPaciente {
  return {
    id,
    numeroHc,
    tutorId,
    createdAt: "2026-06-01T12:00:00.000Z",
    updatedAt: "2026-12-16T12:00:00.000Z",
    ...data,
  };
}

function visita(
  id: string,
  pacienteId: string,
  fecha: string,
  data: Omit<ConsultaInput, "fecha">,
): StoredConsulta {
  return {
    id,
    pacienteId,
    fecha,
    createdAt: `${fecha}T12:00:00.000Z`,
    corregidaEn: null,
    correccion: null,
    ...data,
  };
}

let queue: Promise<unknown> = Promise.resolve();

function readStore(): Store {
  try {
    return JSON.parse(readFileSync(FILE, "utf8")) as Store;
  } catch {
    const created = seed();
    writeStore(created);
    return created;
  }
}

function writeStore(store: Store) {
  mkdirSync(join(process.cwd(), "data"), { recursive: true });
  writeFileSync(FILE, JSON.stringify(store, null, 2), "utf8");
}

function withStore<T>(mutate: boolean, work: (store: Store) => T): Promise<T> {
  const run = queue.then(() => {
    const store = readStore();
    const result = work(store);
    if (mutate) writeStore(store);
    return result;
  });
  queue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

function tutorOf(store: Store, id: string) {
  const tutor = store.tutores.find((item) => item.id === id);
  if (!tutor) throw new Error("NO_TUTOR");
  return tutor;
}

function toPaciente(paciente: StoredPaciente, tutor: Tutor): Paciente {
  const { tutorId: _tutorId, updatedAt: _updatedAt, ...rest } = paciente;
  return { ...rest, tutor };
}

function latestConsulta(store: Store, pacienteId: string) {
  return store.consultas
    .filter((item) => item.pacienteId === pacienteId)
    .sort((a, b) => b.fecha.localeCompare(a.fecha) || b.createdAt.localeCompare(a.createdAt))[0];
}

function matchesPaciente(paciente: StoredPaciente, tutor: Tutor, query: string) {
  const folded = fold(query);
  const numero = String(paciente.numeroHc);
  const padded = numero.padStart(5, "0");
  if (folded === numero || folded === padded || folded === `hc-${padded}` || folded === formatHc(paciente.numeroHc).toLowerCase()) {
    return true;
  }
  return (
    includesFolded(paciente.nombre, folded) ||
    includesFolded(tutor.nombre, folded) ||
    includesFolded(tutor.contacto, folded) ||
    includesFolded(tutor.domicilio, folded) ||
    includesFolded(tutor.documento, folded)
  );
}

export function getStats() {
  return withStore(false, (store): Stats => {
    const hoy = todayAR();
    return {
      total: store.pacientes.length,
      sinAntirrabica: store.pacientes.filter((item) => !item.antirrabica).length,
      vencidas: store.pacientes.filter((item) => estadoRabia(item.antirrabica, item.antirrabicaFecha) === "vencida")
        .length,
      hoy: store.pacientes.filter((item) =>
        store.consultas.some((consulta) => consulta.pacienteId === item.id && consulta.fecha === hoy),
      ).length,
    };
  });
}

export function getInforme() {
  return withStore(false, (store): Informe => {
    const hoy = todayAR();
    const mes = hoy.slice(0, 7);
    const anio = hoy.slice(0, 4);
    const pacientes = store.pacientes;
    return {
      pacientes: pacientes.length,
      caninos: pacientes.filter((item) => item.especie === "canino").length,
      felinos: pacientes.filter((item) => item.especie === "felino").length,
      machos: pacientes.filter((item) => item.sexo === "macho").length,
      hembras: pacientes.filter((item) => item.sexo === "hembra").length,
      castrados: pacientes.filter((item) => item.estadoReproductivo === "castrado").length,
      enteros: pacientes.filter((item) => item.estadoReproductivo === "entero").length,
      reproDesconocido: pacientes.filter((item) => item.estadoReproductivo === "desconocido").length,
      conAntirrabica: pacientes.filter((item) => item.antirrabica).length,
      sinAntirrabica: pacientes.filter((item) => !item.antirrabica).length,
      antirrabicaVencida: pacientes.filter((item) => estadoRabia(item.antirrabica, item.antirrabicaFecha) === "vencida")
        .length,
      antirrabicaSinFecha: pacientes.filter((item) => estadoRabia(item.antirrabica, item.antirrabicaFecha) === "sin-fecha")
        .length,
      conAntiparasitarioInterno: pacientes.filter((item) => item.antiparasitarioInterno).length,
      conAntiparasitarioExterno: pacientes.filter((item) => item.antiparasitarioExterno).length,
      sinNombre: pacientes.filter((item) => !item.nombre.trim()).length,
      tutores: store.tutores.length,
      atenciones: store.consultas.length,
      atencionesHoy: store.consultas.filter((item) => item.fecha === hoy).length,
      atencionesMes: store.consultas.filter((item) => item.fecha.startsWith(mes)).length,
      atencionesAnio: store.consultas.filter((item) => item.fecha.startsWith(anio)).length,
      motivos: [
        ...MOTIVOS.map((motivo) => ({
          etiqueta: motivo,
          cantidad: store.consultas.filter((item) => item.motivo === motivo).length,
        })),
        ...[...new Set(store.consultas.map((item) => item.motivo))]
          .filter((motivo) => !MOTIVOS.includes(motivo as (typeof MOTIVOS)[number]))
          .map((motivo) => ({
            etiqueta: motivo,
            cantidad: store.consultas.filter((item) => item.motivo === motivo).length,
          })),
      ],
    };
  });
}

export function listPacientes(filters: { q?: string; especie?: string; antirrabica?: string; completo?: boolean }) {
  return withStore(false, (store) => {
    const query = filters.q?.trim() ?? "";
    const especie = filters.especie === "canino" || filters.especie === "felino" ? filters.especie : null;
    const rabies =
      filters.antirrabica === "si" ||
      filters.antirrabica === "no" ||
      filters.antirrabica === "vencida" ||
      filters.antirrabica === "citar"
        ? filters.antirrabica
        : null;
    const items = store.pacientes
      .map((paciente) => {
        const tutor = tutorOf(store, paciente.tutorId);
        const ultima = latestConsulta(store, paciente.id);
        return {
          paciente,
          tutor,
          item: {
            id: paciente.id,
            numeroHc: paciente.numeroHc,
            especie: paciente.especie,
            nombre: paciente.nombre,
            sexo: paciente.sexo,
            edadCantidad: paciente.edadCantidad,
            edadUnidad: paciente.edadUnidad,
            antirrabica: paciente.antirrabica,
            antirrabicaFecha: paciente.antirrabicaFecha,
            tutorNombre: tutor.nombre,
            contacto: tutor.contacto,
            domicilio: tutor.domicilio,
            ultimaFecha: ultima?.fecha ?? null,
            ultimoMotivo: ultima?.motivo ?? null,
            ultimoAyuno: ultima ? ultima.ayuno : null,
          } satisfies PacienteListItem,
        };
      })
      .filter(({ paciente, tutor }) => {
        if (especie && paciente.especie !== especie) return false;
        const rabia = estadoRabia(paciente.antirrabica, paciente.antirrabicaFecha);
        if (rabies === "si" && rabia !== "al-dia") return false;
        if (rabies === "no" && paciente.antirrabica) return false;
        if (rabies === "vencida" && rabia !== "vencida") return false;
        if (rabies === "citar" && rabia === "al-dia") return false;
        if (query && !matchesPaciente(paciente, tutor, query)) return false;
        return true;
      })
      .sort((a, b) => b.paciente.numeroHc - a.paciente.numeroHc)
      .map(({ item }) => item);

    if (filters.completo) return { items, truncated: false };
    return { items: items.slice(0, 80), truncated: items.length > 80 };
  });
}

export function searchTutores(query: string) {
  return withStore(false, (store) => {
    const folded = fold(query);
    return store.tutores
      .filter(
        (tutor) =>
          includesFolded(tutor.nombre, folded) ||
          includesFolded(tutor.contacto, folded) ||
          includesFolded(tutor.domicilio, folded) ||
          includesFolded(tutor.documento, folded),
      )
      .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"))
      .slice(0, 8);
  });
}

export function getFicha(id: string) {
  return withStore(false, (store) => {
    const paciente = store.pacientes.find((item) => item.id === id);
    if (!paciente) return null;
    const tutor = tutorOf(store, paciente.tutorId);
    const consultas = store.consultas
      .filter((item) => item.pacienteId === id)
      .sort((a, b) => b.fecha.localeCompare(a.fecha) || b.createdAt.localeCompare(a.createdAt))
      .map(({ pacienteId: _pacienteId, createdAt: _createdAt, ...consulta }) => ({
        ...consulta,
        corregidaEn: consulta.corregidaEn ?? null,
        correccion: consulta.correccion ?? null,
      }));
    const otras: OtraFicha[] = store.pacientes
      .filter((item) => item.tutorId === paciente.tutorId && item.id !== id)
      .sort((a, b) => b.numeroHc - a.numeroHc)
      .map((item) => ({
        id: item.id,
        numeroHc: item.numeroHc,
        nombre: item.nombre,
        especie: item.especie,
      }));
    return { paciente: toPaciente(paciente, tutor), consultas, otras };
  });
}

export function insertHistoria(input: HistoriaInput) {
  return withStore(true, (store) => {
    const now = new Date().toISOString();
    let tutorId = input.tutorId;
    if (tutorId) {
      if (!store.tutores.some((item) => item.id === tutorId)) throw new Error("NO_TUTOR");
    } else if (input.tutor) {
      tutorId = crypto.randomUUID();
      store.tutores.push({ id: tutorId, ...input.tutor });
    } else {
      throw new Error("NO_TUTOR");
    }

    const numeroHc = Math.max(0, ...store.pacientes.map((item) => item.numeroHc)) + 1;
    const pacienteId = crypto.randomUUID();
    store.pacientes.push({
      id: pacienteId,
      numeroHc,
      tutorId,
      createdAt: now,
      updatedAt: now,
      ...input.paciente,
    });
    store.consultas.push({
      id: crypto.randomUUID(),
      pacienteId,
      createdAt: now,
      corregidaEn: null,
      correccion: null,
      ...input.consulta,
    });
    return pacienteId;
  });
}

export function insertConsulta(pacienteId: string, consulta: ConsultaInput) {
  return withStore(true, (store) => {
    if (!store.pacientes.some((item) => item.id === pacienteId)) throw new Error("NO_TUTOR");
    store.consultas.push({
      id: crypto.randomUUID(),
      pacienteId,
      createdAt: new Date().toISOString(),
      corregidaEn: null,
      correccion: null,
      ...consulta,
    });
  });
}

export function getConsulta(pacienteId: string, consultaId: string) {
  return withStore(false, (store) => {
    const consulta = store.consultas.find((item) => item.id === consultaId && item.pacienteId === pacienteId);
    if (!consulta) return null;
    const { pacienteId: _pacienteId, createdAt: _createdAt, ...rest } = consulta;
    return { ...rest, corregidaEn: rest.corregidaEn ?? null, correccion: rest.correccion ?? null };
  });
}

export function updateConsulta(
  pacienteId: string,
  consultaId: string,
  consulta: ConsultaInput,
  correccion: string,
) {
  return withStore(true, (store) => {
    const current = store.consultas.find((item) => item.id === consultaId && item.pacienteId === pacienteId);
    if (!current) throw new Error("NO_TUTOR");
    Object.assign(current, consulta, {
      corregidaEn: new Date().toISOString(),
      correccion,
    });
  });
}

export function listCitas() {
  return withStore(false, (store): CitaAntirrabica[] =>
    store.pacientes
      .map((paciente) => {
        const tutor = tutorOf(store, paciente.tutorId);
        const estado = estadoRabia(paciente.antirrabica, paciente.antirrabicaFecha);
        return {
          id: paciente.id,
          numeroHc: paciente.numeroHc,
          especie: paciente.especie,
          nombre: paciente.nombre,
          tutorNombre: tutor.nombre,
          contacto: tutor.contacto,
          domicilio: tutor.domicilio,
          antirrabica: paciente.antirrabica,
          antirrabicaFecha: paciente.antirrabicaFecha,
          estado,
        };
      })
      .filter((item) => item.estado !== "al-dia")
      .sort((a, b) => a.numeroHc - b.numeroHc),
  );
}

export function listAtencionesMes() {
  return withStore(false, (store) => {
    const mes = todayAR().slice(0, 7);
    const hoy = todayAR();
    return store.consultas
      .filter((item) => item.fecha.startsWith(mes) && item.fecha <= hoy)
      .sort((a, b) => a.fecha.localeCompare(b.fecha))
      .map((item) => {
        const paciente = store.pacientes.find((row) => row.id === item.pacienteId);
        const tutor = paciente ? tutorOf(store, paciente.tutorId) : null;
        return {
          fecha: item.fecha,
          numeroHc: paciente?.numeroHc ?? 0,
          nombre: paciente?.nombre ?? "",
          tutorNombre: tutor?.nombre ?? "",
          motivo: item.motivo,
          profesional: item.profesional,
          diagnostico: item.diagnostico,
          tratamiento: item.tratamiento,
        };
      });
  });
}

export function updateFicha(pacienteId: string, tutor: TutorNuevo, paciente: PacienteInput) {
  return withStore(true, (store) => {
    const current = store.pacientes.find((item) => item.id === pacienteId);
    if (!current) throw new Error("NO_TUTOR");
    const storedTutor = store.tutores.find((item) => item.id === current.tutorId);
    if (!storedTutor) throw new Error("NO_TUTOR");
    storedTutor.nombre = tutor.nombre;
    storedTutor.documento = tutor.documento;
    storedTutor.contacto = tutor.contacto;
    storedTutor.domicilio = tutor.domicilio;
    Object.assign(current, paciente, { updatedAt: new Date().toISOString() });
  });
}

export function resetSample() {
  return withStore(true, (store) => {
    const fresh = seed();
    store.tutores = fresh.tutores;
    store.pacientes = fresh.pacientes;
    store.consultas = fresh.consultas;
  });
}
