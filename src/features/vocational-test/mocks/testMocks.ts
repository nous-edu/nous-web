import { MAX_AREA_SCORE, RIASEC_ORDER } from "../constants";
import type {
  RecommendedCareer,
  RiasecArea,
  RiasecScores,
  TestAnswer,
  TestAttemptResponse,
  TestOption,
  TestQuestion,
} from "../types";

const BASE_OPTION_LABELS = [
  { text: "No me gusta nada", value: 0 },
  { text: "Me gusta poco", value: 1 },
  { text: "Me es indiferente", value: 2 },
  { text: "Me gusta", value: 3 },
  { text: "Me gusta mucho", value: 4 },
] as const;

const PROMPTS_BY_AREA: Record<RiasecArea, readonly string[]> = {
  R: [
    "Armar o reparar objetos, aparatos o muebles con tus propias manos",
    "Operar equipos técnicos, sensores o herramientas especializadas",
    "Trabajar en proyectos de construcción, electrónica o prototipos físicos",
    "Configurar redes, servidores o infraestructura tecnológica",
    "Realizar actividades al aire libre o en campo con resultados tangibles",
    "Optimizar el funcionamiento de máquinas o sistemas mecánicos",
  ],
  I: [
    "Investigar cómo funcionan los fenómenos científicos o tecnológicos",
    "Resolver problemas lógicos, matemáticos o de programación",
    "Analizar datos para encontrar patrones y explicar resultados",
    "Diseñar experimentos o probar hipótesis para validar una idea",
    "Aprender a fondo sobre biología, física, inteligencia artificial o ingeniería",
    "Leer artículos técnicos para tomar decisiones basadas en evidencia",
  ],
  A: [
    "Diseñar piezas gráficas, interfaces, ilustraciones o experiencias visuales",
    "Escribir historias, guiones, artículos o contenido original",
    "Crear música, fotografía, video o proyectos audiovisuales",
    "Proponer soluciones poco convencionales a retos cotidianos",
    "Expresar ideas a través del arte, la arquitectura o el diseño industrial",
    "Trabajar en espacios creativos con libertad para experimentar",
  ],
  S: [
    "Ayudar a otras personas a comprender un tema o desarrollar una habilidad",
    "Escuchar activamente y orientar a alguien que enfrenta una dificultad",
    "Participar en proyectos comunitarios, de bienestar o de salud",
    "Trabajar en equipo para lograr metas que beneficien a otras personas",
    "Facilitar talleres, charlas o actividades formativas",
    "Acompañar procesos de inclusión, educación o desarrollo humano",
  ],
  E: [
    "Liderar un equipo para sacar adelante un proyecto retador",
    "Convencer a otras personas de una idea o propuesta de valor",
    "Emprender un negocio o iniciativa propia desde cero",
    "Negociar acuerdos, presupuestos o alianzas estratégicas",
    "Tomar decisiones en situaciones dinámicas y asumir riesgos calculados",
    "Dirigir campañas de mercadeo, ventas o crecimiento organizacional",
  ],
  C: [
    "Organizar información, documentos o bases de datos con orden y claridad",
    "Llevar control detallado de presupuestos, costos o indicadores",
    "Seguir procedimientos claros para asegurar la calidad de un resultado",
    "Revisar reportes, contratos o cifras para detectar inconsistencias",
    "Planificar cronogramas, tareas y recursos paso a paso",
    "Trabajar con hojas de cálculo, normas o sistemas administrativos",
  ],
};

function buildOptions(questionId: number): TestOption[] {
  const baseId = questionId * 10;
  return BASE_OPTION_LABELS.map((option, index) => ({
    id: baseId + index + 1,
    text: option.text,
    value: option.value,
  }));
}

/**
 * 36 preguntas intercaladas (R1, I1, A1, S1, E1, C1, R2...) basadas en
 * api/contratos/recommender-test-questions.json.
 */
export const TEST_QUESTION_MOCKS: TestQuestion[] = (() => {
  const questions: TestQuestion[] = [];
  let questionId = 1;

  for (let round = 0; round < 6; round += 1) {
    for (const area of RIASEC_ORDER) {
      questions.push({
        id: questionId,
        code: `${area}${round + 1}`,
        text: PROMPTS_BY_AREA[area][round],
        options: buildOptions(questionId),
      });
      questionId += 1;
    }
  }

  return questions;
})();

const CAREER_PROFILES: ReadonlyArray<Omit<RecommendedCareer, "affinity">> = [
  {
    careerId: "a1b2c3d4-0000-4000-8000-000000000010",
    name: "Ingeniería de Sistemas",
    slug: "ingenieria-de-sistemas",
    riasecCodes: "IR",
  },
  {
    careerId: "a1b2c3d4-0000-4000-8000-000000000011",
    name: "Ingeniería Industrial",
    slug: "ingenieria-industrial",
    riasecCodes: "CE",
  },
  {
    careerId: "a1b2c3d4-0000-4000-8000-000000000012",
    name: "Psicología",
    slug: "psicologia",
    riasecCodes: "SA",
  },
  {
    careerId: "a1b2c3d4-0000-4000-8000-000000000013",
    name: "Administración de Empresas",
    slug: "administracion-de-empresas",
    riasecCodes: "EC",
  },
];

function extractAreaFromCode(code: string): RiasecArea {
  const letter = code.charAt(0).toUpperCase();
  if (RIASEC_ORDER.includes(letter as RiasecArea)) {
    return letter as RiasecArea;
  }
  return "R";
}

/**
 * Calcula puntajes RIASEC y afinidad simulada siguiendo api/contratos/recommender-test-attempt.json.
 */
export function buildMockTestAttempt(
  answers: TestAnswer[],
  questions: TestQuestion[] = TEST_QUESTION_MOCKS,
): TestAttemptResponse {
  const scores: RiasecScores = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
  const questionMap = new Map(
    questions.map((question) => [question.id, question]),
  );

  for (const answer of answers) {
    const question = questionMap.get(answer.questionId);
    if (!question) continue;
    const option = question.options.find((item) => item.id === answer.optionId);
    if (!option) continue;
    const area = extractAreaFromCode(question.code);
    scores[area] += option.value;
  }

  const rankedAreas = [...RIASEC_ORDER].sort((a, b) => scores[b] - scores[a]);
  const topAreas = rankedAreas.slice(0, 2);

  const recommendedCareers: RecommendedCareer[] = CAREER_PROFILES.map(
    (career) => {
      const codes = career.riasecCodes.split("") as RiasecArea[];
      const maxPossible = codes.length * MAX_AREA_SCORE;
      const combinedScore = codes.reduce(
        (sum, code) => sum + (scores[code] ?? 0),
        0,
      );
      const affinity = Number(
        Math.min(1, Math.max(0, combinedScore / maxPossible)).toFixed(2),
      );
      return { ...career, affinity };
    },
  ).sort((a, b) => b.affinity - a.affinity);

  return {
    id: "f0000000-0000-4000-8000-000000000700",
    createdAt: new Date().toISOString(),
    scores,
    topAreas,
    recommendedCareers,
  };
}

let mockAttemptsHistory: TestAttemptResponse[] = [];

export function resetMockTestAttempts(): void {
  mockAttemptsHistory = [];
}

export function saveMockTestAttempt(attempt: TestAttemptResponse): void {
  mockAttemptsHistory = [attempt, ...mockAttemptsHistory];
}

export function getMockTestAttempts(): TestAttemptResponse[] {
  return [...mockAttemptsHistory];
}
