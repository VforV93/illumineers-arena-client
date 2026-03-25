import { usePlayerTimer } from '@/app/_hooks/usePlayerTimer';
import { formatTime } from '@/app/_components/Gameboard/_gameSidebar/GameSidebarShared';

interface PlayerTimerBadgeProps {
    timeRemaining: number | undefined;
    timeRemainingStatus?: string;
    className?: string;
}

export function PlayerTimerBadge({ timeRemaining, timeRemainingStatus, className }: PlayerTimerBadgeProps) {
    const { countdown, timerColor, isWarning, isDanger } = usePlayerTimer(timeRemaining, timeRemainingStatus);

    if (countdown === undefined) return null;

    const bgAnimClass = isWarning
        ? 'animate-timer-pulse-yellow'
        : isDanger
          ? 'animate-timer-pulse-red'
          : 'bg-black/30';

    const textAnimClass = isWarning || isDanger ? 'animate-timer-pulse-text' : '';

    return (
        <span
            className={`font-mono font-bold text-lg md:text-md px-1 py-0.5 rounded${bgAnimClass ? ` ${bgAnimClass}` : ''}${className ? ` ${className}` : ''}`}
        >
            <span className={textAnimClass} style={{ color: timerColor }}>
                {formatTime(countdown)}
            </span>
        </span>
    );
}
