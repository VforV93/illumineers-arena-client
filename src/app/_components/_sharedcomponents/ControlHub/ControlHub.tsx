'use client';

import React, { useState, useEffect } from 'react';
import { format, parseISO } from 'date-fns';
import { FaDiscord } from 'react-icons/fa';
import { IoChevronDown } from 'react-icons/io5';
import { HiMenu, HiX } from 'react-icons/hi';
import NextLink from '@/app/_components/shared/NextLink/NextLink';
import {
    Dialog,
    DialogContent,
    DialogTitle,
    DialogTrigger,
} from '@/app/_components/ui/dialog';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/app/_components/ui/popover';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/app/_components/ui/dropdown-menu';
import { Button } from '@/app/_components/ui/button';
import { IControlHubProps } from './ControlHubTypes';
import { DISCORD_LINK, KOFI_LINK, TITLE } from '@/app/_utils/commonStrings';
import PlayerAvatar from '@/app/_components/_sharedcomponents/PlayerAvatar';
import { isSuperModRole } from '@/app/_utils/roleUtils';
import { useRuntimeSettingsQuery } from '@/app/_hooks/queries/useRuntimeSettingsQuery';
import { cn } from '@/lib/utils';

const BETA_DISCLAIMER =
    'This is a beta version of the software. You may experience some slowdowns and unexpected disconnections. Your feedback helps us improve.';

const NAV_LINKS = [
    { href: '/Unimplemented', label: 'Unimplemented' },
    { href: '/DeckPage', label: 'Decks' },
    { href: '/News', label: 'News' },
    { href: '/Terms', label: 'Terms' },
] as const;

const SCROLL_THRESHOLD = 80;

