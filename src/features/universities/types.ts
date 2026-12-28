import type {
  ProgramLevel,
  ProgramModality,
  UniversityType,
} from "@/features/search";

export interface UniversityProgramItem {
  id: string;
  title: string;
  level: ProgramLevel;
  modality: ProgramModality;
  costPerSemester: number;
}

export interface UniversityDetail {
  id: string;
  name: string;
  nit: string;
  type: UniversityType;
  city: string;
  website: string;
  logoUrl: string | null;
  coverImageUrl: string | null;
  description: string;
  highQualityAccreditation: boolean;
  programs: UniversityProgramItem[];
}
