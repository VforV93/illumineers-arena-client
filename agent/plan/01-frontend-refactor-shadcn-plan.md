## Illumineers Arena – Frontend Refactor Plan (MUI → shadcn/ui)

---

### ⚠️ CRITICAL NOTE – STORYBOOK (DO NOT FORGET)

- **For every new or refactored component** (UI primitive, `App*` wrapper, shared component) **it is mandatory** to add a co-located Storybook file: `*.stories.tsx` (or `*.stories.mdx`) in the same folder as the component.
- **Always check** whether a Storybook story file exists for the component; if not, generate it before considering the task done.
- **Do not consider a task completed** until the story documenting the component’s states and usage has been added (and committed).
- If the plan does not mention it explicitly for a given component, **add it anyway** to the task checklist. **Storybook is not optional.**

---

### Core principle: DO NOT base on the old UI

- **Do not replicate the existing UI.** The goal is to **fully detach** from how things were done before and **rebuild from scratch** anything that is not strictly functional.
- **Only keep what is “functional”**:
  - **Flows** (e.g. login → lobby → game; deck creation; saved preferences).
  - **Data and APIs** (same endpoints, same contexts, same data shown where needed).
  - **Behaviours** (e.g. logout, leave lobby, save preferences, validation).
- **Everything else must be redesigned from scratch**:
  - Layout, element placement, visual hierarchy.
  - Visual style (colors, type, borders, shadows, transparencies).
  - Components and UI patterns are chosen for the **new** design, not as 1:1 replacements of MUI.
- The existing codebase inventory is **only** used to know **where** to re‑implement which features. It is **not** a design reference for the new UI.

**What “redesign” means in practice**

- **Do not** reuse the previous layout or structure (e.g. same bar in the same corner, same order of elements, same “pill” or “strip” look). Treat the old UI as irrelevant for how the new one should look and behave.
- **Rethink from scratch**: decide how the feature should be presented in the **new** UI (e.g. full-width header, bottom nav on mobile, drawer menu, different grouping of actions). Choose layout and patterns that fit the new design system and work well on **all** screen sizes.
- **Responsive and mobile are required**: every refactored or new component **must** be responsive (e.g. Tailwind breakpoints `sm`, `md`, `lg`) and **must** support mobile: touch-friendly targets (e.g. min 44px), readable text, layout that adapts (e.g. hamburger + overlay/sheet on small screens, horizontal bar on larger). Do not deliver a component that only works on desktop.

---

### Scope and Constraints

- **Goal**: Replace MUI with **shadcn/ui** (and Tailwind) for everything that is not Gameboard, and **redesign UI and UX from scratch**; reuse only the flows, data and behaviours that are needed, **not** the current style or layout.
- **Hard constraint**: **Gameboard UI remains on MUI** for now.
  - Do not refactor anything inside `src/app/_components/Gameboard/**` (except shared, non‑visual utilities).
- **Initial focus**: Shared shell/layout, navigation, forms, popups, preferences, non‑Gameboard pages.

---

### Task tracking and todo list

- **Before starting work**: Always **check the todo list file** (e.g. `agent/plan/todo-list.md` or equivalent under `agent/plan/`) before beginning any task. Use it to see what is already done, what is in progress, and what is next, so that work stays aligned with the plan and nothing is duplicated or skipped.
- **When a task is completed**: **Add the completed task to the todo list file** every time you finish a task (e.g. mark it as done, or append it to a “Completed” section). Keep the todo list up to date so that progress is visible and the next session can resume from an accurate state.

---

### Project reference and documentation

- As a **project reference**, always check the documentation in the folder **`agent/docs`** (relative to the client root: `illumineers-arena-client/agent/docs`). Use it for context, architecture decisions, and conventions when working on refactor tasks.

---

### Phase 0 – Preparation and Strategy