const ControlHub: React.FC<IControlHubProps> = ({
    user,
    logout,
    path: pathname,
    onTitleClick,
}) => {
    const [menuOpen, setMenuOpen] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);

    useEffect(() => {
        const onScroll = () => setIsScrolled(window.scrollY > SCROLL_THRESHOLD);
        onScroll(); // init
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);
    const { data: runtimeSettings } = useRuntimeSettingsQuery(!!user);
    const maintenanceAt = runtimeSettings?.maintenanceAt ?? null;
    const maintenanceDate = maintenanceAt ? parseISO(maintenanceAt) : null;
    const hasValidMaintenanceDate =
        maintenanceDate != null && !Number.isNaN(maintenanceDate.getTime());
    const isMaintenanceUpcoming =
        hasValidMaintenanceDate && maintenanceDate.getTime() > Date.now();
    const showMaintenanceAlert = hasValidMaintenanceDate;

    const handleLogout = () => {
        logout?.();
    };

    const maintenanceMessage =
        maintenanceDate &&
        (isMaintenanceUpcoming
            ? `Scheduled maintenance: ${format(maintenanceDate, 'PPp')}`
            : 'Games are suspended. Maintenance in progress');

    const MaintenanceBanner = () =>
        showMaintenanceAlert && maintenanceMessage ? (
            <div
                className="w-full flex items-center gap-3 px-4 py-3 bg-amber-500/15 border-y border-amber-500/30 text-foreground"
                role="alert"
            >
                <span className="shrink-0 text-amber-600 dark:text-amber-400" aria-hidden>
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        className="w-5 h-5"
                    >
                        <path
                            fillRule="evenodd"
                            d="M9.401 3.003c1.155-2 4.043-2 5.197 0l7.355 12.748c1.154 2-.29 4.5-2.599 4.5H4.645c-2.309 0-3.752-2.5-2.598-4.5L9.4 3.003zM12 8.25a.75.75 0 01.75.75v3.75a.75.75 0 01-1.5 0V9a.75.75 0 01.75-.75zm0 8.25a.75.75 0 100-1.5.75.75 0 000 1.5z"
                            clipRule="evenodd"
                        />
                    </svg>
                </span>
                <span className="text-sm font-medium">{maintenanceMessage}</span>
            </div>
        ) : null;

    const SocialLinks = ({ className }: { className?: string }) => (
        <div className={cn('flex items-center gap-1', className)}>
            <a
                href={DISCORD_LINK}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-md text-foreground hover:text-primary hover:bg-muted transition-colors min-w-[44px] min-h-[44px] md:min-w-0 md:min-h-0 md:p-2 flex items-center justify-center"
                aria-label="Discord"
            >
                <FaDiscord className="w-6 h-6 md:w-5 md:h-5" />
            </a>
            <a
                href={KOFI_LINK}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-md text-foreground hover:text-primary hover:bg-muted transition-colors min-w-[44px] min-h-[44px] md:min-w-0 md:min-h-0 md:p-2 flex items-center justify-center"
                aria-label="Ko-fi"
            >
                <img src="/kofi_icon.svg" alt="" width={24} height={24} />
            </a>
        </div>
    );

    return (
        <>
            {/* Maintenance banner: full width above everything */}
            <MaintenanceBanner />

            {/* Main hub: different layout by breakpoint */}
            <header className="sticky top-0 z-40 w-full border-b border-border bg-background/70 backdrop-blur-md supports-[backdrop-filter]:bg-background/30">
                <div className="flex h-14 md:h-12 items-center justify-between gap-4 px-4 md:px-6">
                    {/* Context title (desktop): lobby, app title, mini logo in home dopo scroll + Beta tag */}
                    <div className="flex items-center gap-2 shrink-0 min-w-0">
                        <span className="hidden md:contents">
                            {pathname === '/lobby' && (
                                <h1 className="text-lg font-semibold text-foreground truncate">
                                    Game Lobby
                                </h1>
                            )}
                            {(pathname === '/Unimplemented' ||
                                pathname?.includes('/DeckPage')) && (
                                <button
                                    type="button"
                                    onClick={() => onTitleClick?.()}
                                    className="text-lg font-semibold text-foreground hover:text-primary truncate text-left"
                                >
                                    {TITLE}
                                </button>
                            )}
                            {pathname === '/' && isScrolled && (
                                <button
                                    type="button"
                                    onClick={() => onTitleClick?.()}
                                    className="text-sm font-semibold text-foreground hover:text-primary truncate text-left"
                                >
                                    {TITLE}
                                </button>
                            )}
                        </span>
                        {isScrolled && (
                            <Popover>
                                <PopoverTrigger asChild>
                                    <button
                                        type="button"
                                        className="text-[0.65rem] font-bold uppercase tracking-widest px-1.5 py-0.5 rounded border border-amber-500/50 bg-amber-500/15 text-amber-800 dark:bg-amber-500/25 dark:text-amber-200 cursor-pointer hover:bg-amber-500/25 dark:hover:bg-amber-500/35 focus:outline-none focus:ring-2 focus:ring-amber-500/50 shrink-0"
                                        aria-label="Beta version – more info"
                                    >
                                        Beta
                                    </button>
                                </PopoverTrigger>
                                <PopoverContent align="start" className="max-w-[420px] bg-popover text-popover-foreground border-border">
                                    {BETA_DISCLAIMER}
                                </PopoverContent>
                            </Popover>
                        )}
                    </div>
                    {/* Mobile: menu trigger */}
                    <div className="flex-1 flex justify-end md:hidden">
                        <Dialog open={menuOpen} onOpenChange={setMenuOpen}>
                            <DialogTrigger asChild>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-11 w-11 shrink-0"
                                    aria-label="Open menu"
                                >
                                    <HiMenu className="h-6 w-6" />
                                </Button>
                            </DialogTrigger>
                            <DialogContent
                                className="fixed left-0 right-0 top-0 bottom-0 h-full w-full max-w-none translate-x-0 translate-y-0 rounded-none border-0 p-0 gap-0 flex flex-col bg-background"
                                aria-describedby={undefined}
                            >
                                <div className="flex items-center justify-between h-14 px-4 border-b border-border">
                                    <DialogTitle className="text-lg font-semibold">
                                        Menu
                                    </DialogTitle>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-11 w-11"
                                        onClick={() => setMenuOpen(false)}
                                        aria-label="Close menu"
                                    >
                                        <HiX className="h-6 w-6" />
                                    </Button>
                                </div>
                                <nav className="flex-1 overflow-auto py-4 px-4 flex flex-col gap-1">
                                    {NAV_LINKS.map(({ href, label }) => (
                                        <NextLink
                                            key={href}
                                            href={href}
                                            className="block py-3 px-4 rounded-lg text-base font-medium text-foreground hover:bg-muted min-h-[48px] flex items-center"
                                            onClick={() => setMenuOpen(false)}
                                        >
                                            {label}
                                        </NextLink>
                                    ))}
                                    <div className="my-2 h-px bg-border" />
                                    {user ? (
                                        <>
                                            <div className="flex items-center gap-3 py-3 px-4">
                                                {user.preferences.avatar && (
                                                    <PlayerAvatar
                                                        avatar={user.preferences.avatar}
                                                        role={user.role}
                                                        size={40}
                                                        borderSize={2}
                                                    />
                                                )}
                                                <span className="font-medium text-foreground">
                                                    {user.username}
                                                </span>
                                            </div>
                                            <NextLink
                                                href="/Preferences"
                                                className="block py-3 px-4 rounded-lg text-base font-medium text-foreground hover:bg-muted min-h-[48px] flex items-center"
                                                onClick={() => setMenuOpen(false)}
                                            >
                                                Preferences
                                            </NextLink>
                                            {isSuperModRole(user.role) && (
                                                <NextLink
                                                    href="/admin/server-settings"
                                                    className="block py-3 px-4 rounded-lg text-base font-medium text-foreground hover:bg-muted min-h-[48px] flex items-center"
                                                    onClick={() => setMenuOpen(false)}
                                                >
                                                    Server settings
                                                </NextLink>
                                            )}
                                            <button
                                                type="button"
                                                className="w-full text-left py-3 px-4 rounded-lg text-base font-medium text-destructive hover:bg-destructive/10 min-h-[48px] flex items-center"
                                                onClick={() => {
                                                    setMenuOpen(false);
                                                    handleLogout();
                                                }}
                                            >
                                                Log out
                                            </button>
                                        </>
                                    ) : null}
                                    <div className="my-2 h-px bg-border" />
                                    <div className="flex items-center gap-2 pt-2">
                                        <span className="text-sm text-muted-foreground px-4">
                                            Community
                                        </span>
                                    </div>
                                    <div className="flex">
                                        <a
                                            href={DISCORD_LINK}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex items-center gap-2 py-3 px-4 rounded-lg text-foreground hover:bg-muted min-h-[48px] flex-1"
                                        >
                                            <FaDiscord className="w-5 h-5" />
                                            <span>Discord</span>
                                        </a>
                                        <a
                                            href={KOFI_LINK}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex items-center gap-2 py-3 px-4 rounded-lg text-foreground hover:bg-muted min-h-[48px] flex-1"
                                        >
                                            <img
                                                src="/kofi_icon.svg"
                                                alt=""
                                                width={20}
                                                height={20}
                                            />
                                            <span>Ko-fi</span>
                                        </a>
                                    </div>
                                </nav>
                            </DialogContent>
                        </Dialog>
                    </div>

                    {/* Desktop: nav links and user + social */}
                    <nav className="hidden md:flex items-center gap-1 flex-1 justify-center md:justify-end">
                        {NAV_LINKS.map(({ href, label }) => (
                            <NextLink
                                key={href}
                                href={href}
                                className="px-3 py-2 text-sm font-medium text-foreground hover:text-primary rounded-md hover:bg-muted transition-colors"
                            >
                                {label}
                            </NextLink>
                        ))}
                    </nav>
                    <div className="hidden md:flex items-center gap-2">
                        {user && (
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button
                                        variant="ghost"
                                        className="font-medium text-sm text-foreground gap-2 h-9 px-2"
                                    >
                                        {user.preferences.avatar && (
                                            <PlayerAvatar
                                                avatar={user.preferences.avatar}
                                                role={user.role}
                                                size={28}
                                                borderSize={2}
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
            </header>
        </>
    );
};

export default ControlHub;
