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

---

## In progress

- **Phase 2 – Shared components refactor**: Next targets: ErrorModal (shadcn Dialog), remaining Preferences components, other shared (Chat, WelcomePopup, UpdatePopup, PlayerAvatar, etc.).

---

## Next up

1. ErrorModal, ConfirmationDialog → shadcn Dialog / AppDialog.
2. Preferences: full migration of PreferencesComponent and sub-tabs to shadcn primitives.
3. Other shared: Chat, WelcomePopup, UpdatePopup, PlayerAvatar, FormattedText.

---

## Not started

- Phase 3 – Page-level refactors (Home, Lobby, QuickGame, DeckPage, Preferences, Auth, Admin).
- Phase 4 – Global layout, theming, cleanup.
- Phase 5 – Testing, QA, performance.
- Phase 6 – MUI de-scoping (non-Gameboard).
