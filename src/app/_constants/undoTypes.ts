/**
 * Mirrors illumineers-arena/server/game/core/snapshot/SnapshotInterfaces.ts
 * QuickUndoAvailableState enum — keep in sync with the server.
 */
export enum QuickUndoAvailableState {
    NoSnapshotAvailable = "noSnapshotAvailable",
    UndoRequestsBlocked = "undoRequestsBlocked",
    FreeUndoAvailable = "freeUndoAvailable",
    RequestUndoAvailable = "requestUndoAvailable",
    WaitingForConfirmation = "waitingForConfirmation",
}

/**
 * Mirrors illumineers-arena/server/game/core/Constants.ts SnapshotType — values
 * are lowercase strings on the wire; using the enum prevents casing drift
 * between FE and BE.
 */
export enum SnapshotType {
    Action = "action",
    Manual = "manual",
    Phase = "phase",
    Quick = "quick",
}

/**
 * Subset of IGameSnapshot properties returned by Player.buildAvailableSnapshotsState.
 * Mirrors the server-side shape emitted on playerState.snapshotData.
 */
export interface ISnapshotData {
    quickSnapshotAvailable: QuickUndoAvailableState;
    actionSnapshots: number;
    actionPhaseSnapshots: number;
    readyPhaseSnapshots: number;
    startOfCurrentAction: boolean;
}
