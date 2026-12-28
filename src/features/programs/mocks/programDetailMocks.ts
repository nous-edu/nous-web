import type {
  CareerDetail,
  InfoRequestPayload,
  InfoRequestResponse,
  ProgramDetail,
} from "../types";

/**
 * Datos simulados basados en api/contratos/career-detail.json
 * mientras se implementan nous-api-core#9 y nous-api-core#10.
 */
export const CAREER_DETAIL_MOCKS: CareerDetail[] = [
  {
    id: "a1b2c3d4-0000-4000-8000-000000000010",
    name: "Ingeniería de Sistemas",
    slug: "ingenieria-de-sistemas",
    knowledgeArea: "Ingeniería",
    riasecCodes: "IR",
    description:
      "Diseña, construye y mantiene sistemas de software e infraestructura tecnológica.",
    graduateProfile:
      "Profesional capaz de analizar problemas y desarrollar soluciones de software.",
    jobField: "Desarrollo de software, ciberseguridad, datos, consultoría TI.",
    universities: [
      {
        id: "c0000000-0000-4000-8000-000000000001",
        name: "Universidad de Ejemplo",
        city: "Medellín",
        type: "Privada",
        logoUrl: "https://stnous.blob.core.windows.net/images-prod/u1.webp",
      },
      {
        id: "c0000000-0000-4000-8000-000000000002",
        name: "Universidad de Antioquia",
        city: "Medellín",
        type: "Publica",
        logoUrl: null,
      },
      {
        id: "c0000000-0000-4000-8000-000000000003",
        name: "Universidad Central del Norte",
        city: "Bogotá",
        type: "Privada",
        logoUrl: null,
      },
    ],
  },
  {
    id: "a1b2c3d4-0000-4000-8000-000000000011",
    name: "Ingeniería Industrial",
    slug: "ingenieria-industrial",
    knowledgeArea: "Ingeniería",
    riasecCodes: "CE",
    description:
      "Optimiza procesos productivos, logísticos y de calidad integrando personas, tecnología y recursos.",
    graduateProfile:
      "Profesional orientado a la mejora continua, análisis de operaciones y gestión de proyectos.",
    jobField:
      "Logística, manufactura, cadena de suministro, calidad y consultoría de procesos.",
    universities: [
      {
        id: "c0000000-0000-4000-8000-000000000001",
        name: "Universidad de Ejemplo",
        city: "Medellín",
        type: "Privada",
        logoUrl: "https://stnous.blob.core.windows.net/images-prod/u1.webp",
      },
      {
        id: "c0000000-0000-4000-8000-000000000006",
        name: "Universidad Industrial de Santander",
        city: "Bucaramanga",
        type: "Publica",
        logoUrl: null,
      },
    ],
  },
  {
    id: "a1b2c3d4-0000-4000-8000-000000000012",
    name: "Psicología",
    slug: "psicologia",
    knowledgeArea: "Ciencias Sociales",
    riasecCodes: "SA",
    description:
      "Estudia el comportamiento humano y los procesos mentales para promover el bienestar individual y colectivo.",
    graduateProfile:
      "Profesional ético capaz de evaluar, acompañar e intervenir contextos clínicos, educativos y organizacionales.",
    jobField:
      "Salud mental, talento humano, orientación educativa, investigación social.",
    universities: [
      {
        id: "c0000000-0000-4000-8000-000000000003",
        name: "Universidad Central del Norte",
        city: "Bogotá",
        type: "Privada",
        logoUrl: null,
      },
      {
        id: "c0000000-0000-4000-8000-000000000007",
        name: "Universidad del Caribe",
        city: "Barranquilla",
        type: "Privada",
        logoUrl: null,
      },
    ],
  },
  {
    id: "a1b2c3d4-0000-4000-8000-000000000013",
    name: "Administración de Empresas",
    slug: "administracion-de-empresas",
    knowledgeArea: "Administración",
    riasecCodes: "CE",
    description:
      "Forma líderes capaces de planear, dirigir y hacer crecer organizaciones sostenibles y competitivas.",
    graduateProfile:
      "Profesional con visión estratégica, financiera y comercial para la toma de decisiones.",
    jobField:
      "Gestión empresarial, finanzas, mercadeo, emprendimiento y operaciones.",
    universities: [
      {
        id: "c0000000-0000-4000-8000-000000000004",
        name: "Politécnico Abierto de Colombia",
        city: "Medellín",
        type: "Privada",
        logoUrl: null,
      },
      {
        id: "c0000000-0000-4000-8000-000000000005",
        name: "Institución Universitaria del Valle",
        city: "Cali",
        type: "Publica",
        logoUrl: null,
      },
    ],
  },
];

/**
 * Datos simulados basados en api/contratos/program-detail.json.
 */
