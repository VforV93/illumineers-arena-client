import { useEffect, useMemo, useState } from "react";
import { useUser } from "@/app/_contexts/User.context";
import { getAvailableFilters } from "@/app/_components/DeckPage/DeckStats/deckStatsUtils";
import { useDeckStatIdsQuery, useDeckStatsBatchQuery } from "@/app/_hooks/queries";
import { SetCodeMap, FormatLabels, LorcanaGameFormat } from "@/app/_constants/constants";
import type { MultiSelectOption } from "@/app/_components/ui/MultiSelectFilter";
import type { GameHistoryFilters } from "@/app/_hooks/queries";
import { getAllGameHistoryFromServer } from "@/app/_hooks/data/gameHistory";
import {
    normalizeGameRecord,
    groupBo3ByMatch,
    exportGamesToCsv,
    exportMatchesToCsv,
} from "./accountUtils";
import type { CsvFilterMeta } from "./accountUtils";

// Build reverse lookup: "set1" -> set label
const setNumberToLabel: Record<string, string> = {};
for (const [, info] of Object.entries(SetCodeMap)) {
    setNumberToLabel[`set${info.number}`] = info.name;
}

function setIdToLabel(setId: string): string {
    return setNumberToLabel[setId] ?? setId;
}

const MODE_LABELS: Record<string, string> = {
    bestOfOne: "Best of One",
    bestOfThree: "Best of Three",
};

export type ActiveTab = "games" | "matches";

export interface AccountPageState {
    userId: string;

    activeTab: ActiveTab;
    setActiveTab: (tab: ActiveTab) => void;
    showBo1: boolean;
    showBo3: boolean;
    showBo3Checkbox: boolean;

    selectedSets: string[];
    setSelectedSets: (v: string[]) => void;
    selectedQueues: string[];
    setSelectedQueues: (v: string[]) => void;
    selectedFormats: string[];
    setSelectedFormats: (v: string[]) => void;
    selectedModes: string[];
    setSelectedModes: (v: string[]) => void;
    startDate: string | undefined;
    setStartDate: (v: string | undefined) => void;
    endDate: string | undefined;
    setEndDate: (v: string | undefined) => void;
    includeBo3InStats: boolean;
    setIncludeBo3InStats: (v: boolean) => void;

    setOptions: MultiSelectOption[];
    queueOptions: MultiSelectOption[];
    formatOptions: MultiSelectOption[];
    modeOptions: MultiSelectOption[];

    activeFilters: GameHistoryFilters;
    statsFilters: GameHistoryFilters;
    matchStatsFilters: GameHistoryFilters;

    csvFilterMeta: CsvFilterMeta;
    isExporting: boolean;
    handleExport: () => Promise<void>;
}

