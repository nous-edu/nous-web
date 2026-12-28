import assert from "node:assert/strict";
import { beforeEach, describe, it } from "vitest";
import {
  getMyTestAttempts,
  getTestQuestions,
  submitTestAttempt,
} from "@/features/vocational-test/api";
import {
  buildMockTestAttempt,
  resetMockTestAttempts,
  TEST_QUESTION_MOCKS,
} from "@/features/vocational-test/mocks/testMocks";

describe("vocational test API & mocks", () => {
  beforeEach(() => {
    resetMockTestAttempts();
  });

  it("genera 36 preguntas intercaladas con 5 opciones de valor 0 a 4", async () => {
    const questions = await getTestQuestions({ useMocks: true });

    assert.equal(questions.length, 36);
    assert.equal(questions[0].code, "R1");
    assert.equal(questions[1].code, "I1");
    assert.equal(questions[2].code, "A1");
    assert.equal(questions[3].code, "S1");
    assert.equal(questions[4].code, "E1");
    assert.equal(questions[5].code, "C1");
    assert.equal(questions[6].code, "R2");
    assert.deepEqual(
      questions[0].options.map((option) => option.value),
      [0, 1, 2, 3, 4],
    );
  });

  it("calcula puntajes RIASEC, áreas principales y carreras recomendadas", () => {
    const answers = TEST_QUESTION_MOCKS.map((question) => {
      const targetValue = question.code.startsWith("I")
        ? 4
        : question.code.startsWith("R")
          ? 3
          : 1;
      const option = question.options.find(
        (item) => item.value === targetValue,
      )!;
      return { questionId: question.id, optionId: option.id };
    });

    const attempt = buildMockTestAttempt(answers);

    assert.equal(attempt.scores.I, 24);
    assert.equal(attempt.scores.R, 18);
    assert.deepEqual(attempt.topAreas, ["I", "R"]);
    assert.equal(attempt.recommendedCareers[0].slug, "ingenieria-de-sistemas");
    assert.ok(attempt.recommendedCareers[0].affinity > 0.8);
  });

  it("usa el servicio recommender para GET /api/test/questions y POST /api/test/attempts", async () => {
    const calledUrls: string[] = [];
    const mockFetch: typeof fetch = async (input, init) => {
      calledUrls.push(`${init?.method ?? "GET"} ${String(input)}`);
      if (String(input).includes("/questions")) {
        return new Response(JSON.stringify([TEST_QUESTION_MOCKS[0]]), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (String(input).includes("/attempts/me")) {
        return new Response(JSON.stringify([]), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      return new Response(
        JSON.stringify({
          id: "f0000000-0000-4000-8000-000000000700",
          createdAt: "2026-12-14T16:00:00Z",
          scores: { R: 14, I: 22, A: 6, S: 9, E: 7, C: 8 },
          topAreas: ["I", "R"],
          recommendedCareers: [
            {
              careerId: "a1b2c3d4-0000-4000-8000-000000000010",
              name: "Ingeniería de Sistemas",
              slug: "ingenieria-de-sistemas",
              riasecCodes: "IR",
              affinity: 0.81,
            },
          ],
        }),
        { status: 201, headers: { "Content-Type": "application/json" } },
      );
    };

    const questions = await getTestQuestions({
      useMocks: false,
      fetchImpl: mockFetch,
    });
    const attempt = await submitTestAttempt(
      { answers: [{ questionId: 1, optionId: 13 }] },
      { useMocks: false, fetchImpl: mockFetch },
    );
    const history = await getMyTestAttempts({
      useMocks: false,
      fetchImpl: mockFetch,
    });

    assert.equal(questions.length, 1);
    assert.deepEqual(attempt.topAreas, ["I", "R"]);
    assert.deepEqual(history, []);
    assert.match(calledUrls[0], /recommender\/api\/test\/questions$/);
    assert.match(calledUrls[1], /POST .*recommender\/api\/test\/attempts$/);
    assert.match(calledUrls[2], /recommender\/api\/test\/attempts\/me$/);
  });
});
