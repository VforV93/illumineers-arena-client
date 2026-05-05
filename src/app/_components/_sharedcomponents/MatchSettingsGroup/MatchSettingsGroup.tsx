import React, { useMemo } from 'react';
import { AppSelect } from '@/app/_components/ui/AppSelect';
import { useOngoingGamesQuery } from '@/app/_hooks/queries/useOngoingGamesQuery';
import {
    GamesToWinMode,
    LorcanaGameFormat,
    ENABLED_LORCANA_GAME_FORMATS,
    LORCANA_GAME_FORMATS,
    RANKED_LORCANA_GAME_FORMATS,
    RANKED_ACTIVE_FORMATS,
} from '@/app/_constants/constants';
import { cn } from '@/lib/utils';
import { Gamepad2, User } from 'lucide-react';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/app/_components/ui/select';
import { FormatBadge } from '@/app/_components/ui/badge';

const LivePulseDot: React.FC = () => (
    <span className="relative flex h-2 w-2 shrink-0" aria-hidden>
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-green-400" />
    </span>
);

interface MatchSettingsGroupProps {
    format: LorcanaGameFormat;
    onFormatChange: (format: LorcanaGameFormat) => void;
    gamesToWinMode: GamesToWinMode;
    onGamesToWinModeChange: (mode: GamesToWinMode) => void;
    gamesNumberAvailable: boolean;
    /** When provided, filters ongoing-games and queue counts to this matchmaking type */
    matchmakingType?: string;
    className?: string;
}

export const MatchSettingsGroup: React.FC<MatchSettingsGroupProps> = ({
    format,
    onFormatChange,
    gamesToWinMode,
    onGamesToWinModeChange,
    gamesNumberAvailable,
    matchmakingType,
    className,
}) => {
    const { data: ongoingGamesData } = useOngoingGamesQuery({ enabled: gamesNumberAvailable });

    const { matchesInProgress, playersInQueue } = useMemo(() => {
        const matchesFormat = (entry: { format: { LorcanaFormat: string; gamesToWinMode: string; matchmakingType?: string } }) =>
            entry.format.LorcanaFormat === format &&
            entry.format.gamesToWinMode === gamesToWinMode &&
            (!matchmakingType || entry.format.matchmakingType === matchmakingType);

        const bucket = ongoingGamesData?.ongoingGames?.ongoingGames?.find(matchesFormat);
        const queueEntry = ongoingGamesData?.queueLengths?.find(matchesFormat);
        return {
            matchesInProgress: bucket?.numberOfOngoingGames ?? 0,
            playersInQueue: queueEntry?.length ?? 0,
        };
    }, [ongoingGamesData, format, gamesToWinMode, matchmakingType]);

    const gamesToWinSelectOptions = Object.values(GamesToWinMode).map((mode) => ({
        value: mode,
        label: mode === GamesToWinMode.BestOfThree ? 'Best of Three' : 'Best of One',
    }));

    return (
        <div
            className={cn(
                'flex w-full flex-col rounded-md border border-white/50 bg-background text-sm text-foreground shadow-sm ring-offset-background focus-within:outline-none focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2',
                className
            )}
            aria-label="Match settings"
        >
            <div className="flex h-9 w-full items-stretch">
                <div className="flex flex-1 min-w-0 items-center border-r border-border/60 px-3">
                    <Select
                        value={format}
                        onValueChange={(value) =>
                            onFormatChange(value as LorcanaGameFormat)
                        }
                    >
                        <SelectTrigger className="h-8 w-full border-none bg-transparent px-0 py-0 text-xs shadow-none focus:ring-0 focus:ring-offset-0 [&>span]:h-full [&>span]:flex [&>span]:items-center">
                            <SelectValue placeholder="Format">
                                {format && <FormatBadge format={format} fullLabel className="text-[10px]" />}
                            </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                            {(matchmakingType === 'Ranked' ? RANKED_LORCANA_GAME_FORMATS : LORCANA_GAME_FORMATS).map((fmt) => (
                                <SelectItem
                                    key={fmt}
                                    value={fmt}
                                    disabled={
                                        matchmakingType === 'Ranked'
                                            ? !RANKED_ACTIVE_FORMATS.includes(fmt)
                                            : !ENABLED_LORCANA_GAME_FORMATS.includes(fmt)
                                    }
                                >
                                    <FormatBadge
                                        format={fmt}
                                        fullLabel
                                        className="text-[10px]"
                                    />
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
                <div className="flex flex-1 min-w-0 items-center px-3">
                    <AppSelect
                        value={gamesToWinMode}
                        onValueChange={(value) =>
                            onGamesToWinModeChange(value as GamesToWinMode)
                        }
                        placeholder="Match length"
                        options={gamesToWinSelectOptions}
                        className="h-8 w-full border-none bg-transparent px-0 py-0 text-xs shadow-none focus:ring-0 focus:ring-offset-0"
                    />
                </div>
            </div>
            {gamesNumberAvailable && (
            <div className="flex items-center justify-center gap-3 border-t border-border/60 py-1.5 text-[11px] text-muted-foreground">
                <span
                    className={cn(
                        'inline-flex items-center gap-1',
                        matchesInProgress > 0 && 'text-green-400'
                    )}
                >
                    {matchesInProgress > 0 ? <LivePulseDot /> : null}
                    <Gamepad2 className="h-3 w-3" aria-hidden />
                    <span>{matchesInProgress}</span>
                </span>
                <span
                    className={cn(
                        'inline-flex items-center gap-1',
                        playersInQueue > 0 && 'text-green-400'
                    )}
                >
                    {playersInQueue > 0 ? <LivePulseDot /> : null}
                    <User className="h-3 w-3" aria-hidden />
                    <span>{playersInQueue}</span>
                </span>
            </div>)}
        </div>
    );
};
