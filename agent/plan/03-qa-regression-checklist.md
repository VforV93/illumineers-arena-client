# QA regression checklist – Frontend refactor (MUI → shadcn)

Use this checklist after UI changes to verify main flows and accessibility. Non-Gameboard pages use shadcn/Tailwind; Gameboard still uses MUI.

---

## Auth

- [ ] **Login**
  - [ ] Navigate to `/auth` when unauthenticated (or from a protected route).
  - [ ] “Login with Discord” opens Discord OAuth and returns to app.
  - [ ] After login, user is redirected to `callbackUrl` or home.
  - [ ] Error message appears if login fails (e.g. timeout).
- [ ] **Session**
  - [ ] Refreshing the page keeps the user logged in (session persistence).
  - [ ] Logout (e.g. from ControlHub) clears session and redirects as expected.
- [ ] **AuthGuard**
  - [ ] Unauthenticated access to a protected route redirects to `/auth?callbackUrl=...`.
  - [ ] Loading state shows a spinner (no blank screen) while session is loading.

---

## Decks

- [ ] **List (DeckPage)**
  - [ ] Deck list loads (custom + built-in groups).
  - [ ] “Add New Deck” opens AddDeckDialog.
  - [ ] Selecting decks and “Delete deck(s)” opens confirmation; delete removes selected decks.
  - [ ] “View Deck” navigates to deck detail.
  - [ ] Loading state shows spinner when fetching decks.
- [ ] **Create / Import**
  - [ ] AddDeckDialog: paste/import deck; validation errors shown when invalid.
  - [ ] Success closes dialog and list refreshes (new deck appears).
- [ ] **Deck detail (`/DeckPage/[DeckId]`)**
  - [ ] Deck name, ink colors, and card list render.
  - [ ] Unimplemented-cards warning appears when applicable.
  - [ ] Variant customization (if available for role) works.
  - [ ] Back button returns to DeckPage.
- [ ] **Errors**
  - [ ] Invalid deck or 403 shows ErrorModal with clear message; close navigates back to DeckPage.

---

## Lobby & Quick Game

- [ ] **Create Lobby**
  - [ ] From home, “Create Lobby” (or similar) opens create flow.
  - [ ] Format selection, deck selection, and create submit correctly.
  - [ ] User lands in lobby with SetUp view (deck, players, copy link, etc.).
- [ ] **Lobby**
  - [ ] SetUp: deck selection, favorite deck selector, ready state.
  - [ ] “Copied!” or copy-link feedback works.
  - [ ] Players list shows other player when present.
  - [ ] Exit/leave lobby returns to home (or intended route).
- [ ] **Quick Game**
  - [ ] Enter queue from home; “Searching” view shows (loader, “Leave queue”).
  - [ ] When match found, “Match found!” and countdown/opponent view show.
  - [ ] Redirect to GameBoard when game starts.
  - [ ] Leave queue returns to home.
- [ ] **Error states**
  - [ ] Maintenance mode: appropriate message and blocked actions (e.g. in ControlHub, create/queue).
  - [ ] Max games: clear message when limit reached.

---

## Preferences

- [ ] **Navigation**
  - [ ] Open Preferences from ControlHub (or designated entry).
  - [ ] All tabs load (General, Sound, Card Backs, etc. as configured).
- [ ] **General**
  - [ ] Username change: validation and success/error messages.
  - [ ] Avatar change if available.
- [ ] **Sound / Card Backs / Other tabs**
  - [ ] Options render; toggles/selects update state.
  - [ ] Save/apply persists (reopen preferences or refresh to confirm).
- [ ] **Keyboard shortcuts**
  - [ ] View shows shortcut list (no broken layout).
- [ ] **Bug report**
  - [ ] Bug report dialog opens; submit sends (or shows success/error).

---

## Admin / Server settings

- [ ] **Access**
  - [ ] Only SuperMod can use server settings (others see forbidden or redirect).
  - [ ] Signed-in SuperMod sees form; loading states for user/settings.
- [ ] **Form**
  - [ ] Max ongoing games: valid number (-1 to 500) saves; invalid value shows validation error.
  - [ ] Maintenance at (datetime): valid value saves; “Clear maintenance” clears.
  - [ ] Success message after save; current values displayed correctly.
- [ ] **Propagation**
  - [ ] After changing maintenance message, ControlHub (or banner) shows updated maintenance state.

---

## Other pages

- [ ] **Home**
  - [ ] Public games, news, play mode (Quick Match, Create Lobby, Test) render.
  - [ ] Links and buttons navigate correctly.
- [ ] **Terms**
  - [ ] Terms page renders; layout readable on mobile and desktop.
  - [ ] Terms acceptance modal (if shown) can be accepted/dismissed.
- [ ] **Unimplemented**
  - [ ] Page and any filters/controls render without layout break.
- [ ] **Create Game (`/creategame`)**
  - [ ] Create game form and deck selection work; submit creates lobby or shows errors.

---

## Accessibility & responsiveness

- [ ] **Focus & keyboard**
  - [ ] Tab order is logical on Auth, DeckPage, Lobby, Preferences.
  - [ ] Dialogs (AddDeck, Confirmation, ErrorModal) trap focus and close on Escape.
- [ ] **Contrast & labels**
  - [ ] Text is readable on all refactored screens (no low-contrast pairs).
  - [ ] Form inputs have visible labels or aria-labels.
- [ ] **Responsive & touch**
  - [ ] Layouts adapt at narrow width (e.g. 375px) and large (e.g. 1280px).
  - [ ] Buttons and key actions have adequate touch targets (e.g. ≥ 44px where appropriate).
  - [ ] No horizontal scroll or clipped content on mobile.

---

## Gameboard (MUI – sanity check only)

- [ ] **Entry**
  - [ ] From lobby or quick game, game starts and GameBoard loads.
  - [ ] MUI theme applies (no unstyled MUI components).
- [ ] **Basic play**
  - [ ] Board, hand, and main actions render; no console errors from theme/provider.

---

## Performance (optional)

- [ ] Build: `npm run build` completes without errors.
- [ ] No major bundle size regression vs baseline (optional: compare Lighthouse or bundle analyzer).
- [ ] Storybook: `npm run build-storybook` completes; critical stories render.

---

---

## Automated tests (minimal)

- **Setup**: Vitest + React Testing Library + jsdom. Run `npm install` then `npm run test` or `npm run test:run`.
- **Location**: `src/**/*.{test,spec}.{ts,tsx}`; config: `vitest.config.ts`, setup: `vitest.setup.ts`.
- **Current coverage**: `AppButton` smoke tests (renders, disabled state). Add tests for other critical flows (e.g. login form, deck list, confirmation dialogs) as needed.

*Update this checklist when adding new flows or when changing entry points (e.g. new nav items).*
