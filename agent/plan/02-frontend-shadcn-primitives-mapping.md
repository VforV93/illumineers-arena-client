## Illumineers Arena – shadcn/ui primitives for the new UI

---

### ⚠️ CRITICAL NOTE – STORYBOOK (DO NOT FORGET)

- **For every new or refactored component**, **always** add a co-located `*.stories.tsx` (or `*.stories.mdx`) file that documents states and usage.
- **Always check** whether a Storybook story file exists for the component; if not, generate it before considering the task done.
- Consider it a **mandatory step** before marking the task as completed. **Storybook is not optional.**

---

### Principle: DO NOT base on the old UI

- **Do not** use the existing UI (MUI or otherwise) as a visual or layout reference.
- **Do not** "map" or "replace 1:1" old components with new ones to resemble the past.
- From the existing codebase, extract **only**:
  - **What** the app must do (flows, data, behaviours, features).
  - **Where** those features are used (which pages, which components).
- **Everything else** (appearance, layout, visual hierarchy, UI patterns) is **redesigned from scratch** using shadcn/ui and Tailwind as the base for the **new** interface.

---

### Project reference and documentation

- As a project reference, use the documentation in **`agent/docs`** for context, architectural decisions, and conventions.

---

### What to keep (functional only)

From the codebase inventory, identify **only** the functionality to preserve, not how it is presented:

- **Flows**: login, lobby, game creation, deck, preferences, admin, etc.
- **Data and APIs**: same endpoints, same contexts (User, Game, React Query), same data where needed.
- **Behaviours**: logout, leave lobby, save preferences, validation, error messages, maintenance, etc.
- **Gameboard**: excluded from UI refactor for now (remains on MUI).

Layout, colours, placement, "where to put the menu", "how a form looks" are **new design choices**, not derived from the old UI.

---

### shadcn/ui primitives (base for the new UI)

Set of primitives to use under `src/app/_components/ui/**` to build the **new** interface:

- **Buttons**: `Button`
- **Forms and inputs**: `Input`, `Textarea`, `Select`, `Checkbox`, `Switch` (and later `Slider`, `RadioGroup` if needed)
- **Overlays and feedback**: `Dialog`, `AlertDialog`, `Popover`, `DropdownMenu`, `Tooltip`
- **Layout and content**: `Card`, `Tabs`, `Skeleton`
- **Notifications**: `Sonner` (or similar) for toasts, with project helpers

Style: use the default shadcn (or a custom theme defined **for the new design**), not to emulate the old UI.

---

### Project wrappers (`App*`)

To avoid exposing shadcn details to the rest of the app, use wrappers:

- **`AppButton`**: variants (primary, secondary, danger, ghost) defined for the **new** UI.
- **`AppInput`** / **`AppTextarea`**: label, helper text, error, `fullWidth` as needed by the new design.
- **`AppSelect`**: value selection in forms (QuickGame, CreateGame, Preferences, etc.).
- **`AppCheckbox`** / **`AppSwitch`**: boolean with label/description, style aligned with the new design.
- **`AppDialog`**: header, footer, close; for confirmations and modal content.
- **`AppCard`**: surfaces for cards, summaries, panels (home, deck, lobby, etc.).
- **`AppTabs`**: tab navigation (preferences, deck detail, etc.).

Location: `src/app/_components/ui/AppButton/AppButton.tsx` (and Storybook stories) and the same pattern for the others.

---

### Using the primitives (no "mapping" from the old UI)

- **Buttons and actions**: `AppButton` (primary/secondary/danger/ghost) and, if needed, `Button` with `size="icon"`.
- **Text and textarea**: `AppInput`, `AppTextarea`; validation and messages via React state (and optional Form pattern).
- **Selection and menus**: single value → `AppSelect`; contextual menus (profile, "more") → `DropdownMenu`; confirmations → `AppDialog` / `AlertDialog`.
- **Booleans**: `AppCheckbox`, `AppSwitch` where toggles are needed in the new layout.
- **Modals**: `AppDialog` for content and confirmations.
- **Overlays**: preview, small info → `Popover`; tooltips → `Tooltip`.
- **Surfaces and sections**: `AppCard`; layout with semantic HTML and Tailwind.
- **Tabs**: `AppTabs` where the new design uses tabs.
- **Global feedback**: toasts with Sonner (or equivalent).

None of these choices are "to replace MUI": they are the building blocks of the **new** UI.

---

### Tokens and theme (for the new design)

When customising colours and typography, do it **for the new design** (Illumineers brand, accessibility, readability), not to "match" the old MUI theme:

- Use semantic tokens (`--primary`, `--background`, `--card`, `--destructive`, etc.) and Tailwind.
- **Always** pair background and text with sufficient contrast; prefer semantic pairs (`bg-background` + `text-foreground`, etc.).
- Typography and spacing: defined according to the new design system, not the MUI theme.

---

### Guidelines

- **New components**: use the `App*` wrappers and Tailwind; style and layout in line with the **new** UI.
- **Components to reimplement**: keep **only** data, flows and behaviours; **redesign** structure and appearance with shadcn primitives and Tailwind.
- **Gameboard**: remains on MUI; do not use these primitives until a dedicated refactor is planned.
- **Do not** use the existing UI as a visual or layout reference; identify only what the app must **do** and rebuild the rest from scratch.
- **Storybook**: for **every** new or refactored component, **always** add a co-located `*.stories.tsx` (or `*.stories.mdx`) file that documents states and usage. Always check whether a story exists; if not, generate it. Consider it a mandatory step before marking the task as completed.
