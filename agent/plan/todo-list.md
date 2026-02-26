# Frontend refactor (MUI → shadcn) – Todo list

Check this file before starting work; update it when completing tasks.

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

---

## In progress

- **Phase 2 – Shared components refactor**: Next targets: StyledTextField/StyledTextarea/GradientBorderButton → AppInput, AppTextarea, AppButton; then Forms, Popups, Preferences, other shared.

---

## Next up

1. StyledTextField, StyledTextarea, GradientBorderButton → AppInput, AppTextarea, AppButton.
2. Forms: QuickGameForm, CreateGameForm, AddDeckDialog.
3. Popups/Modals (non-Gameboard): ErrorModal, BugReportDialog.
4. Preferences components.
5. Other shared: Chat, WelcomePopup, UpdatePopup, PlayerAvatar, etc.

---

## Not started

- Phase 3 – Page-level refactors (Home, Lobby, QuickGame, DeckPage, Preferences, Auth, Admin).
- Phase 4 – Global layout, theming, cleanup.
- Phase 5 – Testing, QA, performance.
- Phase 6 – MUI de-scoping (non-Gameboard).
