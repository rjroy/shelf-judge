/**
 * Version identity for the row-level judgment produced by the Jev gateway.
 * These identifiers describe the current provider request and interpretation;
 * they are not collection activation or rollout settings. Similarity inference
 * is local-only (Ollama D3); the contract identity isolates cached rows from
 * earlier hosted-judgment eras.
 */
export const JEV_JUDGMENT_CONTRACT = Object.freeze({
  modelId: "d3:latest",
  rubricVersion: "2",
  questionVersion: "2",
  requestSchemaVersion: "ollama-systemone-game-pair-v1",
  scoreMappingVersion: "score-distribution-expected-level-0-through-3-normalized-v1",
  semanticPolicyId: "game-description-and-owner-note-similarity-v1",
} as const);

// Numeric compatibility exports retained for callers persisting the existing result shape.
export const JEV_RUBRIC_VERSION = Number(JEV_JUDGMENT_CONTRACT.rubricVersion) as 2;
export const JEV_QUESTION_VERSION = Number(JEV_JUDGMENT_CONTRACT.questionVersion) as 2;
