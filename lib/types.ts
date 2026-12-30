export type Especie = "canino" | "felino";
export type Sexo = "macho" | "hembra";
export type EstadoReproductivo = "entero" | "castrado" | "desconocido";
export type EdadUnidad = "meses" | "anos";

export type Tutor = {
  id: string;
  nombre: string;
  documento: string | null;
  contacto: string;
  domicilio: string;
};

export type Paciente = {
  id: string;
  numeroHc: number;
  especie: Especie;
  nombre: string;
  sexo: Sexo;
  estadoReproductivo: EstadoReproductivo;
  raza: string | null;
  pelaje: string | null;
  edadCantidad: number | null;
  edadUnidad: EdadUnidad | null;
  pesoKg: number | null;
  antirrabica: boolean;
  antirrabicaFecha: string | null;
  antiparasitarioInterno: string | null;
  antiparasitarioInternoFecha: string | null;
  antiparasitarioExterno: string | null;
  antiparasitarioExternoFecha: string | null;
  observaciones: string | null;
  createdAt: string;
  tutor: Tutor;
};

export type OtraFicha = {
  id: string;
  numeroHc: number;
  nombre: string;
  especie: Especie;
};

export type Consulta = {
  id: string;
  fecha: string;
  motivo: string;
  ayuno: boolean;
  anamnesis: string | null;
  pesoKg: number | null;
  temperatura: number | null;
  frecuenciaCardiaca: number | null;
  frecuenciaRespiratoria: number | null;
  mucosas: string | null;
  hidratacion: string | null;
  diagnostico: string | null;
  tratamiento: string | null;
  observaciones: string | null;
  profesional: string | null;
  corregidaEn: string | null;
  correccion: string | null;
};

export type PacienteListItem = {
  id: string;
  numeroHc: number;
  especie: Especie;
  nombre: string;
  sexo: Sexo;
  edadCantidad: number | null;
  edadUnidad: EdadUnidad | null;
  antirrabica: boolean;
  antirrabicaFecha: string | null;
  tutorNombre: string;
  contacto: string;
  domicilio: string;
  ultimaFecha: string | null;
  ultimoMotivo: string | null;
  ultimoAyuno: boolean | null;
};

export type Stats = {
  total: number;
  sinAntirrabica: number;
  vencidas: number;
  hoy: number;
};

export type EstadoRabia = "al-dia" | "vencida" | "sin-fecha" | "sin";

export type CitaAntirrabica = {
  id: string;
  numeroHc: number;
  especie: Especie;
  nombre: string;
  tutorNombre: string;
  contacto: string;
  domicilio: string;
  antirrabica: boolean;
  antirrabicaFecha: string | null;
  estado: EstadoRabia;
};

export type Conteo = {
  etiqueta: string;
  cantidad: number;
};

export type Informe = {
  pacientes: number;
  caninos: number;
  felinos: number;
  machos: number;
  hembras: number;
  castrados: number;
  enteros: number;
  reproDesconocido: number;
  conAntirrabica: number;
  sinAntirrabica: number;
  antirrabicaVencida: number;
  antirrabicaSinFecha: number;
  conAntiparasitarioInterno: number;
  conAntiparasitarioExterno: number;
  sinNombre: number;
  tutores: number;
  atenciones: number;
  atencionesHoy: number;
  atencionesMes: number;
  atencionesAnio: number;
  motivos: Conteo[];
};

export type ActionState = { error: string } | null;

export type TutorNuevo = {
  nombre: string;
  documento: string | null;
  contacto: string;
  domicilio: string;
};

export type PacienteInput = {
  especie: Especie;
  nombre: string;
  sexo: Sexo;
  estadoReproductivo: EstadoReproductivo;
  raza: string | null;
  pelaje: string | null;
  edadCantidad: number | null;
  edadUnidad: EdadUnidad | null;
  pesoKg: number | null;
  antirrabica: boolean;
  antirrabicaFecha: string | null;
  antiparasitarioInterno: string | null;
  antiparasitarioInternoFecha: string | null;
  antiparasitarioExterno: string | null;
  antiparasitarioExternoFecha: string | null;
  observaciones: string | null;
};

export type ConsultaInput = {
  fecha: string;
  motivo: string;
  ayuno: boolean;
  anamnesis: string | null;
  pesoKg: number | null;
  temperatura: number | null;
  frecuenciaCardiaca: number | null;
  frecuenciaRespiratoria: number | null;
  mucosas: string | null;
  hidratacion: string | null;
  diagnostico: string | null;
  tratamiento: string | null;
  observaciones: string | null;
  profesional: string | null;
};

export type HistoriaInput = {
  tutorId: string | null;
  tutor: TutorNuevo | null;
  paciente: PacienteInput;
  consulta: ConsultaInput;
};
