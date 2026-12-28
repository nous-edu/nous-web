import assert from "node:assert/strict";
import { test } from "vitest";
import { searchCareers } from "../src/features/search/api";

test("busca carreras con coincidencias parciales", async () => {
  const response = await searchCareers("ingenieria");

  assert.equal(response.items.length, 2);
  assert.ok(
    response.items.every((career) => career.knowledgeArea === "Ingeniería"),
  );
});

test("devuelve una respuesta vacía para consultas vacías", async () => {
  const response = await searchCareers("   ");

  assert.deepEqual(response.items, []);
  assert.equal(response.totalItems, 0);
});
