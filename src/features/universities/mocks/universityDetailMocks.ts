import type { UniversityDetail } from "../types";

/**
 * Datos simulados basados en api/contratos/university-detail.json
 * mientras se integran nous-api-core#10 y nous-web#10/#11.
 */
export const UNIVERSITY_DETAIL_MOCKS: UniversityDetail[] = [
  {
    id: "c0000000-0000-4000-8000-000000000001",
    name: "Universidad de Ejemplo",
    nit: "890000000-1",
    type: "Privada",
    city: "Medellín",
    website: "https://ejemplo.edu.co",
    logoUrl: "https://stnous.blob.core.windows.net/images-prod/u1.webp",
    coverImageUrl:
      "https://stnous.blob.core.windows.net/images-prod/u1-portada.webp",
    description: "Universidad privada con 50 años de trayectoria.",
    highQualityAccreditation: true,
    programs: [
      {
        id: "d0000000-0000-4000-8000-000000000100",
        title: "Ingeniería de Sistemas",
        level: "Profesional",
        modality: "Presencial",
        costPerSemester: 7850000,
      },
      {
        id: "d0000000-0000-4000-8000-000000000105",
        title: "Ingeniería Industrial",
        level: "Profesional",
        modality: "Presencial",
        costPerSemester: 9400000,
      },
    ],
  },
  {
    id: "c0000000-0000-4000-8000-000000000002",
    name: "Universidad de Antioquia",
    nit: "890980040-8",
    type: "Publica",
    city: "Medellín",
    website: "https://udea.edu.co",
    logoUrl: null,
    coverImageUrl: null,
    description:
      "Institución pública de educación superior referente en investigación y formación profesional.",
    highQualityAccreditation: true,
    programs: [
      {
        id: "d0000000-0000-4000-8000-000000000101",
        title: "Ingeniería de Sistemas",
        level: "Profesional",
        modality: "Presencial",
        costPerSemester: 0,
      },
    ],
  },
  {
    id: "c0000000-0000-4000-8000-000000000003",
    name: "Universidad Central del Norte",
    nit: "860123456-2",
    type: "Privada",
    city: "Bogotá",
    website: "https://centralnorte.edu.co",
    logoUrl: null,
    coverImageUrl: null,
    description:
      "Universidad enfocada en tecnología, ciencias sociales e innovación aplicada en Bogotá.",
    highQualityAccreditation: true,
    programs: [
      {
        id: "d0000000-0000-4000-8000-000000000102",
        title: "Ingeniería de Sistemas y Computación",
        level: "Profesional",
        modality: "Presencial",
        costPerSemester: 16200000,
      },
    ],
  },
  {
    id: "c0000000-0000-4000-8000-000000000004",
    name: "Politécnico Abierto de Colombia",
    nit: "900555444-3",
    type: "Privada",
    city: "Medellín",
    website: "https://politecnicoabierto.edu.co",
    logoUrl: null,
    coverImageUrl: null,
    description:
      "Institución especializada en programas virtuales y flexibles orientados al empleo.",
    highQualityAccreditation: false,
    programs: [
      {
        id: "d0000000-0000-4000-8000-000000000103",
        title: "Tecnología en Desarrollo de Software",
        level: "Tecnologo",
        modality: "Virtual",
        costPerSemester: 2450000,
      },
    ],
  },
];
