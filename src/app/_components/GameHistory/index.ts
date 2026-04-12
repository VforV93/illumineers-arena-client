export { HistoryMatchesPage as AccountPage } from "./GameHistoryPage";
export { GameHistoryRow } from "./GameHistoryRow";
export { MatchHistoryRow } from "./MatchHistoryRow";
export { GameLogDialog } from "./GameLogDialog";
export { ResultBadge, scoreToResult, isBot } from "./shared";
export type { GameResult } from "./shared";
export {
    normalizeGameRecord,
    computeBo3Score,
    formatDuration,
    formatTimeAgo,
    groupBo3ByMatch,
} from "./historyUtils";
