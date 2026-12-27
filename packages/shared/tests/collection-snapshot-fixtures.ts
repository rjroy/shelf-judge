import type { GameWithPurchaseUtilization, NichePosition, PurchaseUtilizationResult } from "../src";

/** Test-owned allow-list; don't use the production snapshot projection to build expected rows. */
export function tableVariant(entry: GameWithPurchaseUtilization) {
  const { score, displayScore, purchaseUtilization } = entry;
  return {
    score:
      score === null
        ? null
        : {
            score: score.score,
            ratedAxisCount: score.ratedAxisCount,
            breakdown: score.breakdown.map(({ axisId, effectiveRating }) => ({
              axisId,
              effectiveRating,
            })),
            vetoed: score.vetoed,
            redundancyAdjustment: score.redundancyAdjustment && {
              penalty: score.redundancyAdjustment.penalty,
            },
            predictionMeta: score.predictionMeta && {
              confidence: score.predictionMeta.confidence,
              predictedAxisCount: score.predictionMeta.predictedAxisCount,
            },
          },
    displayScore,
    purchaseUtilization: tableUtilization(purchaseUtilization),
  };
}

function tableUtilization({ components, sort }: PurchaseUtilizationResult) {
  const { estimatedAdditionalPlays, valueRemainingHundredths } = sort;
  return {
    components: {
      valueRemaining: { display: components.valueRemaining.display },
      estimatedAdditionalPlays: { display: components.estimatedAdditionalPlays.display },
    },
    sort: {
      valueRemainingHundredths,
      estimatedAdditionalPlays:
        estimatedAdditionalPlays.category === "finite"
          ? {
              category: estimatedAdditionalPlays.category,
              wholePlays: estimatedAdditionalPlays.wholePlays,
            }
          : { category: estimatedAdditionalPlays.category, wholePlays: null },
    },
  };
}

export function tableNichePosition(position: NichePosition) {
  return {
    niches: position.niches.map(({ type, name, rank, isChampion }) => ({
      type,
      name,
      rank,
      isChampion,
    })),
  };
}
