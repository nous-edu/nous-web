import type {
  ProgramLevel,
  ProgramModality,
  UniversityType,
} from "@/features/search";

export interface CareerUniversitySummary {
  id: string;
  name: string;
  city: string;
  type: UniversityType;
  logoUrl: string | null;
}

export interface CareerDetail {
  id: string;
  name: string;
  slug: string;
  knowledgeArea: string;
  riasecCodes: string;
  description: string;
  graduateProfile: string;
  jobField: string;
  universities: CareerUniversitySummary[];
}

export interface ProgramCareerRef {
  id: string;
  name: string;
  slug: string;
}

export interface ProgramDetailUniversity {
  id: string;
  name: string;
  type: UniversityType;
  city: string;
  website: string;
  logoUrl: string | null;
  highQualityAccreditation: boolean;
}

export interface ProgramDetail {
  id: string;
  title: string;
  career: ProgramCareerRef;
  level: ProgramLevel;
  modality: ProgramModality;
  schedule: string;
  city: string;
  durationSemesters: number;
  costPerSemester: number;
  sniesCode: string;
  admissionRequirements: string;
  curriculumUrl: string | null;
  university: ProgramDetailUniversity;
}

export interface InfoRequestPayload {
  message: string;
  phone: string;
}

export type InfoRequestStatus = "New" | "Contacted";

export interface InfoRequestResponse {
  id: string;
  programId: string;
  programTitle: string;
  studentName: string;
  studentEmail: string;
  message: string;
  phone: string;
  status: InfoRequestStatus;
  createdAt: string;
}
