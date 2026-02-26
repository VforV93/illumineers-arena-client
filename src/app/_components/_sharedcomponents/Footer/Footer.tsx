import NextLink from '@/app/_components/shared/NextLink/NextLink';
import {
    DISCLAIMER,
    DISCORD_LINK,
    KOFI_LINK,
    TITLE_LOWER,
} from '@/app/_utils/commonStrings';
import { FaDiscord } from 'react-icons/fa';

const Separator: React.FC = () => (
    <span className="mx-1 text-foreground/40 select-none" aria-hidden>
        ·
    </span>
);

/**
 * Classic app footer: links (Terms, Discord, Ko-fi) and legal disclaimer.
 * In document flow (not fixed/absolute): always at the bottom of page content, never overlaps.
 */
const Footer: React.FC = () => (
    <footer
        className="w-full shrink-0 border-t border-border bg-background/70 backdrop-blur-md supports-[backdrop-filter]:bg-background/30 py-4 px-4 md:py-5 md:px-6"
        role="contentinfo"
    >
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-3 text-center sm:flex-row sm:flex-wrap sm:justify-between sm:gap-4 sm:text-left">
            <nav
                className="flex flex-wrap items-center justify-center gap-x-1 gap-y-1 sm:justify-start"
                aria-label="Footer"
            >
                <NextLink
                    href="/Terms"
                    className="text-sm text-foreground/90 underline-offset-4 hover:underline"
                >
                    Terms
                </NextLink>
                <Separator />
                <a
                    href={DISCORD_LINK}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm text-foreground/90 underline-offset-4 hover:underline hover:text-foreground"
                >
                    <FaDiscord className="h-4 w-4 shrink-0" aria-hidden />
                    Discord
                </a>
                <Separator />
                <a
                    href={KOFI_LINK}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm text-foreground/90 underline-offset-4 hover:underline hover:text-foreground"
                >
                    <img
                        src="/kofi_icon.svg"
                        alt=""
                        width={16}
                        height={16}
                        className="h-4 w-4 shrink-0"
                        aria-hidden
                    />
                    Ko-fi
                </a>
            </nav>
            <p className="text-xs text-foreground/90 max-w-xl">
                {DISCLAIMER}
            </p>
        </div>
        <p className="mt-2 text-center text-xs text-foreground/80">
            © {new Date().getFullYear()} {TITLE_LOWER}. Fan-made project.
        </p>
    </footer>
);

export default Footer;