1. **Baseline inventory (only to locate where functionality lives)**
   - The inventory is **only** used to see in which files/pages functionality needs to be re‑implemented. It does **not** define how the new UI should look.
   - Map **where** MUI is used in the client:
     - Global theme and providers: `src/app/_theme/theme.ts`, `ClientLayout.tsx`, `ClientProviders`.
     - Shared components: `src/app/_components/_sharedcomponents/**` (e.g. `ControlHub`, `Popup`, styled inputs, dialogs).
     - Feature pages: Home, Lobby, QuickGame, DeckPage, Preferences, Auth, Admin, etc.
     - Gameboard components (to be left as‑is).
   - Classify components by **type**:
     - Shell / layout, navigation, forms, inputs, popups/modals, tables/lists, typography, buttons, miscellaneous.

   **Current codebase baseline (2026‑02‑19)**

   - **Global theme / layout / providers**
     - `src/app/_theme/theme.ts`
     - `src/app/_theme/themeTypes.ts`
     - `src/app/_contexts/Theme.context.tsx`
     - `src/app/page.tsx`
     - `src/app/DeckPage/layout.tsx`
     - `src/app/Unimplemented/layout.tsx`
   - **Navigation / shell**
     - `src/app/_components/_sharedcomponents/ControlHub/ControlHub.tsx`
     - `src/app/_components/_sharedcomponents/ControlHub/_subcomponents/NextLinkMui/NextLinkMui.tsx`
     - `src/app/Navigation/NavBar.tsx`
     - Home‑related shells: `src/app/_components/HomePage/HomePagePlayMode.tsx`, `GamesInProgress.tsx`, `PublicGames.tsx`, `News.tsx`, `NewsItem.tsx`, `PublicMatch.tsx`, `JoinableGame.tsx`, `GameInProgressPlayer.tsx`, `Hexagon.tsx`
   - **Pages using MUI directly (non‑Gameboard)**
     - `src/app/auth/page.tsx`
     - `src/app/lobby/page.tsx`
     - `src/app/DeckPage/page.tsx`
     - `src/app/DeckPage/[DeckId]/page.tsx`
     - `src/app/quickGame/page.tsx`
     - `src/app/admin/server-settings/page.tsx`
     - `src/app/Unimplemented/page.tsx`
     - `src/app/Terms/page.tsx`
     - `src/app/Preferences/page.tsx`
     - `src/app/creategame/page.tsx`
   - **Shared layout / information components**
     - `src/app/_components/_sharedcomponents/Banner/Banner.tsx`
     - `src/app/_components/_sharedcomponents/Disclaimer/Disclaimer.tsx`
     - `src/app/_components/_sharedcomponents/Error/ErrorModal.tsx`
     - `src/app/_components/_sharedcomponents/HomescreenWelcome/WelcomePopup.tsx`
     - `src/app/_components/_sharedcomponents/HomescreenWelcome/UpdatePopup.tsx`
     - `src/app/_components/Terms/TermsContent.tsx`
     - `src/app/_components/Terms/TermsAcceptanceModal.tsx`
   - **Forms, inputs, and dialogs (non‑Gameboard)**
     - Styled primitives:
       - `src/app/_components/_sharedcomponents/_styledcomponents/StyledTextField.tsx`
       - `src/app/_components/_sharedcomponents/_styledcomponents/StyledTextarea.tsx`
       - `src/app/_components/_sharedcomponents/_styledcomponents/GradientBorderButton.tsx`
     - Auth:
       - `src/app/_components/Auth/Login/Login.tsx`
       - `src/app/_components/Auth/AuthGuard.tsx`
     - Quick game / lobby:
       - `src/app/_components/_sharedcomponents/QuickGameForm/QuickGameForm.tsx`
       - `src/app/_components/_sharedcomponents/CreateGameForm/CreateGameForm.tsx`
       - `src/app/_components/QuickGame/SearchingForGame/SearchingForGame.tsx`
       - `src/app/_components/QuickGame/FoundGame/FoundGame.tsx`
       - `src/app/_components/Lobby/SetUp/SetUp.tsx`
       - `src/app/_components/Lobby/_subcomponents/SetUpCard/SetUpCard.tsx`
       - `src/app/_components/Lobby/Deck/Deck.tsx`
       - `src/app/_components/Lobby/Players/Players.tsx`
     - Decks:
       - `src/app/_components/DeckPage/DeckComponent/DeckComponent.tsx`
       - `src/app/_components/DeckPage/DeckComponent/AnimatedStatsTable.tsx`
       - `src/app/_components/DeckPage/DeckComponent/DeckScrollableBox.tsx`
       - `src/app/_components/DeckPage/DeckComponent/PercentageCircle.tsx`
       - `src/app/_components/_sharedcomponents/DeckPage/AddDeckDialog.tsx`
       - `src/app/_components/_sharedcomponents/DeckPage/ConfirmationDialog.tsx`
       - `src/app/_components/_sharedcomponents/FavoriteDeckSelector/FavoriteDeckSelector.tsx`
       - `src/app/_components/_sharedcomponents/UpgradeButton.tsx`
   - **Preferences and user settings**
     - Container and main tabs:
       - `src/app/_components/_sharedcomponents/Preferences/PreferencesComponent.tsx`
       - `src/app/_components/_sharedcomponents/Preferences/Preferences.types.ts`
       - `src/app/_components/_sharedcomponents/Preferences/PreferencesSubElementVariants/GeneralTab.tsx`
       - `CardBacksTab.tsx`, `BlockListTab.tsx`, `KeyboardShortcutsTab.tsx`, `GameOptionsTab.tsx`, `SoundOptionsTab.tsx`, `CurrentGameTab.tsx`
     - Subcomponents:
       - `src/app/_components/_sharedcomponents/Preferences/_subComponents/VerticalTabs.tsx`
       - `PreferenceButton.tsx`, `PreferenceCheckbox.tsx`, `PreferenceOption.tsx`
       - `CardBack.tsx`, `KeyboardLayout.tsx`, `BlockedUser.tsx`
       - `StyledMuteButton.tsx`, `VolumeSlider.tsx`
       - `EndGameOptionsQuickMatch.tsx`, `EndGameOptionsCustom.tsx`
       - `BugReportDialog.tsx`, `BugReport.tsx`
   - **Shared popups and overlays (partially Gameboard‑related)**
     - Generic popup infrastructure:
       - `src/app/_components/_sharedcomponents/Popup/Popup.tsx`
       - Popup variants: `SelectCardsPopup.tsx`, `PilePopup.tsx`, `ListOptionPopup.tsx`, `DropdownPopup.tsx`, `DefaultPopup.tsx`, `LeaveGamePopup.tsx`
     - Error and bug reporting:
       - `src/app/_components/_sharedcomponents/Error/ErrorModal.tsx`
       - `src/app/_components/_sharedcomponents/Preferences/_subComponents/BugReportDialog.tsx`
   - **Shared cards / visual elements (used inside and outside Gameboard)**
     - `src/app/_components/_sharedcomponents/Cards/GameCard.tsx`
     - `CardPreviewPopover.tsx`, `CardValueAdjuster.tsx`, `PreviewCardWithVariant.tsx`
     - Icons and indicators: `StrengthIcon.tsx`, `WillpowerIcon.tsx`, `StrengthBuffIcon.tsx`, `WillpowerBuffIcon.tsx`, `LocationMoveCostIcon.tsx`, `UnderCardsIndicator.tsx`
     - `BlackTooltip.tsx`, `HoloStyle.ts`
     - `src/app/_hooks/useCardPreview.ts`
   - **Chat and social**
     - `src/app/_components/_sharedcomponents/Chat/Chat.tsx`
     - `src/app/_components/Gameboard/_subcomponents/Overlays/ChatDrawer/ChatDrawer.tsx`
     - `src/app/_components/_sharedcomponents/PlayerAvatar/PlayerAvatar.tsx`
     - `src/app/_components/_sharedcomponents/customIcons/swuDeckIcon.tsx`
   - **Gameboard‑specific (to keep on MUI for now)**
     - Page/layout:
       - `src/app/GameBoard/page.tsx`
     - Core board and player areas:
       - `src/app/_components/Gameboard/Board/Board.tsx`
       - `PlayerGrid.tsx`, `PlayerCardTray.tsx`, `OpponentCardTray.tsx`
       - `PlayerTray` subcomponents: `CardActionTray.tsx`, `PlayerHand.tsx`, `DeckDiscard.tsx`, `Inkwell.tsx`
     - Overlays and animations:
       - `src/app/_components/Gameboard/_subcomponents/MessageBox.tsx`
       - `L oreCounter.tsx`, `Animation/ActionAnimation.tsx`, `Animation/MusicalNotesAnimation.tsx`
       - `BreakpointOverlay.tsx`, `useBreakpointName.tsx`
       - `Overlays/ChatDrawer/ChatDrawer.tsx`
   - **Utilities and hooks touching MUI**
     - `src/app/_utils/useScreenOrientation.ts`
     - `src/app/_components/_sharedcomponents/Preferences/_subComponents/KeyboardLayout.tsx`
   - **Package level**
     - `package.json` and `package-lock.json` include `@mui/material` and related packages.

