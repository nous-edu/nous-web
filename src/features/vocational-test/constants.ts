import type { RiasecArea } from "./types";

export const RIASEC_ORDER: readonly RiasecArea[] = [
  "R",
  "I",
  "A",
  "S",
  "E",
  "C",
];

export const RIASEC_META: Record<
  RiasecArea,
  { label: string; description: string }
> = {
  R: {
    label: "Realista",
    description:
      "Actividades prácticas, técnicas y trabajo directo con herramientas o sistemas.",
  },
  I: {
    label: "Investigador",
    description:
      "Análisis lógico, resolución de problemas complejos, ciencia y tecnología.",
  },
  A: {
    label: "Artístico",
    description:
      "Creatividad, expresión visual o escrita, diseño e innovación de ideas.",
  },
  S: {
    label: "Social",
    description:
      "Acompañamiento a personas, educación, salud, comunicación y trabajo comunitario.",
  },
  E: {
    label: "Emprendedor",
    description:
      "Liderazgo, negociación, estrategia comercial y gestión de proyectos.",
  },
  C: {
    label: "Convencional",
    description:
      "Organización de datos, procesos estructurados, finanzas y precisión operativa.",
  },
};

export const MAX_AREA_SCORE = 24;

export const LATEST_ATTEMPT_STORAGE_KEY = "nous:vocational-test:latest-attempt";
