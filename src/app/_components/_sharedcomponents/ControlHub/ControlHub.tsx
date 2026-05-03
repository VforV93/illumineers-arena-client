'use client';

import React, { useState, useEffect } from 'react';
import { format, parseISO } from 'date-fns';
import { useQueue } from '@/app/_contexts/Queue.context';
import { FaDiscord } from 'react-icons/fa';
import {
    IoChevronDown,
    IoLayersOutline,
    IoBarChartOutline,
    IoNewspaperOutline,
    IoDocumentTextOutline,
    IoCompassOutline,
    IoTrophyOutline,
} from 'react-icons/io5';
import { FiAlertTriangle } from "react-icons/fi";

import { HiMenu } from 'react-icons/hi';
import Image from 'next/image';
import NextLink from '@/app/_components/shared/NextLink/NextLink';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/app/_components/ui/dropdown-menu';
import { Button } from '@/app/_components/ui/button';
import {
    NavigationMenu,
    NavigationMenuContent,
    NavigationMenuItem,
    NavigationMenuList,
    NavigationMenuTrigger,
} from '@/components/ui/navigation-menu';
import { IControlHubProps } from './ControlHubTypes';
import { DISCORD_LINK, KOFI_LINK, TITLE } from '@/app/_utils/commonStrings';
import BetaTag from '@/app/_components/_sharedcomponents/BetaTag/BetaTag';
import PlayerAvatar from '@/app/_components/_sharedcomponents/PlayerAvatar';
import { isSuperModRole } from '@/app/_utils/roleUtils';
import { useRuntimeSettingsQuery } from '@/app/_hooks/queries/useRuntimeSettingsQuery';
import { useActiveGameQuery } from '@/app/_hooks/queries/useActiveGameQuery';
import { cn } from '@/lib/utils';

// Plain nav links shown as individual items in the desktop bar and mobile dropdown.
const NAV_LINKS: ReadonlyArray<{
    href: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    disabled?: boolean;
    disabledMessage?: string;
}> = [
    { href: '/DeckPage', label: 'Decks', icon: IoLayersOutline },
    { href: '/Leaderboard', label: 'Leaderboard', icon: IoTrophyOutline },
    { href: '/Stats', label: 'Stats', icon: IoBarChartOutline, disabled: true, disabledMessage: 'We are gathering data. \n Available Soon.' },
];

// Items grouped under the "Discover" NavigationMenu trigger on desktop.
// Also rendered individually in the mobile dropdown.
const MORE_NAV_ITEMS: ReadonlyArray<{
    href: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    description: string;
}> = [
        {
            href: '/Unimplemented',
            label: 'Unimplemented',
            icon: FiAlertTriangle,
            description: 'Browse cards not yet playable in the engine.',
        },
        {
            href: '/News',
            label: 'News',
            icon: IoNewspaperOutline,
            description: 'Latest platform updates and announcements.',
        },
        {
            href: '/Terms',
            label: 'Terms',
            icon: IoDocumentTextOutline,
            description: 'Terms of service and usage policy.',
        },
    ];

const SCROLL_THRESHOLD = 80;

function BackgroundQueueElapsed({ queueStartTime }: { queueStartTime: number }) {
    const [queueElapsed, setQueueElapsed] = useState('0:00');

    useEffect(() => {
        const tick = () => {
            const seconds = Math.floor((Date.now() - queueStartTime) / 1000);
            const m = Math.floor(seconds / 60);
            const s = seconds % 60;
            setQueueElapsed(`${m}:${s.toString().padStart(2, '0')}`);
        };
        const id = setInterval(tick, 1000);
        const initialId = window.setTimeout(tick, 0);
        return () => {
            clearInterval(id);
            clearTimeout(initialId);
        };
    }, [queueStartTime]);

    return <span className="tabular-nums text-amber-400/80">{queueElapsed}</span>;
}

const LINK_HOVER =
    'transition-colors duration-200 rounded-md hover:bg-primary/10 hover:text-primary';