2. **Define shadcn/ui baseline (for the new UI, not to “copy” the old one)**
   - Define the **design system** for the **new** interface:
     - Use the default `shadcn/ui` look (or a custom theme) based on **new** design decisions, not to replicate the existing UI.
     - Later, customize tokens (colors, typography) for Illumineers branding once primitives are stable.
   - Choose shadcn **primitives** as the base for the new UI:
     - `Button`, `Input`, `Textarea`, `Select`, `Checkbox`, `Dialog`, `AlertDialog`, `Popover`, `Tabs`, `DropdownMenu`, `Tooltip`, `Card`, `Skeleton`, `Toast`/`Sonner` integration if needed.

3. **Migration strategy**
   - **Coexistence** during transition: MUI and shadcn/Tailwind run in parallel; the new UI layer lives in `src/app/_components/ui/**`.
   - Use **wrappers** (`AppButton`, `AppDialog`, etc.) so shadcn details are not exposed across the app.
   - **Incremental refactor**: re‑implement flows and screens **with the new UI** (new layout, new style), starting from shell, forms, and non‑Gameboard pages. Do **not** visually migrate the old UI; **redesign** it.

   **Component & Storybook folder structure convention**

   - **UI primitives and wrappers**
     - All new shadcn‑based primitives and wrappers live under:  
       - `src/app/_components/ui/**`
     - Recommended per‑component structure:
       - `src/app/_components/ui/AppButton/AppButton.tsx` – component implementation
       - `src/app/_components/ui/AppButton/AppButton.stories.tsx` – Storybook stories
       - `src/app/_components/ui/AppButton/index.ts` – optional barrel export
     - For shared, non‑UI‑specific components (e.g. layout helpers), mirror the same pattern under:
       - `src/app/_components/shared/<ComponentName>/<ComponentName>.tsx`
       - `src/app/_components/shared/<ComponentName>/<ComponentName>.stories.tsx`
   - **Storybook discovery**
     - Story files follow the pattern `*.stories.@(ts|tsx|mdx)` and are co‑located with the component they document.
     - Complex components (e.g. `Preferences`, `Popup` variants) may group sub‑stories in the same folder, but still under the main component directory.
  - **Rule: always add a Storybook story**
    - For **every** refactored or new component (UI primitive, wrapper, or shared component), **always** add a co‑located `*.stories.tsx` (or `*.stories.mdx`) that documents the component’s states and usage. **Always check** whether a story file already exists; if not, generate it. Consider this a mandatory step before marking the task done; if the plan does not mention it explicitly for a given component, add it to the checklist for that task.

