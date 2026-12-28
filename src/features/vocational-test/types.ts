export type RiasecArea = "R" | "I" | "A" | "S" | "E" | "C";

export interface TestOption {
  id: number;
  text: string;
  value: number;
}

export interface TestQuestion {
  id: number;
  code: string;
  text: string;
  options: TestOption[];
}

export interface TestAnswer {
  questionId: number;
  optionId: number;
}

export interface SubmitTestAttemptPayload {
  answers: TestAnswer[];
}

export type RiasecScores = Record<RiasecArea, number>;

export interface RecommendedCareer {
  careerId: string;
  name: string;
  slug: string;
  riasecCodes: string;
  affinity: number;
}

export interface TestAttemptResponse {
  id: string;
  createdAt: string;
  scores: RiasecScores;
  topAreas: RiasecArea[];
  recommendedCareers: RecommendedCareer[];
}