function MaintenanceBanner({ message }: { message?: string | null }) {
    if (!message) return null;
    return (
        <div className="fixed right-3 top-[56px] z-50 flex justify-end">
            <div
                className="inline-flex items-center gap-2 rounded-full border border-amber-500 bg-amber-500/50 px-3 py-1 text-xs text-amber-700 dark:text-black max-w-[24rem] shadow-sm"
                role="status"
            >
                <span className="shrink-0 text-amber-600 dark:text-amber-400" aria-hidden>
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        className="w-4 h-4"
                    >
                        <path
                            fillRule="evenodd"
                            d="M9.401 3.003c1.155-2 4.043-2 5.197 0l7.355 12.748c1.154 2-.29 4.5-2.599 4.5H4.645c-2.309 0-3.752-2.5-2.598-4.5L9.4 3.003zM12 8.25a.75.75 0 01.75.75v3.75a.75.75 0 01-1.5 0V9a.75.75 0 01.75-.75zm0 8.25a.75.75 0 100-1.5.75.75 0 000 1.5z"
                            clipRule="evenodd"
                        />
                    </svg>
                </span>
                <span className="truncate">{message}</span>
            </div>
        </div>
    );
}

function SocialLinks({ className }: { className?: string }) {
    return (
        <div className={cn('flex items-center gap-1', className)}>
            <a
                href={DISCORD_LINK}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                    'p-2 rounded-md text-foreground min-w-[44px] min-h-[44px] md:min-w-0 md:min-h-0 md:p-2 flex items-center justify-center',
                    LINK_HOVER
                )}
                aria-label="Discord"
            >
                <FaDiscord className="w-6 h-6 md:w-5 md:h-5" />
            </a>
            <a
                href={KOFI_LINK}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                    'p-2 rounded-md text-foreground min-w-[44px] min-h-[44px] md:min-w-0 md:min-h-0 md:p-2 flex items-center justify-center',
                    LINK_HOVER
                )}
                aria-label="Ko-fi"
            >
                <Image
                    src="/kofi_icon.svg"
                    alt=""
                    width={24}
                    height={24}
                    className="h-6 w-6 md:h-5 md:w-5"
                />
            </a>
        </div>
    );
}