Deliverables:
- Note under `agent/plan/` describing the shadcn primitives selected for the **new** UI (not a “mapping” from the old one).

---

### Phase 1 – shadcn/ui Setup and Design System Alignment

1. **Install and configure shadcn/ui**
   - Add dependencies:
     - `shadcn/ui` CLI.
     - `tailwindcss`, `postcss`, `autoprefixer` (if not already present).
   - Configure Tailwind and `shadcn/ui` according to the official docs (`https://ui.shadcn.com/`):
     - Tailwind config with `app` directory support.
     - Global styles in `globals.css` (or equivalent).
     - `cn` utility and base `ThemeProvider` (if using shadcn’s theme toggling).

2. **Global theme and tokens – deferred customization**
   - **Initial pass**:
     - Keep **shadcn default tokens and styles** as-is (colors, radii, typography scale) to simplify setup.
     - Only adjust what is strictly necessary for readability or brand conflicts (e.g. font family hook-up, base background color).
   - **Color and contrast** (apply in all phases):
     - Pay close attention to **background and text color compatibility**: ensure that every combination of background and foreground (text) used in the UI has sufficient contrast and is readable.
     - When introducing or overriding colors (e.g. custom surfaces, cards, buttons, overlays), always pair them with a compatible text color (e.g. use semantic tokens like `text-foreground` / `text-muted-foreground` on `bg-background` / `bg-card`, or ensure custom pairs meet accessibility contrast guidelines).
     - Avoid ad-hoc color values that might clash when themes (e.g. light/dark) or future token overrides change; prefer theme tokens so background and text stay in sync.
   - **Later pass (after base migration)**:
     - Map **current MUI theme** to Tailwind/shadcn tokens:
       - Primary / secondary colors → Tailwind color palette and `shadcn` `--primary`, `--secondary`, `--accent`.
       - Background / surface colors, borders, focus states, disabled states.
       - Typography scale and font families.
     - Document **design decisions**:
       - Which MUI theme values are kept or changed.
       - Approximate mapping between MUI variants (e.g. `contained`, `outlined`) and shadcn variants.

