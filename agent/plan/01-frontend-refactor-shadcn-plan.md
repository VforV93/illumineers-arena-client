## Illumineers Arena – Frontend Refactor Plan (MUI → shadcn/ui)

### Scope and Constraints

- **Goal**: Replace MUI as the primary UI library in the frontend (`illumineers-arena-client`) with **shadcn/ui**, and **redesign the overall UI and UX from scratch**, reusing only the current information architecture and content (flows, data, copy) but **not the existing visual style or layout**.
- **Hard constraint**: **Gameboard UI must remain on MUI** for now.
  - Do **not** refactor anything inside `src/app/_components/Gameboard/**` or other Gameboard‑specific files except for shared, non‑visual utilities.
- **Initial focus**: Shared layout/shell, navigation, forms, popups, preferences UI, non‑gameboard pages.

---

### Phase 0 – Preparation and Strategy

1. **Baseline inventory**
   - Map **where MUI is used** across the client:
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

2. **Define shadcn/ui baseline**
   - Decide the **design system baseline**:
     - **Initially use the stock `shadcn/ui` default theme with no or minimal customization**, to get all base components in place quickly.
     - Plan a **later theming phase** where we customize tokens to match Illumineers branding (colors, typography) once the primitives are stable.
     - Keep the existing global font setup from `layout.tsx` / `fonts.ts` unless it conflicts with shadcn defaults.
   - Choose **core primitives** from `shadcn/ui` to standardize on:
     - `Button`, `Input`, `Textarea`, `Select`, `Checkbox`, `Dialog`, `AlertDialog`, `Popover`, `Tabs`, `DropdownMenu`, `Tooltip`, `Card`, `Skeleton`, `Toast`/`Sonner` integration if needed.

3. **Migration strategy**
   - Adopt a **coexistence strategy**:
     - Keep MUI and `shadcn/ui` running in parallel during migration.
     - Introduce a new `ui` layer (e.g. `src/app/_components/ui/**`) where `shadcn/ui` primitives live.
   - Favor **wrapper components**:
     - Define project‑specific wrappers (e.g. `AppButton`, `AppDialog`) around `shadcn` primitives to avoid leaking library details across the codebase.
   - Plan **incremental page‑by‑page refactoring**:
     - Start from low‑risk, high‑reuse components (shared inputs, buttons, popups not used in Gameboard) before touching full pages.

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

Deliverables:
- Short design note under `agent/plan/` describing the selected shadcn primitives and how they map to current MUI patterns.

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

Target: `src/app/_components/_sharedcomponents/**`, **excluding** anything used only by Gameboard visuals.

1. **Navigation / Shell**
   - `ControlHub/ControlHub.tsx`:
     - Replace MUI `Box`, `Button`, `Menu`, etc. with:
       - `AppButton`/`Button`,
       - `DropdownMenu`,
       - flex utilities via Tailwind classes.
     - Keep existing behaviors: navigation, user menu, maintenance alert, social icons, responsive layout.
   - `Banner`, `Disclaimer`:
     - Replace typographic and layout MUI components with `Card`, `AppButton`, `Alert` (if introduced) plus Tailwind classes.

2. **Forms & Inputs**
   - `_styledcomponents/StyledTextField.tsx`, `StyledTextarea.tsx`, `GradientBorderButton.tsx`:
     - Re‑implement as wrappers over `Input`, `Textarea`, `AppButton` + custom styling via Tailwind and CSS variables.
     - Maintain existing props API where possible to minimize callsite changes.
   - `QuickGameForm/QuickGameForm.tsx`, `CreateGameForm/CreateGameForm.tsx`, `DeckPage/AddDeckDialog.tsx`:
     - Replace MUI form controls and dialogs with:
       - shadcn `<Form>` pattern (if adopted) or controlled React components with `Input`, `Select`, `Checkbox`, etc.
       - `Dialog` / `AlertDialog` for modals.

3. **Popups, Prompts, and Modals (non‑Gameboard‑specific)**
   - `Popup/Popup.tsx` and variants (`SelectCardsPopup`, `PilePopup`, `ListOptionPopup`, `DropdownPopup`, `DefaultPopup`, `LeaveGamePopup`):
     - For **popups that are part of the Gameboard experience**, keep as‑is for now.
     - For more generic dialogs (e.g. confirmations, list options used outside Gameboard):
       - Introduce shadcn `Dialog`/`AlertDialog` based versions.
       - Keep `Popup.context` API stable but allow it to choose shadcn‑based implementations for non‑gameboard prompts.
   - `ErrorModal`, `BugReportDialog`, `BugReport`:
     - Migrate to shadcn `Dialog` and `AppButton`, ensure keyboard accessibility (focus trap, escape to close).

4. **Preferences & User Settings**
   - `PreferencesComponent` and `PreferencesSubElementVariants/**`:
     - Replace MUI `Tabs` with shadcn `Tabs`.
     - Replace checkboxes, selects, sliders with `Checkbox`, `Select`, `Slider` equivalents or wrapped primitives.
     - Ensure the data‑fetching logic (React Query hooks) remains unchanged; only swap the view layer.
   - `Preferences/_subComponents/**`:
     - Update `VerticalTabs`, `PreferenceButton`, `PreferenceCheckbox`, etc. to use shadcn primitives and Tailwind styling.

5. **Other shared components**
   - `Chat/Chat.tsx`, `HomescreenWelcome/WelcomePopup.tsx`, `UpdatePopup.tsx`, `PlayerAvatar`, `FavoriteDeckSelector`, `UpgradeButton`, `FormattedText`:
     - Replace structural MUI components (e.g. `Stack`, `Grid`, `Box`, `Typography`) with semantic HTML and Tailwind classes.
     - Use shadcn `Dialog`, `Card`, `Button` where appropriate.

Deliverables:
- Shared components (outside Gameboard visuals) no longer import MUI.
- `Popup.context` supports shadcn‑based dialogs for generic prompts.
- Documentation listing which shared components are now shadcn‑based and which still depend on MUI due to Gameboard.

---

### Phase 3 – Page‑Level Refactors (Non‑Gameboard Pages)

Target: Pages under `src/app/**` that **do not** render the Gameboard, e.g. Home, Lobby, QuickGame, DeckPage, Preferences, Auth, Admin.

1. **Home page**
   - Refactor `HomePage` components:
     - Replace page layout, cards, lists, and CTA buttons with `Card`, `AppButton`, and Tailwind utilities.
     - Maintain feature parity: ongoing games, news, game mode selection.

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
     - Responsive behavior (desktop / tablet / mobile breakpoints).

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

### Work Organization and Milestones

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