const ControlHub: React.FC<IControlHubProps> = ({
    user,
    logout,
    path: pathname,
    onTitleClick,
}) => {
    const [isScrolled, setIsScrolled] = useState(false);
    const { isInBackgroundQueue, queueStartTime, leaveBackgroundQueue } = useQueue();

    useEffect(() => {
        const onScroll = () => setIsScrolled(window.scrollY > SCROLL_THRESHOLD);
        onScroll(); // init
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    const [maintenanceNowMs, setMaintenanceNowMs] = useState<number | null>(null);
    useEffect(() => {
        const tick = () => setMaintenanceNowMs(Date.now());
        tick();
        const id = setInterval(tick, 60_000);
        return () => clearInterval(id);
    }, []);

    const { data: runtimeSettings } = useRuntimeSettingsQuery(!!user);
    const { data: activeGameData } = useActiveGameQuery();
    const hasActiveGame = activeGameData?.hasActiveGame === true;
    const maintenanceAt = runtimeSettings?.maintenanceAt ?? null;
    const maintenanceDate = maintenanceAt ? parseISO(maintenanceAt) : null;
    const hasValidMaintenanceDate =
        maintenanceDate != null && !Number.isNaN(maintenanceDate.getTime());
    const isMaintenanceUpcoming =
        maintenanceNowMs !== null &&
        hasValidMaintenanceDate &&
        maintenanceDate.getTime() > maintenanceNowMs;
    const showMaintenanceAlert = hasValidMaintenanceDate;

    const handleLogout = () => {
        logout?.();
    };

    const isHomePage = pathname === '/';

    const maintenanceMessage =
        maintenanceDate &&
        maintenanceNowMs !== null &&
        (isMaintenanceUpcoming
            ? `Scheduled maintenance: ${format(maintenanceDate, 'PPp')}`
            : 'Games are suspended. Maintenance in progress');

    const bannerMessage =
        showMaintenanceAlert && typeof maintenanceMessage === 'string'
            ? maintenanceMessage
            : undefined;

    // In-queue indicator used in both the desktop nav (left of the nav links)
    // and the mobile right container (next to the hamburger). Rendered twice so
    // visibility matches each layout's breakpoint; only one is ever on screen.
    const inQueuePill = isInBackgroundQueue ? (
        <div className="flex items-center gap-2 px-3 border-x border-amber-500/30 bg-amber-500/10 text-xs font-semibold text-amber-300">
            <span className="relative flex h-2 w-2 shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-400" />
            </span>
            <span className="inline whitespace-nowrap">In Queue</span>
            {queueStartTime != null ? (
                <BackgroundQueueElapsed
                    key={queueStartTime}
                    queueStartTime={queueStartTime}
                />
            ) : (
                <span className="tabular-nums text-amber-400/80">0:00</span>
            )}
            <button
                onClick={leaveBackgroundQueue}
                className="rounded-full p-0.5 text-amber-300 transition-colors hover:bg-amber-500/20 hover:text-amber-100 cursor-pointer"
                aria-label="Leave queue"
            >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                    <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
                </svg>
            </button>
        </div>
    ) : null;

    // Continue-game pill — same structural pattern as inQueuePill but green.
    // Rendered twice (desktop nav + mobile header) so only one is ever visible.
    const continueGamePill = hasActiveGame ? (
        <NextLink
            href="/GameBoard"
            className="flex items-center gap-2 px-3 border-x border-green-500/30 bg-green-500/10 text-xs font-semibold text-green-300 transition-colors hover:bg-green-500/20 hover:text-green-100"
        >
            <span className="relative flex h-2 w-2 shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-400" />
            </span>
            <span className="inline whitespace-nowrap">Continue Game</span>
        </NextLink>
    ) : null;

    return (
        <>
            <MaintenanceBanner message={bannerMessage} />
            {/* Main hub: different layout by breakpoint */}
            <header className="sticky top-0 z-40 w-full border-b border-border bg-background/70 backdrop-blur-md supports-[backdrop-filter]:bg-background/30">
                <div className="flex h-11 md:h-12 items-stretch justify-between">
                    {/* Left: logo + title */}
                    <div className="flex items-center gap-2 shrink-0 min-w-0 px-4 md:px-6">
                        {((isScrolled && isHomePage) || !isHomePage) && (
                            <>
                                <NextLink
                                    href="/"
                                    className="shrink-0"
                                    aria-label="Home"
                                >
                                    <Image
                                        src="/lorcana/logo.svg"
                                        alt="Lorcana"
                                        width={32}
                                        height={32}
                                        className="w-8 h-8"
                                    />
                                </NextLink>
                                <button
                                    type="button"
                                    onClick={() => onTitleClick?.()}
                                    className="text-sm md:visible hidden md:block font-semibold text-foreground hover:text-primary truncate text-left cursor-pointer"
                                >
                                    {TITLE}
                                </button>
                                <BetaTag />
                            </>
                        )}
                    </div>

                    {/* Desktop: center nav */}
                    <nav className="hidden md:flex items-stretch gap-1 flex-1 justify-end">
                        {/* Contextual status pills sit just left of the nav links */}
                        {continueGamePill}
                        {inQueuePill}
                        <div className="flex items-center gap-1">
                            {NAV_LINKS.map(({ href, label, icon: Icon, disabled, disabledMessage }) =>
                                disabled ? (
                                    <span
                                        key={href}
                                        className="group relative flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-muted-foreground/50 cursor-not-allowed select-none"
                                    >
                                        <Icon className="w-4 h-4 shrink-0" />
                                        {label}
                                        {disabledMessage && (
                                            <span className="pointer-events-none absolute left-1/2 top-full mt-1 -translate-x-1/2 whitespace-pre-line text-center rounded-md bg-popover px-3 py-1.5 text-xs text-popover-foreground shadow-md border border-border opacity-0 transition-opacity group-hover:opacity-100">
                                                {disabledMessage}
                                            </span>
                                        )}
                                    </span>
                                ) : (
                                    <NextLink
                                        key={href}
                                        href={href}
                                        className={cn(
                                            'flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-foreground rounded-md',
                                            LINK_HOVER
                                        )}
                                    >
                                        <Icon className="w-4 h-4 shrink-0" />
                                        {label}
                                    </NextLink>
                                )
                            )}
                            {/* "More" dropdown via shadcn NavigationMenu */}
                            <NavigationMenu viewport={false}>
                                <NavigationMenuList>
                                    <NavigationMenuItem>
                                        <NavigationMenuTrigger
                                            className={cn(
                                                'h-auto bg-transparent px-3 py-2 text-sm font-medium text-foreground',
                                                'hover:bg-primary/10 hover:text-primary focus:bg-primary/10 focus:text-primary',
                                                'data-[state=open]:bg-primary/10 data-[state=open]:text-primary',
                                                'transition-colors duration-200'
                                            )}
                                        >
                                            <IoCompassOutline className="w-4 h-4 shrink-0 mr-1.5" />
                                            Discover
                                        </NavigationMenuTrigger>
                                        <NavigationMenuContent className="z-50 right-0 left-auto">
                                            <ul className="grid w-[400px] gap-1 p-2 grid-cols-2">
                                                {MORE_NAV_ITEMS.map(({ href, label, icon: Icon, description }) => (
                                                    <li key={href}>
                                                        <NextLink
                                                            href={href}
                                                            className="flex flex-col gap-1 rounded-md px-3 py-2.5 text-sm transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground outline-none"
                                                        >
                                                            <span className="flex items-center gap-1.5 font-medium leading-none">
                                                                <Icon className="w-4 h-4 shrink-0 text-muted-foreground" />
                                                                {label}
                                                            </span>
                                                            <span className="text-xs text-muted-foreground leading-snug pl-5">
                                                                {description}
                                                            </span>
                                                        </NextLink>
                                                    </li>
                                                ))}
                                            </ul>
                                        </NavigationMenuContent>
                                    </NavigationMenuItem>
                                </NavigationMenuList>
                            </NavigationMenu>
                        </div>
                    </nav>

                    {/* Right: mobile menu / desktop user+social */}
                    <div className="flex items-stretch">
                        {/* Mobile: status pills sit left of the hamburger */}
                        <div className="flex items-stretch md:hidden">
                            {continueGamePill}
                            {inQueuePill}
                        </div>
                        {/* Mobile: dropdown menu */}
                        <div className="flex items-center md:hidden px-3">
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-8 w-8 shrink-0 rounded-md transition-colors duration-200 hover:bg-primary/10 hover:text-primary"
                                        aria-label="Open menu"
                                    >
                                        <HiMenu className="h-5 w-5" />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent
                                    align="end"
                                    side="bottom"
                                    className="z-[10000] w-max min-w-[8rem] py-1"
                                >
                                    {NAV_LINKS.map(({ href, label, icon: Icon, disabled, disabledMessage }) =>
                                        disabled ? (
                                            <DropdownMenuItem
                                                key={href}
                                                disabled
                                                onSelect={(e) => {
                                                    e.preventDefault();
                                                }}
                                                className="flex flex-col items-start gap-0.5"
                                            >
                                                <span className="flex items-center gap-2">
                                                    <Icon className="w-4 h-4 shrink-0" />
                                                    {label}
                                                </span>
                                                {disabledMessage && (
                                                    <span className="text-[0.65rem] leading-tight text-muted-foreground whitespace-pre-line pl-6">
                                                        {disabledMessage}
                                                    </span>
                                                )}
                                            </DropdownMenuItem>
                                        ) : (
                                            <DropdownMenuItem key={href} asChild>
                                                <NextLink href={href} className="flex items-center gap-2">
                                                    <Icon className="w-4 h-4 shrink-0" />
                                                    {label}
                                                </NextLink>
                                            </DropdownMenuItem>
                                        )
                                    )}
                                    {MORE_NAV_ITEMS.map(({ href, label, icon: Icon }) => (
                                        <DropdownMenuItem key={href} asChild>
                                            <NextLink href={href} className="flex items-center gap-2">
                                                <Icon className="w-4 h-4 shrink-0" />
                                                {label}
                                            </NextLink>
                                        </DropdownMenuItem>
                                    ))}
                                    {user && (
                                        <>
                                            <DropdownMenuSeparator />
                                            <DropdownMenuLabel className="flex items-center gap-2 font-normal">
                                                {user.preferences.avatar && (
                                                    <PlayerAvatar
                                                        avatar={user.preferences.avatar}
                                                        role={user.role}
                                                        size={32}
                                                        borderSize={2}
                                                    />
                                                )}
                                                {user.username}
                                            </DropdownMenuLabel>
                                            <DropdownMenuItem asChild>
                                                <NextLink href="/History">
                                                    Games History
                                                </NextLink>
                                            </DropdownMenuItem>
                                            <DropdownMenuItem asChild>
                                                <NextLink href="/Preferences">
                                                    Preferences
                                                </NextLink>
                                            </DropdownMenuItem>
                                            {isSuperModRole(user.role) && (
                                                <DropdownMenuItem asChild>
                                                    <NextLink href="/admin/server-settings">
                                                        Server settings
                                                    </NextLink>
                                                </DropdownMenuItem>
                                            )}
                                            <DropdownMenuItem
                                                onSelect={handleLogout}
                                                className="cursor-pointer focus:bg-destructive/10 focus:text-destructive"
                                            >
                                                Log out
                                            </DropdownMenuItem>
                                        </>
                                    )}
                                    <DropdownMenuSeparator />
                                    <DropdownMenuLabel className="text-muted-foreground font-normal">
                                        Community
                                    </DropdownMenuLabel>
                                    <DropdownMenuItem asChild>
                                        <a
                                            href={DISCORD_LINK}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex items-center gap-2"
                                        >
                                            <FaDiscord className="h-4 w-4" />
                                            Discord
                                        </a>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem asChild>
                                        <a
                                            href={KOFI_LINK}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex items-center gap-2"
                                        >
                                            <Image
                                                src="/kofi_icon.svg"
                                                alt=""
                                                width={16}
                                                height={16}
                                                className="h-4 w-4 shrink-0"
                                            />
                                            Ko-fi
                                        </a>
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>

                        {/* Desktop: user dropdown + social */}
                        <div className="hidden md:flex items-center gap-2 px-4">
                            {user && (
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button
                                            variant="ghost"
                                            className="font-medium text-sm text-blue-100 bg-blue-900 gap-2 h-9 px-2 rounded-md transition-colors duration-200 hover:bg-blue-800 hover:text-white"
                                        >
                                            {user.preferences.avatar && (
                                                <PlayerAvatar
                                                    avatar={user.preferences.avatar}
                                                    role={user.role}
                                                    size={45}
                                                    borderSize={3}
                                                />
                                            )}
                                            <span className="max-w-[8rem] truncate">
                                                {user.username}
                                            </span>
                                            <IoChevronDown className="h-4 w-4 shrink-0 opacity-70" />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end" className="min-w-[10rem]">
                                        <DropdownMenuItem asChild>
                                            <NextLink href="/History">
                                                Games History
                                            </NextLink>
                                        </DropdownMenuItem>
                                        <DropdownMenuItem asChild>
                                            <NextLink href="/Preferences">
                                                Preferences
                                            </NextLink>
                                        </DropdownMenuItem>
                                        {isSuperModRole(user.role) && (
                                            <DropdownMenuItem asChild>
                                                <NextLink href="/admin/server-settings">
                                                    Server settings
                                                </NextLink>
                                            </DropdownMenuItem>
                                        )}
                                        <DropdownMenuSeparator />
                                        <DropdownMenuItem
                                            onSelect={handleLogout}
                                            className="cursor-pointer focus:bg-destructive/10 focus:text-destructive"
                                        >
                                            Log out
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            )}
                            <SocialLinks />
                        </div>
                    </div>
                </div>
            </header>
        </>
    );
};

export default ControlHub;