export const PROGRAM_DETAIL_MOCKS: ProgramDetail[] = [
  {
    id: "d0000000-0000-4000-8000-000000000100",
    title: "Ingeniería de Sistemas",
    career: {
      id: "a1b2c3d4-0000-4000-8000-000000000010",
      name: "Ingeniería de Sistemas",
      slug: "ingenieria-de-sistemas",
    },
    level: "Profesional",
    modality: "Presencial",
    schedule: "Diurna",
    city: "Medellín",
    durationSemesters: 10,
    costPerSemester: 7850000,
    sniesCode: "1234",
    admissionRequirements: "Prueba Saber 11 y entrevista.",
    curriculumUrl: "https://ejemplo.edu.co/pensum-sistemas.pdf",
    university: {
      id: "c0000000-0000-4000-8000-000000000001",
      name: "Universidad de Ejemplo",
      type: "Privada",
      city: "Medellín",
      website: "https://ejemplo.edu.co",
      logoUrl: "https://stnous.blob.core.windows.net/images-prod/u1.webp",
      highQualityAccreditation: true,
    },
  },
  {
    id: "d0000000-0000-4000-8000-000000000101",
    title: "Ingeniería de Sistemas",
    career: {
      id: "a1b2c3d4-0000-4000-8000-000000000010",
      name: "Ingeniería de Sistemas",
      slug: "ingenieria-de-sistemas",
    },
    level: "Profesional",
    modality: "Presencial",
    schedule: "Diurna",
    city: "Medellín",
    durationSemesters: 10,
    costPerSemester: 0,
    sniesCode: "438",
    admissionRequirements: "Examen de admisión institucional y Saber 11.",
    curriculumUrl: null,
    university: {
      id: "c0000000-0000-4000-8000-000000000002",
      name: "Universidad de Antioquia",
      type: "Publica",
      city: "Medellín",
      website: "https://udea.edu.co",
      logoUrl: null,
      highQualityAccreditation: true,
    },
  },
  {
    id: "d0000000-0000-4000-8000-000000000102",
    title: "Ingeniería de Sistemas y Computación",
    career: {
      id: "a1b2c3d4-0000-4000-8000-000000000010",
      name: "Ingeniería de Sistemas",
      slug: "ingenieria-de-sistemas",
    },
    level: "Profesional",
    modality: "Presencial",
    schedule: "Diurna",
    city: "Bogotá",
    durationSemesters: 8,
    costPerSemester: 16200000,
    sniesCode: "1542",
    admissionRequirements:
      "Puntaje mínimo Saber 11, formulario de inscripción y entrevista.",
    curriculumUrl: null,
    university: {
      id: "c0000000-0000-4000-8000-000000000003",
      name: "Universidad Central del Norte",
      type: "Privada",
      city: "Bogotá",
      website: "https://centralnorte.edu.co",
      logoUrl: null,
      highQualityAccreditation: true,
    },
  },
  {
    id: "d0000000-0000-4000-8000-000000000103",
    title: "Tecnología en Desarrollo de Software",
    career: {
      id: "a1b2c3d4-0000-4000-8000-000000000010",
      name: "Ingeniería de Sistemas",
      slug: "ingenieria-de-sistemas",
    },
    level: "Tecnologo",
    modality: "Virtual",
    schedule: "Nocturna",
    city: "Bogotá",
    durationSemesters: 6,
    costPerSemester: 2450000,
    sniesCode: "102918",
    admissionRequirements: "Diploma de bachiller y resultado Saber 11.",
    curriculumUrl: null,
    university: {
      id: "c0000000-0000-4000-8000-000000000004",
      name: "Politécnico Abierto de Colombia",
      type: "Privada",
      city: "Medellín",
      website: "https://politecnicoabierto.edu.co",
      logoUrl: null,
      highQualityAccreditation: false,
    },
  },
  {
    id: "d0000000-0000-4000-8000-000000000105",
    title: "Ingeniería Industrial",
    career: {
      id: "a1b2c3d4-0000-4000-8000-000000000011",
      name: "Ingeniería Industrial",
      slug: "ingenieria-industrial",
    },
    level: "Profesional",
    modality: "Presencial",
    schedule: "Diurna",
    city: "Medellín",
    durationSemesters: 9,
    costPerSemester: 9400000,
    sniesCode: "1240",
    admissionRequirements: "Prueba Saber 11 y entrevista con coordinación.",
    curriculumUrl: "https://ejemplo.edu.co/pensum-industrial.pdf",
    university: {
      id: "c0000000-0000-4000-8000-000000000001",
      name: "Universidad de Ejemplo",
      type: "Privada",
      city: "Medellín",
      website: "https://ejemplo.edu.co",
      logoUrl: "https://stnous.blob.core.windows.net/images-prod/u1.webp",
      highQualityAccreditation: true,
    },
  },
];

const mockFavorites = new Set<string>();

export function resetMockFavorites(): void {
  mockFavorites.clear();
}

export function getMockFavoriteIds(): string[] {
  return Array.from(mockFavorites);
}

export function addMockFavorite(programId: string): string[] {
  mockFavorites.add(programId);
  return getMockFavoriteIds();
}

export function removeMockFavorite(programId: string): string[] {
  mockFavorites.delete(programId);
  return getMockFavoriteIds();
}

export function buildMockInfoRequest(
  programId: string,
  payload: InfoRequestPayload,
): InfoRequestResponse {
  const program = PROGRAM_DETAIL_MOCKS.find((item) => item.id === programId);

  return {
    id: "e0000000-0000-4000-8000-000000000500",
    programId,
    programTitle: program?.title ?? "Programa universitario",
    studentName: "Estudiante Nous",
    studentEmail: "estudiante@nous.edu.co",
    message: payload.message.trim(),
    phone: payload.phone.trim(),
    status: "New",
    createdAt: new Date().toISOString(),
  };
}
