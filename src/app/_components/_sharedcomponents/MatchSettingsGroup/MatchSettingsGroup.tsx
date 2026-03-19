import React from 'react';
import { AppSelect } from '@/app/_components/ui/AppSelect';
import {
    GamesToWinMode,
    LorcanaGameFormat,
    ENABLED_LORCANA_GAME_FORMATS,
    LORCANA_GAME_FORMATS,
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

interface MatchSettingsGroupProps {
    format: LorcanaGameFormat;
    onFormatChange: (format: LorcanaGameFormat) => void;
    gamesToWinMode: GamesToWinMode;
    onGamesToWinModeChange: (mode: GamesToWinMode) => void;
    /** Optional metrics for the footer label */
    matchesInProgress?: number;
    playersInQueue?: number;
    className?: string;
}

export const MatchSettingsGroup: React.FC<MatchSettingsGroupProps> = ({
    format,
    onFormatChange,
    gamesToWinMode,
    onGamesToWinModeChange,
    matchesInProgress,
    playersInQueue,
    className,
}) => {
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
                            <SelectValue placeholder="Format" />
                        </SelectTrigger>
                        <SelectContent>
                            {LORCANA_GAME_FORMATS.map((fmt) => (
                                <SelectItem
                                    key={fmt}
                                    value={fmt}
                                    disabled={!ENABLED_LORCANA_GAME_FORMATS.includes(fmt)}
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
            {(matchesInProgress !== undefined || playersInQueue !== undefined) && (
                <div className="flex items-center justify-center gap-3 border-t border-border/60 py-1.5 text-[11px] text-muted-foreground">
                    {matchesInProgress !== undefined && (
                        <span className="inline-flex items-center gap-1">
                            <Gamepad2 className="h-3 w-3" aria-hidden />
                            <span>{matchesInProgress}</span>
                        </span>
                    )}
                    {playersInQueue !== undefined && (
                        <span className="inline-flex items-center gap-1">
                            <User className="h-3 w-3" aria-hidden />
                            <span>{playersInQueue}</span>
                        </span>
                    )}
                </div>
            )}
        </div>
    );
};