3. **Create base UI primitives**
   - Generate shadcn components into `src/app/_components/ui/**` (or `src/components/ui/**`):
     - `button`, `input`, `textarea`, `select`, `checkbox`, `switch`, `dialog`, `alert-dialog`, `popover`, `tabs`, `dropdown-menu`, `tooltip`, `card`.
   - Add **project‑specific wrappers**:
     - Example: `AppButton` with variants like `primary`, `secondary`, `danger`, matching current look of main buttons.
     - Example: `AppDialog` with standardized header/footer areas and backdrop behavior.

Deliverables:
- Tailwind and shadcn setup committed.
- `ui` primitives directory implemented and documented, using **default shadcn styles**.
- Markdown doc describing (a) how to add new UI primitives now, and (b) a plan for future token mapping/custom theming once the migration is stable.

---

### Phase 2 – Shared Components Refactor (Non‑Gameboard)

Target: `src/app/_components/_sharedcomponents/**`, excluding anything that is Gameboard‑only.

- **Do not** copy the old layout/style. Redesign with shadcn/Tailwind; **only** keep behaviours and functionality (navigation, user menu, maintenance alert, social links, etc.).

1. **Navigation / Shell**
   - `ControlHub`: re‑implement with a **new** layout and structure (e.g. full-width header, mobile menu drawer/sheet, desktop nav + user dropdown). Same **behaviour** (links, user menu, maintenance, social), **new** UI: responsive, mobile-first (e.g. hamburger + full-screen or sheet menu on small screens).
   - `Banner`, `Disclaimer`: redesign with `Card`, `AppButton`, `Alert` (if introduced), Tailwind; keep only the message and required actions; ensure responsive and readable on mobile.

2. **Forms & Inputs**
   - Do **not** “replace” StyledTextField/StyledTextarea/GradientBorderButton with visual equivalents: **redesign** forms and inputs with `Input`, `Textarea`, `AppButton` and Tailwind according to the new design.
   - Forms (QuickGameForm, CreateGameForm, AddDeckDialog, etc.): same **data and flows** (submit, validation, API), **new** structure and style with `Input`, `Select`, `Checkbox`, `Dialog`/`AlertDialog`.

3. **Popups, Prompts, and Modals (non‑Gameboard‑specific)**
   - `Popup/Popup.tsx` and variants (`SelectCardsPopup`, `PilePopup`, `ListOptionPopup`, `DropdownPopup`, `DefaultPopup`, `LeaveGamePopup`):
     - For **popups that are part of the Gameboard experience**, keep as‑is for now.
     - For more generic dialogs (e.g. confirmations, list options used outside Gameboard):
       - Introduce shadcn `Dialog`/`AlertDialog` based versions.
       - Keep `Popup.context` API stable but allow it to choose shadcn‑based implementations for non‑gameboard prompts.
   - `ErrorModal`, `BugReportDialog`, `BugReport`:
     - Migrate to shadcn `Dialog` and `AppButton`, ensure keyboard accessibility (focus trap, escape to close).

