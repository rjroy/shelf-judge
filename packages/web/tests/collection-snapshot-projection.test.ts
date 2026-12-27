import { describe, expect, test } from "bun:test";
import { CollectionSnapshotSchema } from "@shelf-judge/shared";
import { projectCollectionSnapshot } from "@/lib/collection-snapshot-projection";

const row = {
  game: {
    id: "g1",
    name: "Game",
    bggId: 1,
    yearPublished: 2020,
    imageUrl: null,
    numPlays: 3,
    createdAt: "2026-01-01",
    updatedAt: "2026-01-02",
    ratings: { axis: 8 },
    bggData: null,
    boxDimensions: null,
    minPlayers: 2,
    maxPlayers: 4,
    bestPlayers: 3,
    playingTime: 60,
    ownership: "owned",
  },
  ownerNotePresent: true,
  ordinary: {
    score: null,
    displayScore: "ordinary",
    purchaseUtilization: {
      components: {
        valueRemaining: { display: "Unavailable" },
        estimatedAdditionalPlays: { display: "Unavailable" },
      },
      sort: {
        valueRemainingHundredths: null,
        estimatedAdditionalPlays: { category: "unavailable", wholePlays: null },
      },
    },
  },
  predicted: {
    availability: "available",
    score: {
      score: 7.5,
      ratedAxisCount: 0,
      breakdown: [{ axisId: "axis", effectiveRating: 7.5 }],
      vetoed: false,
      predictionMeta: { confidence: "strong", predictedAxisCount: 1 },
      redundancyAdjustment: { penalty: 0.5 },
    },
    displayScore: "predicted",
    purchaseUtilization: {
      components: {
        valueRemaining: { display: "$15.00" },
        estimatedAdditionalPlays: { display: "3" },
      },
      sort: {
        valueRemainingHundredths: "1500",
        estimatedAdditionalPlays: { category: "finite", wholePlays: "3" },
      },
    },
  },
  redundancySimilarityInfo: { status: "factual", generationId: null },
  hasTournamentData: true,
  tournament: {
    eloRating: 1500,
    comparisonCount: 2,
    normalizedScore: 8,
    displayLabel: "8.0",
    wins: 1,
    losses: 1,
  },
};

const nichePosition = {
  niches: [{ type: "mechanic" as const, name: "Dice Rolling", rank: 1, isChampion: true }],
};

const snapshotPayload = {
  representationVersion: 2,
  collectionId: "collection",
  serverId: "server",
  status: "complete",
  unavailableFeatures: [],
  axes: [{ id: "axis", name: "Axis", source: "personal", enabled: true, weight: 1 }],
  ignoredTags: ["mechanic:deck-building"],
  redundancyMode: "integrated",
  games: [row],
  nichePositions: {
    availability: "available",
    positions: [{ gameId: "g1", position: nichePosition }],
  },
  capacity: { availability: "available", result: null },
  counts: { total: 1, rated: 0, predicted: 1, unavailablePredictions: 0 },
  averageScore: null,
};

function fixture(overrides: Record<string, unknown> = {}) {
  return CollectionSnapshotSchema.parse({ ...snapshotPayload, ...overrides });
}

describe("collection snapshot projection", () => {
  test("preserves variant display/utilization, niche positions, tournament stats and table counts", () => {
    const props = projectCollectionSnapshot(fixture());
    expect(props.games[0]?.displayScore).toBe("ordinary");
    expect(props.predictedGames?.[0]?.displayScore).toBe("predicted");
    expect<unknown>(props.games[0]?.purchaseUtilization).toStrictEqual(
      row.ordinary.purchaseUtilization,
    );
    expect<unknown>(props.predictedGames?.[0]?.purchaseUtilization).toStrictEqual(
      row.predicted.purchaseUtilization,
    );
    expect<unknown>(props.predictedGames?.[0]?.score).toStrictEqual(row.predicted.score);
    expect(props.nichesAvailable).toBe(true);
    expect(props.games[0]?.game.id).toBe("g1");
    expect(props.games[0]?.nichePosition).toStrictEqual(nichePosition);
    expect(props.predictedGames?.[0]?.game.id).toBe("g1");
    expect(props.predictedGames?.[0]?.nichePosition).toStrictEqual(nichePosition);
    expect(props.tournamentStats.g1).toStrictEqual(row.tournament);
    expect(props.tournamentStats.g1).not.toHaveProperty("recentComparisons");
    expect(props.axes[0]?.id).toBe("axis");
    expect(props.totalGames).toBe(1);
    expect(props.ownerNotePresence).toEqual({ g1: true });
    expect(props.ratedCount).toBe(0);
    expect(props.predictedCount).toBe(1);
    expect(props.ignoredTags).toEqual([{ type: "mechanic", name: "deck-building" }]);
    expect(props.isIntegratedRedundancy).toBe(true);
  });

  test("projects cleared or missing owner notes as false without including note text", () => {
    const cleared = fixture({ games: [{ ...row, ownerNotePresent: false }] });
    const props = projectCollectionSnapshot(cleared);
    expect(props.ownerNotePresence).toEqual({ g1: false });
    expect(props.games[0]?.game).not.toHaveProperty("ownerNote");
    expect(JSON.stringify(props)).not.toContain("private");
  });

  test("keeps niches available when there are no positions for either variant", () => {
    const snapshot = fixture({ nichePositions: { availability: "available", positions: [] } });
    const props = projectCollectionSnapshot(snapshot);
    expect(props.nichesAvailable).toBe(true);
    expect(props.games[0]?.nichePosition).toBeNull();
    expect(props.predictedGames?.[0]?.nichePosition).toBeNull();
  });

  test("keeps prediction and niche features unavailable instead of inventing empty data", () => {
    const degraded = fixture({
      status: "degraded",
      unavailableFeatures: [{ feature: "predictions", reason: "offline" }],
      games: [{ ...row, predicted: { availability: "unavailable", reason: "offline" } }],
      nichePositions: { availability: "unavailable", reason: "offline" },
    });
    const props = projectCollectionSnapshot(degraded);
    expect(props.predictedGames).toBeNull();
    expect(props.nichesAvailable).toBe(false);
    expect(props.games[0]?.nichePosition).toBeUndefined();
  });

  test("does not enable tournament display when its optional stats projection is unavailable", () => {
    const degraded = fixture({
      status: "degraded",
      unavailableFeatures: [{ feature: "tournament-display", reason: "offline" }],
      games: [{ ...row, tournament: null, hasTournamentData: true }],
    });
    const props = projectCollectionSnapshot(degraded);
    expect(props.hasTournamentData).toBe(false);
    expect(props.tournamentStats).toEqual({});
  });

  test("strict schema rejects owner-note leakage", () => {
    expect(
      CollectionSnapshotSchema.safeParse({ ...fixture(), ownerNote: { text: "private" } }).success,
    ).toBe(false);
  });
});
