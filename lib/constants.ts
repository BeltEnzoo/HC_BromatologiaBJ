export const MOTIVOS = [
  "Consulta clínica",
  "Vacunación antirrábica",
  "Castración",
  "Desparasitación",
  "Control",
  "Observación antirrábica",
  "Certificado sanitario",
  "Otro",
] as const;

export const MUCOSAS = ["Rosadas", "Pálidas", "Cianóticas", "Ictéricas", "Congestivas"] as const;

export const HIDRATACION = ["Normal", "Leve", "Moderada", "Severa"] as const;

export const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