4. **Preferences & User Settings**
   - Keep the same **logic** (React Query, save, data) but **new** organisation and style (tabs, checkboxes, select, slider) with shadcn primitives and Tailwind. Do not replicate the current layout/visuals.

5. **Other shared components**
   - Chat, WelcomePopup, UpdatePopup, PlayerAvatar, FavoriteDeckSelector, UpgradeButton, FormattedText: **redesign** with semantic HTML, Tailwind, `Dialog`, `Card`, `Button` according to the new UI; only keep behaviours and data.

Deliverables:
- Shared components (outside Gameboard visuals) no longer import MUI.
- `Popup.context` supports shadcn‑based dialogs for generic prompts.
- Documentation listing which shared components are now shadcn‑based and which still depend on MUI due to Gameboard.

---

### Phase 3 – Page‑Level Refactors (Non‑Gameboard Pages)

Target: pages under `src/app/**` that **do not** render the Gameboard (Home, Lobby, QuickGame, DeckPage, Preferences, Auth, Admin).

- **Redesign** pages with the new UI (shadcn/Tailwind), **do not** replicate existing layout or look. Keep **only** functional parity (same flows and data). Every page **must** be responsive and usable on mobile.

1. **Home page**
   - Re‑implement layout and components with `Card`, `AppButton`, Tailwind. Same **features** (ongoing games, news, mode selection), **new** look and structure.

2. **Lobby / QuickGame / Create Game**
   - Migrate UI for:
     - lobby creation and configuration,
     - queue entry and state,
     - lobby lists and player info.
   - Use shadcn `Tabs`, `Card`, `Button`, and `Dialog` for flows like “Leave lobby?”, “Confirm deck selection”.

3. **DeckPage**
   - Update deck list/grid, deck detail panels, and dialogs to shadcn primitives.
   - Ensure interactions with server (deck CRUD, validation messages) remain unchanged.

4. **Preferences, Terms, Unimplemented, Admin/Server Settings**
   - Rebuild layouts using shadcn and Tailwind:
     - Settings panels, forms, toggles, tables/lists.
     - Use `Switch`, `Checkbox`, `Input`, `Select`, `Tabs`, etc.

5. **Auth**
   - Update `auth/page.tsx` to use shadcn components (inputs, buttons, alerts).
   - Ensure that any error or success messaging uses consistent shadcn alert/toast styles.

Deliverables:
- All non‑Gameboard pages import shadcn/Tailwind primitives instead of MUI.
- Visual regression sanity checks done for main flows (login, deck management, lobby creation, quick game).

---

### Phase 4 – Global Layout, Theming, and Cleanup

1. **Client layout and providers**
   - Update `ClientLayout.tsx` and `ClientProviders`:
     - Remove MUI `ThemeProvider` for non‑Gameboard UI.
     - Wrap app in shadcn/Tailwind `ThemeProvider` (if using dark/light switch) or rely on Tailwind classes.
     - Keep Gameboard components wrapped with any necessary MUI theme context (either globally or in a Gameboard‑specific subtree).

2. **Theme and styling cleanup**
   - Remove unused MUI theme definitions from `theme.ts`, or split into:
     - `mui-gameboard-theme.ts` for Gameboard,
     - shadcn/Tailwind tokens for the rest.
   - Consolidate color and spacing utilities so that new development uses Tailwind + shadcn tokens only.

3. **Component library boundaries**
   - Clearly mark:
     - `ui/` (shadcn primitives),
     - `gameboard-mui/` (MUI‑based Gameboard components),
     - `shared/` (library of agnostic components that may use either stack based on context).
   - Update documentation so new features avoid introducing fresh MUI usage outside Gameboard.

Deliverables:
- Layout and providers refactored to prioritize shadcn/Tailwind.
- MUI theming retained only where strictly needed for Gameboard.
- Updated architecture docs in `agent/docs` referencing the new UI stack split.

---

### Phase 5 – Testing, QA, and Performance Checks

1. **Automated tests**
   - Ensure existing tests (unit/integration, if present on the client) are updated to account for DOM structure changes.
   - Add tests for critical flows where UI restructuring was significant (login, deck CRUD, lobby creation, join/leave/requeue).