export function useAccountPageState(): AccountPageState {
    const { user } = useUser();
    const userId = user?.id ?? "";

    const [activeTab, setActiveTab] = useState<ActiveTab>("games");
    const [selectedSets, setSelectedSets] = useState<string[]>([]);
    const [selectedQueues, setSelectedQueues] = useState<string[]>([]);
    const [selectedFormats, setSelectedFormats] = useState<string[]>([]);
    const [selectedModes, setSelectedModes] = useState<string[]>([]);
    const [startDate, setStartDate] = useState<string | undefined>(undefined);
    const [endDate, setEndDate] = useState<string | undefined>(undefined);
    const [includeBo3InStats, setIncludeBo3InStats] = useState(false);
    const [hasInitializedSet, setHasInitializedSet] = useState(false);
    const [isExporting, setIsExporting] = useState(false);

    // Available filter options sourced from the user's deck stats.
    // TODO: This couples the Account page to the DeckStats feature. Ideally the
    // game-history API would return the available filter values based on the user's
    // actual game history. Until a backend endpoint exists, this is the pragmatic
    // workaround that avoids a separate round-trip to derive unique values.
    const { data: deckStatIds = [] } = useDeckStatIdsQuery();
    const { data: allDeckStats = [] } = useDeckStatsBatchQuery(deckStatIds);
    const availableFilters = useMemo(
        () => getAvailableFilters(allDeckStats),
        [allDeckStats]
    );

    // Default to the latest set on first data load
    const latestSetId = useMemo(() => {
        if (availableFilters.setIds.length === 0) return undefined;
        return [...availableFilters.setIds].sort((a, b) => {
            const numA = parseInt(a.replace("set", ""), 10);
            const numB = parseInt(b.replace("set", ""), 10);
            return numB - numA;
        })[0];
    }, [availableFilters.setIds]);

    useEffect(() => {
        if (latestSetId && !hasInitializedSet && availableFilters.setIds.length > 0) {
            setSelectedSets([latestSetId]);
            setHasInitializedSet(true);
        }
    }, [latestSetId, hasInitializedSet, availableFilters.setIds.length]);

    // Filter option lists for MultiSelectFilter components
    const setOptions: MultiSelectOption[] = useMemo(
        () => availableFilters.setIds.map((id) => ({ value: id, label: setIdToLabel(id) })),
        [availableFilters.setIds]
    );
    const queueOptions: MultiSelectOption[] = useMemo(
        () => availableFilters.matchmakingTypes.map((t) => ({ value: t, label: t })),
        [availableFilters.matchmakingTypes]
    );
    const formatOptions: MultiSelectOption[] = useMemo(
        () =>
            availableFilters.formats.map((f) => ({
                value: f,
                label: FormatLabels[f as LorcanaGameFormat] ?? f,
            })),
        [availableFilters.formats]
    );
    const modeOptions: MultiSelectOption[] = useMemo(
        () =>
            availableFilters.modes.map((m) => ({
                value: m,
                label: MODE_LABELS[m] ?? m,
            })),
        [availableFilters.modes]
    );

    const showBo1 = selectedModes.length === 0 || selectedModes.includes("bestOfOne");
    const showBo3 = selectedModes.length === 0 || selectedModes.includes("bestOfThree");
    const showBo3Checkbox = activeTab === "games" && showBo3;

    // Auto-select a valid tab when the current one becomes unavailable
    useEffect(() => {
        if (activeTab === "games" && !showBo1 && showBo3) {
            setActiveTab("matches");
        } else if (activeTab === "matches" && !showBo3 && showBo1) {
            setActiveTab("games");
        }
    }, [showBo1, showBo3, activeTab]);

    const activeFilters: GameHistoryFilters = useMemo(
        () => ({
            setIds: selectedSets.length > 0 ? selectedSets : undefined,
            matchmakingTypes: selectedQueues.length > 0 ? selectedQueues : undefined,
            gameFormats: selectedFormats.length > 0 ? selectedFormats : undefined,
            startDate,
            endDate,
        }),
        [selectedSets, selectedQueues, selectedFormats, startDate, endDate]
    );

    const statsFilters: GameHistoryFilters = useMemo(() => {
        const base: GameHistoryFilters = {
            setIds: selectedSets.length > 0 ? selectedSets : undefined,
            matchmakingTypes: selectedQueues.length > 0 ? selectedQueues : undefined,
            gameFormats: selectedFormats.length > 0 ? selectedFormats : undefined,
            startDate,
            endDate,
        };
        if (activeTab === "matches") {
            base.modes = ["bestOfThree"];
        } else if (!includeBo3InStats || !showBo3) {
            base.modes = ["bestOfOne"];
        }
        return base;
    }, [
        selectedSets,
        selectedQueues,
        selectedFormats,
        startDate,
        endDate,
        activeTab,
        includeBo3InStats,
        showBo3,
    ]);

    const matchStatsFilters: GameHistoryFilters = useMemo(
        () => ({
            setIds: selectedSets.length > 0 ? selectedSets : undefined,
            matchmakingTypes: selectedQueues.length > 0 ? selectedQueues : undefined,
            gameFormats: selectedFormats.length > 0 ? selectedFormats : undefined,
            startDate,
            endDate,
        }),
        [selectedSets, selectedQueues, selectedFormats, startDate, endDate]
    );

    const csvFilterMeta: CsvFilterMeta = useMemo(
        () => ({
            sets:
                selectedSets.length > 0
                    ? selectedSets.map((id) => setIdToLabel(id))
                    : ["All Sets"],
            queues: selectedQueues.length > 0 ? selectedQueues : ["All Queues"],
            formats:
                selectedFormats.length > 0
                    ? selectedFormats.map((f) => FormatLabels[f as LorcanaGameFormat] ?? f)
                    : ["All Formats"],
            modes:
                selectedModes.length > 0
                    ? selectedModes.map((m) => MODE_LABELS[m] ?? m)
                    : ["All Modes"],
            startDate,
            endDate,
        }),
        [selectedSets, selectedQueues, selectedFormats, selectedModes, startDate, endDate]
    );

    const handleExport = async () => {
        if (isExporting) return;
        setIsExporting(true);
        try {
            const baseParams = {
                setIds: activeFilters.setIds,
                matchmakingTypes: activeFilters.matchmakingTypes,
                gameFormats: activeFilters.gameFormats,
                startDate: activeFilters.startDate,
                endDate: activeFilters.endDate,
            };

            if (activeTab === "matches") {
                const allBo3Records = await getAllGameHistoryFromServer({
                    ...baseParams,
                    mode: "bestOfThree",
                });
                const normalizedBo3 = allBo3Records.map((g) => normalizeGameRecord(g, userId));
                exportMatchesToCsv(
                    groupBo3ByMatch(normalizedBo3),
                    "match-history.csv",
                    csvFilterMeta
                );
                exportGamesToCsv(normalizedBo3, "match-games-history.csv", csvFilterMeta);
            } else {
                const bo1Records = await getAllGameHistoryFromServer({
                    ...baseParams,
                    mode: "bestOfOne",
                });
                const normalizedBo1 = bo1Records.map((g) => normalizeGameRecord(g, userId));

                if (includeBo3InStats && showBo3) {
                    const bo3Records = await getAllGameHistoryFromServer({
                        ...baseParams,
                        mode: "bestOfThree",
                    });
                    const normalizedBo3 = bo3Records.map((g) => normalizeGameRecord(g, userId));
                    const allGames = [...normalizedBo1, ...normalizedBo3].sort(
                        (a, b) =>
                            new Date(b.endedAt).getTime() - new Date(a.endedAt).getTime()
                    );
                    exportGamesToCsv(allGames, "game-history.csv", csvFilterMeta);
                } else {
                    exportGamesToCsv(normalizedBo1, "game-history.csv", csvFilterMeta);
                }
            }
        } finally {
            setIsExporting(false);
        }
    };

    return {
        userId,
        activeTab,
        setActiveTab,
        showBo1,
        showBo3,
        showBo3Checkbox,
        selectedSets,
        setSelectedSets,
        selectedQueues,
        setSelectedQueues,
        selectedFormats,
        setSelectedFormats,
        selectedModes,
        setSelectedModes,
        startDate,
        setStartDate,
        endDate,
        setEndDate,
        includeBo3InStats,
        setIncludeBo3InStats,
        setOptions,
        queueOptions,
        formatOptions,
        modeOptions,
        activeFilters,
        statsFilters,
        matchStatsFilters,
        csvFilterMeta,
        isExporting,
        handleExport,
    };
}
