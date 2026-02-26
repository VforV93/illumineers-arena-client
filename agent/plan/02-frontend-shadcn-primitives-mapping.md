## Illumineers Arena – shadcn/ui Primitives and MUI Mapping

### Goals

- Define the **baseline set of shadcn/ui primitives** used in the frontend.
- Document **how these primitives map to existing MUI patterns**, to guide incremental migration.
- Clarify which **project-specific wrappers** we expose to the rest of the app (`App*` components) so that shadcn details stay encapsulated.
- For the **initial migration**, use **shadcn’s default look & feel** (tokens and styles) and defer heavy theme customization to a later phase.

---

### Core shadcn/ui primitives

These are the primitives we will generate under `src/app/_components/ui/**` via the shadcn CLI (or equivalent manual setup):

- **Buttons**
  - `Button`
- **Forms & inputs**
  - `Input`
  - `Textarea`
  - `Select`
  - `Checkbox`
  - `Switch`
  - (Later: `Slider`, `RadioGroup` if needed)
- **Overlays & feedback**
  - `Dialog`
  - `AlertDialog`
  - `Popover`
  - `DropdownMenu`
  - `Tooltip`
- **Layout & content**
  - `Card`
  - `Tabs`
  - `Skeleton`
- **Toasts / notifications**
  - `Sonner` (or equivalent toast integration) – wrapped in a project-specific helper.

All of these live in the `ui` layer (e.g. `src/app/_components/ui/button.tsx`, or one-folder-per-component if we prefer) and are considered **library primitives**, not app-specific components.  
In the **first iteration**, they should keep **shadcn’s default styling** as much as possible (variants, radii, spacings), so that we can focus on replacing MUI without getting blocked on visual fine-tuning.

---

### Project-specific wrappers (`App*` components)

To avoid leaking shadcn details across the codebase, the app should mostly talk to **wrappers** instead of the raw primitives:

- **`AppButton`**
  - Wraps shadcn `Button`.
  - Provides variants aligned to the current product language:
    - `variant="primary"` → main CTA, maps to something close to `color="primary" variant="contained"` in MUI.
    - `variant="secondary"` → secondary actions, similar to `variant="outlined"` or `text` depending on context.
    - `variant="danger"` → destructive actions (delete deck, leave lobby).
    - `variant="ghost"` / `link` → subtle inline actions.
  - Exposes a minimal, stable API so that we can later tweak styles/tokens without touching call sites.

- **`AppInput` / `AppTextarea`**
  - Wrap shadcn `Input` / `Textarea`.
  - Replace usages of MUI `TextField` (both single-line and multiline).
  - Support label, helper text, error state, and `fullWidth` semantics via props, so that migration from `StyledTextField` and `StyledTextarea` is mostly mechanical.

- **`AppSelect`**
  - Wraps shadcn `Select` and related subcomponents.
  - Replaces MUI `Select` and select-like controls currently used in forms (QuickGame, CreateGame, Preferences).

- **`AppCheckbox` / `AppSwitch`**
  - Wrap `Checkbox` and `Switch` primitives.
  - Provide a consistent label placement and spacing, replacing MUI `Checkbox` + `FormControlLabel` and `Switch` combinations.

- **`AppDialog`**
  - Wraps shadcn `Dialog` (and, where relevant, `AlertDialog`).
  - Standardizes:
    - header area (title + optional subtitle),
    - scroll behavior,
    - footer actions (primary / secondary buttons),
    - close affordances (X icon, ESC, backdrop click if allowed).
  - Target replacement for generic confirmation / info dialogs that currently use MUI `Dialog`.

- **`AppCard`**
  - Wraps shadcn `Card`.
  - Used for homepage tiles, deck summary cards, lobby/game summary cards, and other panel-like surfaces that currently rely on MUI `Card` or `Paper`.

- **`AppTabs`**
  - Wraps shadcn `Tabs`.
  - Used for Preferences, Deck detail views, and any tabbed navigation currently implemented with MUI `Tabs`.

Where appropriate, these wrappers will be placed in:

- `src/app/_components/ui/AppButton/AppButton.tsx` and `AppButton.stories.tsx`.

---

### Mapping from existing MUI components to shadcn/ui

This table captures the **conceptual mapping** from MUI usage to shadcn primitives/wrappers. It is not 1:1 in terms of props, but serves as the reference when refactoring:

- **Buttons**
  - MUI: `Button`, `IconButton`
  - New stack:
    - Primary/secondary buttons → `AppButton` (shadcn `Button` under the hood).
    - Icon-only buttons (if/when we introduce them) → `AppButton` with `size="icon"` or a dedicated `IconButton` wrapper around `Button`.