2. **Manual QA checklist**
   - Create a regression checklist:
     - Auth: login/logout, session persistence.
     - Decks: list, create, edit, delete, favorite, validation errors.
     - Lobby/QuickGame: create, join, leave, requeue, error states (maintenance, max games).
     - Preferences: all tabs, saving and loading preferences, keyboard shortcuts view.
     - Admin/Server Settings: modify runtime settings and verify they propagate (e.g. maintenance alerts in `ControlHub`).
   - Verify:
     - Accessibility basics (focus order, keyboard navigation, contrast).
     - **Color compatibility**: background and text color pairs are compatible and readable across all refactored screens (light/dark if applicable); no low-contrast or clashing combinations.
     - **Responsive behaviour and mobile**: layout and interactions work at desktop, tablet, and mobile breakpoints; touch targets are adequate (e.g. ≥ 44px where appropriate); no desktop-only layouts that break on small screens.

3. **Performance review**
   - Compare bundle size / Lighthouse metrics before vs after:
     - Ensure no major regressions.
     - Confirm tree‑shaking of unused shadcn components.

Deliverables:
- QA checklist document under `agent/plan/`.
- Minimal automated test coverage for critical UI flows.

---

### Phase 6 – Final MUI De‑scoping (Non‑Gameboard)

1. **Dependency cleanup**
   - Remove MUI packages from the client package.json when:
     - All non‑Gameboard components have been migrated, and
     - Gameboard uses either a separate MUI bundle or is clearly isolated.
   - If Gameboard still depends heavily on MUI:
     - Keep MUI as a dependency but ensure:
       - Only Gameboard‑related paths import it.
       - Tree‑shaking and code‑splitting limit its impact on non‑Gameboard routes.

2. **Codebase hygiene**
   - Search for residual MUI imports in non‑Gameboard areas and remove/refactor them.
   - Standardize new component development guidelines:
     - New shared components must be built on top of shadcn/Tailwind primitives.
     - Gameboard work continues to use MUI until a dedicated refactor is planned.

3. **Future work note: Gameboard migration**
   - Capture a separate, dedicated plan (not part of this refactor) for:
     - Either migrating Gameboard off MUI onto shadcn/Tailwind, or
     - Keeping Gameboard as a “legacy” MUI island with clear boundaries.
   - List risks and prerequisites (e.g. ensuring complex animations, drag‑and‑drop, and prompt overlays are supported).

Deliverables:
- MUI usage fully removed outside Gameboard scope.
- Updated documentation describing:
  - How to create new UI pieces with shadcn.
  - Where and why MUI still exists (Gameboard only).

---

### Phase 7 – Page review (final step)

**Goal**: Review all pages one by one to modernize and rethink them after the UI migration.

- Go through each page (Home, Lobby, QuickGame, DeckPage, Preferences, Auth, Admin, Terms, Unimplemented, etc.).
- For each: assess layout, flows, visual hierarchy and alignment with **desktop and mobile app best practices**:
  - Adequate touch targets (e.g. ≥ 44px), responsive layout, clear navigation.
  - Accessibility (focus, contrast, labels).
  - Patterns consistent with desktop/mobile guidelines and the design system.
- Document and apply modernization changes where needed.

---

### Work Organization and Milestones

- **Todo list**: Maintain a todo list file under `agent/plan/` (e.g. `todo-list.md`). Check it before starting tasks; update it whenever a task is completed.
- **Milestone 1 – Setup**
  - shadcn/Tailwind installed and configured.
  - Base UI primitives created.
  - For each new UI component (primitive or wrapper), a corresponding Storybook story file (`*.stories.tsx` or `*.stories.mdx`) is created under `src/**` to document its states and usage.
- **Milestone 2 – Shared UI migration**
  - Most `_sharedcomponents` (non‑Gameboard) migrated to shadcn.
- **Milestone 3 – Page migrations**
  - All non‑Gameboard pages migrated to shadcn.
- **Milestone 4 – Layout & cleanup**
  - Layout/providers updated, MUI isolated to Gameboard.
- **Milestone 5 – QA and stabilization**
  - Regression testing completed, docs updated.

