import { useMemo, useState } from "react";
import { useLorcanaSetsQuery } from "@/app/_hooks/queries/useLorcanaSetsQuery";
import {
    useSetGameStatsQuery,
    useAvailableWeeksQuery,
    useAvailableSetIdsQuery,
    useWeeklyGameStatsQuery,
} from "@/app/_hooks/queries/useGlobalStatsQuery";
import {
    aggregateContextStats,
    colorPairStatsToMatchupRecords,
    colorPairStatsToMatchMatchupRecords,
    archetypeMatchupsToMatrix,
    getAvailableGlobalFilters,
    hasGlobalBo3Data,
    advantageLabel,
} from "./globalStatsUtils";
import type { GlobalStatsFilters } from "@/app/_hooks/data/globalStats.types";
import { GamesToWinMode } from "@/app/_constants/constants";

export type TimeMode = "allTime" | "byWeek";

const ALL = "__all__";

const MODE_LABELS: Record<string, string> = {
    [GamesToWinMode.BestOfOne]: 'Best of One',
    [GamesToWinMode.BestOfThree]: 'Best of Three',
};

export function useGlobalStatsPageData() {
    // ---- Time mode ----
    const [timeMode, setTimeMode] = useState<TimeMode>("allTime");

    // ---- Sets ----
    const { data: sets, isLoading: setsLoading } = useLorcanaSetsQuery();
    const { data: availableSetIds = [] } = useAvailableSetIdsQuery();
    const availableSetIdsSet = useMemo(() => new Set(availableSetIds), [availableSetIds]);

    const mostRecentSetId = useMemo(() => {
        if (!sets || sets.length === 0 || availableSetIds.length === 0) return "";
        for (let i = sets.length - 1; i >= 0; i--) {
            if (availableSetIdsSet.has(sets[i].id)) return sets[i].id;
        }
        return availableSetIds[availableSetIds.length - 1] ?? "";
    }, [sets, availableSetIds, availableSetIdsSet]);

    const [selectedSetId, setSelectedSetId] = useState<string>("");
    const effectiveSetId = selectedSetId || mostRecentSetId;

    // ---- All-time data ----
    const { data: setStats, isLoading: setStatsLoading } = useSetGameStatsQuery(
        effectiveSetId,
        timeMode === "allTime"
    );

    // ---- Weekly data ----
    const { data: availableWeeks, isLoading: weeksLoading } = useAvailableWeeksQuery(
        timeMode === "byWeek"
    );
    const [weekIndex, setWeekIndex] = useState<number>(0);
    const sortedWeeks = useMemo(
        () => (availableWeeks ? [...availableWeeks].reverse() : []),
        [availableWeeks]
    );
    const selectedWeek = sortedWeeks[weekIndex] ?? null;
    const { data: weekStats, isLoading: weekStatsLoading } = useWeeklyGameStatsQuery(
        selectedWeek?.weekId,
        timeMode === "byWeek"
    );

    // ---- Derive raw arrays from whichever data source is active ----
    const contextStats = useMemo(() => {
        if (timeMode === "allTime") return setStats?.otpOtdByContext ?? [];
        if (!weekStats) return [];
        const entries = weekStats.otpOtdByContext;
        return effectiveSetId
            ? entries.filter((e) => e.setId === effectiveSetId)
            : entries;
    }, [timeMode, setStats, weekStats, effectiveSetId]);

    const colorPairStats = useMemo(() => {
        if (timeMode === "allTime") return setStats?.otpOtdByColorPair ?? [];
        if (!weekStats) return [];
        const entries = weekStats.otpOtdByColorPair;
        return effectiveSetId
            ? entries.filter((e) => e.setId === effectiveSetId)
            : entries;
    }, [timeMode, setStats, weekStats, effectiveSetId]);

    const archetypeMatchups = useMemo(() => {
        if (timeMode === "allTime") return setStats?.archetypeMatchups ?? [];
        if (!weekStats) return [];
        const entries = weekStats.archetypeMatchups;
        return effectiveSetId
            ? entries.filter((e) => e.setId === effectiveSetId)
            : entries;
    }, [timeMode, setStats, weekStats, effectiveSetId]);

    const computedAt = timeMode === "allTime" ? setStats?.computedAt : weekStats?.computedAt;

    // ---- Available filter options ----
    const availableFilters = useMemo(
        () => getAvailableGlobalFilters(contextStats),
        [contextStats]
    );

    // ---- Filter dropdowns ----
    const [filterMatchmakingType, setFilterMatchmakingType] = useState<string>(ALL);
    const [filterFormat, setFilterFormat] = useState<string>(ALL);
    const [filterMode, setFilterMode] = useState<string>(ALL);

    const activeFilters: GlobalStatsFilters = {
        matchmakingType: filterMatchmakingType !== ALL ? filterMatchmakingType : undefined,
        format: filterFormat !== ALL ? filterFormat : undefined,
        mode: filterMode !== ALL ? filterMode : undefined,
    };

    // ---- Derived stats ----
    const overview = useMemo(
        () => aggregateContextStats(contextStats, activeFilters),
        [contextStats, activeFilters]
    );

    const colorPairRecords = useMemo(
        () => colorPairStatsToMatchupRecords(colorPairStats, activeFilters),
        [colorPairStats, activeFilters]
    );

    const matchColorPairRecords = useMemo(
        () => colorPairStatsToMatchMatchupRecords(colorPairStats, activeFilters),
        [colorPairStats, activeFilters]
    );

    const matrixData = useMemo(
        () => archetypeMatchupsToMatrix(archetypeMatchups, activeFilters),
        [archetypeMatchups, activeFilters]
    );

    const showBo3 = useMemo(
        () =>
            filterMode !== "bestOfOne" &&
            hasGlobalBo3Data(contextStats, activeFilters),
        [filterMode, contextStats, activeFilters]
    );

    const bo3MatrixData = useMemo(
        () =>
            showBo3
                ? archetypeMatchupsToMatrix(archetypeMatchups, activeFilters)
                : { colorPairs: [], cells: [] },
        [showBo3, archetypeMatchups, activeFilters]
    );

    // ---- Loading / data state ----
    const isLoading =
        setsLoading ||
        (timeMode === "allTime" && setStatsLoading) ||
        (timeMode === "byWeek" && (weeksLoading || weekStatsLoading));

    const hasData = contextStats.length > 0 || colorPairStats.length > 0;

    // ---- Set select options (only sets with stats) ----
    const setOptions = useMemo(() => {
        if (!sets) return [];
        return sets
            .filter((s) => availableSetIdsSet.has(s.id))
            .map((s) => ({ value: s.id, label: s.setName }));
    }, [sets, availableSetIdsSet]);

    // ---- Filter select options ----
    const matchmakingTypeOptions = useMemo(() => [
        { value: ALL, label: "All queues" },
        ...availableFilters.matchmakingTypes.map((v) => ({ value: v, label: v })),
    ], [availableFilters.matchmakingTypes]);

    const formatOptions = useMemo(() => [
        { value: ALL, label: "All formats" },
        ...availableFilters.formats.map((v) => ({ value: v, label: v })),
    ], [availableFilters.formats]);

    const modeOptions = useMemo(() => [
        { value: ALL, label: "All modes" },
        ...availableFilters.modes.map((v) => ({ value: v, label: MODE_LABELS[v] ?? v })),
    ], [availableFilters.modes]);

    // ---- Week navigation helpers ----
    const canGoPrev = weekIndex < sortedWeeks.length - 1;
    const canGoNext = weekIndex > 0;

    const weekLabel = selectedWeek
        ? `${selectedWeek.weekStart} – ${selectedWeek.weekEnd}`
        : "No weeks available";

    // ---- Advantage text ----
    const gameAdvantageText = advantageLabel(overview.otpWinRate, overview.otdWinRate);
    const matchAdvantageText = advantageLabel(overview.matchOtpWinRate, overview.matchOtdWinRate);

    return {
        // Time mode
        timeMode,
        setTimeMode,

        // Set selection
        effectiveSetId,
        setSelectedSetId,
        setOptions,

        // Week navigation
        weekIndex,
        setWeekIndex,
        canGoPrev,
        canGoNext,
        weekLabel,

        // Filter state + options
        filterMatchmakingType,
        setFilterMatchmakingType,
        filterFormat,
        setFilterFormat,
        filterMode,
        setFilterMode,
        matchmakingTypeOptions,
        formatOptions,
        modeOptions,

        // Derived data
        overview,
        colorPairRecords,
        matchColorPairRecords,
        matrixData,
        bo3MatrixData,
        showBo3,
        gameAdvantageText,
        matchAdvantageText,
        computedAt,

        // Status
        isLoading,
        hasData,
    } as const;
}
