## Reusable Components Structure (Client)

Most reusable components live in `src/app/_components/_sharedcomponents`. Below they are grouped by functional area.

### Navigation / Shell

- **`ControlHub/ControlHub.tsx`**
  - Global user bar (top right) with:
    - quick navigation (`Unimplemented`, `Decks`, `Terms`)
    - player avatar (`PlayerAvatar`)
    - user menu (Preferences, Server settings for super mods, Logout)
    - social icons (Discord, Ko‑Fi)
    - maintenance alert based on `runtimeSettings`.
  - Uses MUI (`Box`, `Button`, `Menu`, etc.) + `date-fns` for date formatting.

- **`Banner/Banner.tsx`**, **`Disclaimer/Disclaimer.tsx`**
  - Informational components used on the home/layout with static messaging and consistent styling.

### Cards & Game UI

- **`Cards` directory**
  - **`GameCard.tsx`**: visual representation of a card in lists/grids.
  - **`PreviewCard.tsx`, `PreviewCardWithVariant.tsx`, `CardPreviewPopover.tsx`**:
    - hover/click previews of cards with variants, popover‑style details.
  - **`CardTypes.ts`**: shared TypeScript types for cards.
  - **`StrengthIcon.tsx`, `WillpowerIcon.tsx`, `WillpowerBuffIcon.tsx`, `Keywords.tsx`**:
    - icons and badges for card attributes.
  - **`UnderCardsIndicator.tsx`**: visual indicator for cards “under” other cards.
  - **`CardValueAdjuster.tsx`**: UI for adjusting values (e.g. distributing damage/resources).
  - **`HoloStyle.ts`**: visual “holo” effect styling for cards.
  - **`cardUtils.tsx`, `index.ts`**: helpers and re‑exports for the cards module.

### Popups, Prompts and Modals

- **`Popup/Popup.tsx`, `Popup.types.ts`, `Popup.styles.ts`**
  - Generic popup component controlled via `Popup.context`.
  - Supports multiple variants via `source` and `promptType`.

- **`Popup/PopupVariant/*.tsx`**
  - **`SelectCardsPopup`**: select cards from a list (hand, discard, etc.).
  - **`PilePopup`**: visualizes a pile (e.g. discard pile).
  - **`ListOptionPopup`**: list of buttons/actions.
  - **`DropdownPopup`**: dropdown options for prompts.
  - **`DefaultPopup`**: generic popup with title and buttons.
  - **`LeaveGamePopup`**: confirmation popup for leaving a game/lobby.

- **Other modal components**
  - **`Error/ErrorModal.tsx`**: standardized global error modal.
  - **`Preferences/_subComponents/BugReportDialog.tsx`**, `BugReport.tsx`: UI for bug report submission.

### Preferences & User Settings

- **`Preferences/PreferencesComponent.tsx`**
  - Main entry for the `Preferences` page, orchestrating tabs and sub‑components.

- **`Preferences/PreferencesSubElementVariants/*.tsx`**
  - **`GeneralTab`**: general settings.
  - **`CardBacksTab`**: cardback selection (integrated with backend `/change-cardback`).
  - **`BlockListTab`**: block list / moderation management.
  - **`SoundOptionsTab`**: sound settings.
  - **`CurrentGameTab`**: settings related to the current game.
  - **`KeyboardShortcutsTab`**: keyboard shortcuts listing/configuration.

- **`Preferences/_subComponents/*.tsx`**
  - Atomic reusable components within Preferences tabs:
    - `VerticalTabs`, `PreferenceButton`, `PreferenceCheckbox`, `PreferenceOption`
    - `VolumeSlider`, `StyledMuteButton`
    - `EndGameOptionsQuickMatch`, `EndGameOptionsCustom`

### Forms & Inputs

- **`_styledcomponents/StyledTextField.tsx`, `StyledTextarea.tsx`, `GradientBorderButton.tsx`**
  - MUI wrappers with custom styling consistent with the site’s look and feel.

- **`QuickGameForm/QuickGameForm.tsx`**
  - Reusable form for creating a quick match (matchmaking).

- **`CreateGameForm/CreateGameForm.tsx`**
  - Full form for creating custom lobbies.

- **`DeckPage/AddDeckDialog.tsx`**
  - Dialog for creating a new deck from the deck UI.

### Chat & Social

- **`Chat/Chat.tsx`, `ChatTypes.ts`**
  - Reusable chat module with separated typing.

- **`HomescreenWelcome/WelcomePopup.tsx`, `UpdatePopup.tsx`**
  - Welcome/update popups shown on home load (driven by user preferences).

### Avatars & Deck helpers

- **`PlayerAvatar/PlayerAvatar.tsx`, `index.ts`**
  - Player avatar component with role, border, and size options.

- **`FavoriteDeckSelector/FavoriteDeckSelector.tsx`, `index.ts`**
  - Reusable favorite deck selector component.

### Other shared components

- **`UpgradeButton.tsx`**
  - Call‑to‑action button (e.g. towards premium/donation/support flows).

- **`FormattedText.tsx`**
  - Wrapper for formatted text (likely integrates `html-react-parser`).

These components are designed to be:
- **feature‑agnostic** where possible (inputs, generic popups, avatar, card UI),
- reused across multiple pages (Home, Lobby, GameBoard, DeckPage, Preferences).

