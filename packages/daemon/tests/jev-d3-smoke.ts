import assert from "node:assert/strict";
import {
  createJevGateway,
  JEV_API_URL,
  JEV_MODEL_ID,
  JEV_QUESTION_VERSION,
  JEV_RUBRIC_VERSION,
} from "../src/services/jev/jev-gateway.js";

// Explicit operator smoke, not part of the offline test suite. Uses synthetic data only.
// Exercises the real gateway transport against the local Ollama SystemOne endpoint.
const started = Date.now();
console.info(
  JSON.stringify({
    stage: "attempt",
    provider: "ollama",
    modelId: JEV_MODEL_ID,
    endpoint: JEV_API_URL,
  }),
);

const gateway = createJevGateway({});
const timeout = AbortSignal.timeout(300_000);

const cosmicHorror = {
  name: "Synthetic Cosmic Horror",
  bggDescription:
    "A cosmic horror board game where investigators explore a cursed town and unravel ancient myths.",
};
const eldritchTravel = {
  name: "Synthetic Eldritch Travel",
  bggDescription:
    "A cosmic horror board game where investigators travel the world to stop an elder sign apocalypse.",
};
const farmingGame = {
  name: "Synthetic Farmstead",
  bggDescription:
    "A worker placement game about farming, feeding a family, and building a homestead through the seasons.",
};

const similarResult = await gateway.evaluatePair(
  {
    mode: "description-only",
    gameA: cosmicHorror,
    gameB: eldritchTravel,
  },
  timeout,
);
const unrelatedResult = await gateway.evaluatePair(
  {
    mode: "description-only",
    gameA: cosmicHorror,
    gameB: farmingGame,
  },
  timeout,
);

assert(similarResult.description !== null, "Local D3 must return a description judgment");
assert(unrelatedResult.description !== null, "Local D3 must return a description judgment");
for (const result of [similarResult, unrelatedResult]) {
  assert(result.description !== null);
  assert(
    result.description.modelId === JEV_MODEL_ID,
    `Judgment model must match the local contract model: ${result.description.modelId}`,
  );
  assert(result.description.rubricVersion === JEV_RUBRIC_VERSION);
  assert(result.description.questionVersion === JEV_QUESTION_VERSION);
  assert(result.description.score >= 0 && result.description.score <= 1, "score within [0, 1]");
  assert(
    result.description.confidence === null ||
      (result.description.confidence >= 0 && result.description.confidence <= 1),
    "confidence within [0, 1]",
  );
  assert(
    result.usage.inputTokens >= 0 && result.usage.outputTokens >= 0,
    "usage accounting is non-negative",
  );
}
assert(
  similarResult.description.score > unrelatedResult.description.score,
  `Local D3 must rank the similar pair above the unrelated pair: ${similarResult.description.score} vs ${unrelatedResult.description.score}`,
);

console.info(
  JSON.stringify({
    stage: "validated",
    occurredAt: new Date().toISOString(),
    provider: "ollama",
    modelId: JEV_MODEL_ID,
    endpoint: JEV_API_URL,
    fixture: "synthetic",
    elapsedMs: Date.now() - started,
    similarScore: similarResult.description.score,
    unrelatedScore: unrelatedResult.description.score,
    similarUsage: similarResult.usage,
    unrelatedUsage: unrelatedResult.usage,
  }),
);
