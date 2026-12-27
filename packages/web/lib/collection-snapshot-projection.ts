import type { CollectionSnapshot, NicheTagFilter } from "@shelf-judge/shared";

type SnapshotRow = CollectionSnapshot["games"][number];
type SnapshotGame = SnapshotRow["game"];
type AvailableNiches = Extract<CollectionSnapshot["nichePositions"], { availability: "available" }>;

export type CollectionTableNichePosition = AvailableNiches["positions"][number]["position"];
export type CollectionTableAxis = Pick<
  CollectionSnapshot["axes"][number],
  "id" | "name" | "enabled"
>;
export type CollectionTableTournamentStats = Record<string, NonNullable<SnapshotRow["tournament"]>>;
export type CollectionTableCapacity = Extract<
  CollectionSnapshot["capacity"],
  { availability: "available" }
>["result"];

/** Display inputs shared by compact snapshots and full list rows. */
export type CollectionTableGame = SnapshotRow["ordinary"] & {
  game: Omit<SnapshotGame, "bggData"> & {
    bggData: Omit<NonNullable<SnapshotGame["bggData"]>, "presence"> | null;
  };
  nichePosition?: CollectionTableNichePosition | null;
};

/** CollectionTable data props; the page supplies navigation props separately. */
export interface CollectionSnapshotTableData {
  readonly games: CollectionTableGame[];
  readonly ownerNotePresence: Record<string, boolean>;
  readonly predictedGames: CollectionTableGame[] | null;
  readonly nichesAvailable: boolean;
  readonly axes: CollectionTableAxis[];
  readonly tournamentStats: CollectionTableTournamentStats;
  readonly hasTournamentData: boolean;
  readonly totalGames: number;
  readonly ratedCount: number;
  readonly avgFitness: number | null;
  readonly predictedCount: number;
  readonly ignoredTags: NicheTagFilter[];
  readonly isIntegratedRedundancy: boolean;
  readonly previouslyOwnedCount: number;
  readonly capacity: CollectionTableCapacity;
}

export function projectCollectionSnapshot(
  snapshot: CollectionSnapshot,
): CollectionSnapshotTableData {
  const { nichePositions } = snapshot;
  const nichesAvailable = nichePositions.availability === "available";
  const positionById = nichesAvailable
    ? new Map(nichePositions.positions.map(({ gameId, position }) => [gameId, position]))
    : null;
  const games: CollectionTableGame[] = [];
  let predictedGames: CollectionTableGame[] | null = [];
  const tournamentEntries: [string, NonNullable<SnapshotRow["tournament"]>][] = [];
  let previouslyOwnedCount = 0;

  for (const row of snapshot.games) {
    const { game, ordinary, predicted, tournament } = row;
    const nicheFields = positionById ? { nichePosition: positionById.get(game.id) ?? null } : {};
    games.push({ game, ...ordinary, ...nicheFields });

    if (predicted.availability === "unavailable") {
      predictedGames = null;
    } else if (predictedGames !== null) {
      const { score, displayScore, purchaseUtilization } = predicted;
      predictedGames.push({ game, score, displayScore, purchaseUtilization, ...nicheFields });
    }

    if (tournament !== null) tournamentEntries.push([game.id, tournament]);
    if (game.ownership === "previously-owned") previouslyOwnedCount++;
  }

  return {
    games,
    ownerNotePresence: Object.fromEntries(
      snapshot.games.map((row) => [row.game.id, row.ownerNotePresent]),
    ),
    predictedGames,
    nichesAvailable,
    axes: snapshot.axes,
    tournamentStats: Object.fromEntries(tournamentEntries),
    // Stats are displayed only when the optional display projection succeeded.
    hasTournamentData: tournamentEntries.length > 0,
    totalGames: games.length - previouslyOwnedCount,
    ratedCount: snapshot.counts.rated,
    avgFitness: snapshot.averageScore,
    predictedCount: snapshot.counts.predicted,
    ignoredTags: snapshot.ignoredTags.flatMap((value) => {
      const separator = value.indexOf(":");
      if (separator === -1) return [];
      const type = value.slice(0, separator);
      if (type !== "mechanic" && type !== "category" && type !== "family") return [];
      return [{ type, name: value.slice(separator + 1) }];
    }),
    isIntegratedRedundancy: snapshot.redundancyMode === "integrated",
    previouslyOwnedCount,
    capacity: snapshot.capacity.availability === "available" ? snapshot.capacity.result : null,
  };
}
