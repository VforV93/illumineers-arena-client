# Frontend refactor (MUI → shadcn) – Todo list

Check this file before starting work; update it when completing tasks.

---

### ⚠️ CRITICAL NOTE – STORYBOOK (DO NOT FORGET)

**For every new or refactored component it is mandatory to add a co-located Storybook file** (`*.stories.tsx` or `*.stories.mdx`) in the same folder as the component. **Always check** whether a Storybook story exists for the component; if not, generate it. **Do not consider a task completed until the story has been added.** Storybook is not optional.

---

## Completed

- **Phase 0 – Preparation**: Baseline inventory, shadcn primitives mapping doc (01, 02).
- **Phase 1 – Setup**: Tailwind/shadcn configured; base UI primitives (button, input, textarea, select, checkbox, switch, dialog, card, tabs) and wrappers (AppButton, AppCard, AppCheckbox, AppDialog, AppSelect, AppTabs) with Storybook stories.
- **Phase 2 (partial)**:
  - DropdownMenu primitive added (`src/app/_components/ui/dropdown-menu.tsx`).
  - Popover primitive added (`src/app/_components/ui/popover.tsx`).
  - Shared NextLink (non-MUI) added (`src/app/_components/shared/NextLink/NextLink.tsx`).
  - ControlHub migrated to AppButton, DropdownMenu, Tailwind (no MUI in ControlHub).
  - AppButton updated to forward ref for asChild usage.
  - **Banner** migrated to Tailwind + shadcn Popover (no MUI); Storybook: `Banner.stories.tsx`.
  - **Disclaimer** migrated to Tailwind (no MUI); Storybook: `Disclaimer.stories.tsx`.
  - **WelcomePopup** migrated to AppDialog, AppButton, AppInput, Tailwind (no MUI); Storybook: `WelcomePopup.stories.tsx`.
  - **UpdatePopup** (WhatsNewPopup) migrated to AppDialog, AppButton, Tailwind (no MUI); Storybook: `UpdatePopup.stories.tsx`.
  - **Chat** migrated to AppSelect, AppButton, Tailwind + lucide Send (no MUI); Storybook: `Chat.stories.tsx`.
  - **PlayerAvatar** migrated to Tailwind (no MUI Avatar); optional `sx` and `borderClassName` for compatibility; Storybook: `PlayerAvatar.stories.tsx`.
  - **FormattedText** migrated to Tailwind + optional `className` (no MUI); Storybook: `FormattedText.stories.tsx`.
  - **AppInput** and **AppTextarea** wrappers added with Storybook stories.
  - **QuickGameForm**: migrated to AppSelect, AppButton, Tailwind; StyledTextField (format select) removed.
  - **CreateGameForm**: Format block migrated to AppSelect; submit button to AppButton.
  - **AddDeckDialog**: migrated to AppDialog, AppInput, AppTextarea, AppButton (no MUI dialog/inputs).
  - **FavoriteDeckSelector**: migrated to AppSelect and Tailwind (no MUI).
  - **SetUpCard**: StyledTextField → AppInput.
  - **Unimplemented page**: StyledTextField (set filter + find card) → AppSelect + AppInput.
  - **KeyboardShortcutsTab**: StyledTextField → AppInput.
  - **BugReportDialog**: StyledTextField (multiline) → AppTextarea.
  - **PilePopup**, **DefaultPopup**: GradientBorderButton → AppButton.
  - **DeckPage/page.tsx**: removed unused StyledTextField import (typo fix).
  - **Storybook**: added stories for **FavoriteDeckSelector** (`FavoriteDeckSelector.stories.tsx`) and **AddDeckDialog** (`AddDeckDialog.stories.tsx`).
  - **ErrorModal**: migrated to AppDialog + AppButton (no MUI); Storybook: `ErrorModal.stories.tsx`.
  - **ConfirmationDialog**: migrated to AppDialog + AppButton (no MUI); Storybook: `ConfirmationDialog.stories.tsx`.
  - **Preferences (full migration)**:
    - **PreferencesComponent**: Tailwind + AppButton, lucide X icon (no MUI).
    - **VerticalTabs**: shadcn Tabs (vertical layout), Tailwind (no MUI Tabs/Tab).
    - **Preferences.types**: removed MUI SxProps/Theme from IButtonType.
    - **PreferenceCheckbox**: AppCheckbox (no MUI).
    - **PreferenceOption**: Tailwind + AppCheckbox/StyledMuteButton (no MUI Box/Typography).
    - **StyledMuteButton**, **VolumeSlider**, **CardBack**, **BlockedUser**: Tailwind / native input (no MUI).
    - **KeyboardLayout**: Tailwind + div/span (no MUI Box/Typography).
    - **CurrentGameTab**, **EndGameOptionsQuickMatch**, **EndGameOptionsCustom**: AppButton + Tailwind.
    - **SoundOptionsTab**, **BlockListTab**, **GameOptionsTab**, **CardBacksTab**, **KeyboardShortcutsTab**: AppInput/AppButton/PreferenceOption + Tailwind.
    - **GeneralTab**: AppDialog, AppButton, AppInput, Tailwind (no MUI Dialog/TextField/Button/Tooltip).
    - **BugReport**, **BugReportDialog**: AppDialog, AppButton, AppTextarea (no MUI).
    - Storybook: `PreferencesComponent.stories.tsx`. (BugReportDialog had existing stories.)
  - **PreferenceButton → AppButton**: DeckPage/page.tsx, DeckPage/[DeckId]/page.tsx, Unimplemented/page.tsx, Terms/page.tsx, TermsAcceptanceModal.tsx now use AppButton + lucide ArrowLeft for back actions (no MUI PreferenceButton).
  - **TermsAcceptanceModal**: Migrated to shadcn Dialog, Tailwind, responsive + safe area; stories: `TermsAcceptanceModal.stories.tsx`.
  - **Phase 3 – Terms page**: `Terms/page.tsx` migrated to Tailwind (no MUI Box/Typography/Divider); responsive layout, semantic HTML, `min-h-[100dvh]`; Storybook: `Terms/page.stories.tsx`.
  - **Footer**: No longer fixed/absolute; in document flow (`w-full shrink-0`), always at bottom of content without overlapping; Terms page padding simplified.
  - **Phase 3 – Unimplemented page**: `Unimplemented/page.tsx` migrated to Tailwind (no MUI Box/Card/Typography/Divider); only `PopoverOrigin` type import from MUI for CardPreviewPopover; Storybook: `Unimplemented/page.stories.tsx`.
  - **Phase 3 – Home page**:
    - **Home (`page.tsx`)**: Migrated from MUI Grid/Box to Tailwind; responsive flex layout, semantic sections; Storybook: `page.stories.tsx`.
    - **HomePagePlayMode**: Migrated to AppCard, AppTabs, AppButton, CardContent, Tailwind (no MUI Card/Tabs/Box/Typography/Button); maintenance and tab content (Quick Match, Create Lobby, Test) preserved.
    - **PublicGames**: Migrated to Card/CardContent from AppCard, Tailwind (no MUI Card/Typography/Divider).
    - **NewsColumn**: Migrated to Card/CardContent, Tailwind (no MUI Box/Card/Typography).
    - **GamesInProgress**: Migrated to Tailwind (no MUI Box/Divider/Typography).
    - **NewsItem**: Migrated to semantic `<article>`, `<img>`, Tailwind (no MUI CardMedia/CardContent/Box/Divider/Typography).
    - **JoinableGame**: Migrated to shadcn Popover, AppButton, Tailwind (no MUI Box/Button/Typography/Popover).
  - **Phase 3 – Auth page**:
    - **Auth (`auth/page.tsx`)**: Migrated from MUI Box/Button/CircularProgress to Tailwind; loading state with Loader2; Discord CTA as styled `<a>`; Storybook: `auth/page.stories.tsx`.
    - **Login**: Migrated to Card/CardContent from AppCard, AppButton, Loader2, Tailwind (no MUI Box/Button/Card/CardContent/Typography/CircularProgress); error block and dev buttons preserved.
  - **Phase 3 – Lobby page**:
    - **Lobby (`lobby/page.tsx`)**: Migrated from MUI Grid to Tailwind flex layout; responsive (flex-col on mobile, flex-row on lg); background image preserved; Storybook: `lobby/page.stories.tsx`.
    - **SetUp**: Migrated to shadcn Card/CardContent, Tailwind, semantic button for exit; no MUI; Storybook: `SetUp.stories.tsx`.
    - **SetUpCard**: Migrated to shadcn Card, AppButton, AppCheckbox, AppInput, Tailwind; “Copied!” feedback without MUI Tooltip; FavoriteDeckSelector with className only; Storybook already existed.
    - **Deck**: Migrated to shadcn Card, Tailwind (no MUI Box/Typography); DeckScrollableBox called with `mainContainerClassName` for Tailwind path; Storybook: `Deck.stories.tsx`.
    - **Players**: Migrated to shadcn Card, Tailwind (no MUI Box/Typography/Grid); Storybook: `Players.stories.tsx`.
    - **DeckScrollableBox**: Supports `mainContainerClassName` for Tailwind-only path (used by Lobby/Deck); retains optional `styles.mainContainerStyle` for DeckPage/DeckComponent until those are migrated.
  - **Phase 3 – QuickGame page**:
    - **QuickGame (`quickGame/page.tsx`)**: Migrated from MUI Grid/Box to Tailwind; responsive layout with background image; Storybook: `quickGame/page.stories.tsx`.
    - **SearchingForGame**: Migrated to shadcn Card, Tailwind (no MUI Card/Box/Typography); loader animation preserved; Storybook: `SearchingForGame.stories.tsx`.
    - **FoundGame**: Migrated to shadcn Card, Tailwind (no MUI Card/Box/Typography); player avatars and countdown preserved; Storybook: `FoundGame.stories.tsx`.
  - **Phase 3 – DeckPage**:
    - **DeckPage (`DeckPage/page.tsx`)**: Migrated from MUI Box/Grid/Typography/CircularProgress to Tailwind + shadcn; responsive grid layout; Loader2 for loading state; deck selection and deletion preserved; Storybook: `DeckPage/page.stories.tsx`.
    - **DeckPage detail (`DeckPage/[DeckId]/page.tsx`)**: Migrated from MUI Box/Typography/Grid/useMediaQuery to Tailwind; responsive layout (flex-col on mobile, flex-row on xl); Storybook: `DeckPage/[DeckId]/page.stories.tsx`.
  - **Phase 3 – Admin page**:
    - **Admin (`admin/server-settings/page.tsx`)**: Migrated from MUI Alert/Box/Button/Paper/TextField/Typography to shadcn Card + AppButton + AppInput + Tailwind; alert messages as styled divs; Storybook: `admin/server-settings/page.stories.tsx`.
  - **Phase 4 – Global layout, theming, cleanup**:
    - **AuthGuard**: Migrated from MUI Box/CircularProgress to Tailwind + Loader2 (no MUI); Storybook: `AuthGuard.stories.tsx`.
    - **Preferences page** (`Preferences/page.tsx`): Migrated from MUI Box/Typography to Tailwind.
    - **Unimplemented layout**, **DeckPage layout**: Migrated from MUI Box to Tailwind.
    - **creategame page**: Migrated from MUI Box to Tailwind.
    - **ClientProviders**: Removed global ThemeContextProvider; MUI theme no longer wraps non-Gameboard UI.
    - **ClientLayout**: ThemeContextProvider (MUI) applied only when route is `/GameBoard`; Gameboard is the only subtree using MUI theme.
    - **Theme.context.tsx** and **theme.ts**: Documented as Gameboard-only; architecture doc updated (`agent/docs/04-architecture.md`) with UI stack and component boundaries.
  - **Phase 5 – Testing, QA, performance**:
    - **QA regression checklist**: `agent/plan/03-qa-regression-checklist.md` – manual checklist for Auth, Decks, Lobby/Quick Game, Preferences, Admin, other pages, accessibility/responsiveness, Gameboard sanity.
    - **Automated tests**: Vitest + React Testing Library + jsdom; `vitest.config.ts`, `vitest.setup.ts`; `npm run test` / `npm run test:run`. Minimal smoke test for `AppButton` (`AppButton.test.tsx`). Run `npm install` to install new devDependencies.

---

## In progress

- (none)

---

## Next up

1. Phase 6 – MUI de-scoping (non-Gameboard).

---

## Not started

- Phase 6 – MUI de-scoping (non-Gameboard).
- **Phase 7 – Page review (final step)**: Review all pages one by one to modernize and rethink them; align layout, flows and patterns with desktop and mobile app best practices (touch targets, responsive, visual hierarchy, accessibility, navigation).
