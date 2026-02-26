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

---

## In progress

- **Phase 2 – Shared components refactor**: Replace remaining PreferenceButton usages with AppButton (DeckPage, Unimplemented, Terms, TermsAcceptanceModal).

---

## Next up

1. Replace remaining PreferenceButton usages with AppButton (DeckPage, Unimplemented, Terms, TermsAcceptanceModal).

---

## Not started

- Phase 3 – Page-level refactors (Home, Lobby, QuickGame, DeckPage, Preferences, Auth, Admin).
- Phase 4 – Global layout, theming, cleanup.
- Phase 5 – Testing, QA, performance.
- Phase 6 – MUI de-scoping (non-Gameboard).