- **Text fields and text areas**
  - MUI: `TextField` (with/without `multiline`), possibly wrapped by `StyledTextField` and `StyledTextarea`.
  - New stack:
    - Single-line inputs → `AppInput` (shadcn `Input`).
    - Multiline inputs → `AppTextarea` (shadcn `Textarea`).
    - Validation and error messaging handled via React state and shadcn `Form` pattern where appropriate.

- **Selects and dropdowns**
  - MUI: `Select`, `MenuItem`, `Autocomplete` (if present), `Menu`.
  - New stack:
    - Standard value selection → `AppSelect` (shadcn `Select`).
    - Contextual menus (user menu, kebab menus) → `DropdownMenu`.
    - Simple confirm dialogs (e.g. “Are you sure?”) → `AppDialog` / `AlertDialog` instead of menus.

- **Checkboxes, switches, and boolean inputs**
  - MUI: `Checkbox`, `Switch`, often combined with `FormControlLabel`.
  - New stack:
    - Boolean toggles in Preferences, Settings → `AppCheckbox` or `AppSwitch`.
    - `PreferenceCheckbox` and similar components wrap these `App*` wrappers rather than raw primitives.

- **Dialogs and modals**
  - MUI: `Dialog`, `DialogTitle`, `DialogContent`, `DialogActions`.
  - New stack:
    - Generic modals → `AppDialog` (wrapping `Dialog`).
    - Destructive confirmations → `AlertDialog` wrapped by `AppDialog` or a specific `ConfirmDialog` helper.

- **Popovers, menus, tooltips**
  - MUI: `Popover`, `Menu`, `Tooltip`.
  - New stack:
    - Simple anchored overlays (card previews, small info panels) → `Popover`.
    - Menus (nav, user profile, “more” actions) → `DropdownMenu`.
    - Hover/focus tooltips → `Tooltip`.

- **Cards and surfaces**
  - MUI: `Card`, `Paper`.
  - New stack:
    - Structural content surfaces → `AppCard` (shadcn `Card`).
    - Larger layout containers use semantic HTML (`section`, `article`, `aside`) with Tailwind utilities.

- **Tabs**
  - MUI: `Tabs`, `Tab`, `TabPanel`.
  - New stack:
    - All tabbed navigation (Preferences, deck detail subtabs, etc.) → `AppTabs` (wrapping shadcn `Tabs`).

- **Alerts and toasts**
  - MUI: `Snackbar`, `Alert`.
  - New stack:
    - Inline alerts in the page → shadcn `Alert` (if/when we generate it) or a simple `AppAlert` wrapper.
    - Toast notifications (global feedback) → `Sonner` (or similar), accessed via a central `useToast`/`toast` helper.

---

### Token and theme mapping (high level)

When we later **customize** Tailwind + shadcn tokens (after the base components work well with default styles), we will map the existing MUI theme roughly as follows:

- **Colors**
  - MUI `palette.primary.main` → `--primary` / Tailwind `bg-primary`, `text-primary-foreground`.
  - MUI `palette.secondary.main` → `--secondary`.
  - Background/surface colors (`background.default`, `background.paper`) → `--background`, `--card`.
  - Error states (`palette.error.main`) → `--destructive`.

- **Typography**
  - Keep the existing global font from the current layout setup (hooked into the app shell) and align it with shadcn typography where needed.
  - Map headline/body styles to Tailwind utilities (e.g. `text-xl font-semibold` for headings, `text-sm text-muted-foreground` for helper text).

- **Spacing and radii**
  - Use Tailwind spacing scale (`p-2`, `p-4`, etc.) to approximate current paddings/margins.
  - Map MUI `shape.borderRadius` to the `radius` tokens used by shadcn (e.g. `rounded-md`, `rounded-lg`).

This mapping is intentionally approximate; the primary goal is **consistency and clarity** rather than pixel-perfect parity with the old MUI theme, and it is **not required for the initial rollout** of shadcn with default styling.

---

### Usage guidelines

- New shared components should:
  - Prefer **`App*` wrappers** over raw shadcn primitives.
  - Use Tailwind utility classes for layout instead of MUI `Box` / `Grid` / `Stack`.
  - Initially rely on **default shadcn variants and tokens**, only adding custom styles where strictly necessary for UX.
- Existing MUI-based components should:
  - Be migrated incrementally, replacing:
    - structural layout with semantic HTML + Tailwind,
    - MUI inputs with `AppInput` / `AppSelect` / `AppCheckbox` / `AppSwitch`,
    - dialogs with `AppDialog`,
    - cards and surfaces with `AppCard`.
- Gameboard components remain on MUI for now; they **do not** adopt these wrappers until a dedicated Gameboard refactor is planned.

