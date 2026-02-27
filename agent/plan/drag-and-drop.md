

**This commit introduces a full drag‑and‑drop system for cards (play, sing, shift, challenge) and a global `Q` keyboard shortcut to quest the currently hovered card, plus some supporting type/context changes and dependency updates.**

---

### Card model & types

- **New `CardActionType` enum** in `CardTypes.ts`:
  - Values: `Quest`, `Challenge`, `MoveToLocation`, `Play`, `PlayWithSing`, `PlayWithShift`, `PlayWithSingTogether`, `Other`.
- **`ICardData` extended with `legalActions?: CardActionType[]`**:
  - Each card now advertises which actions are currently allowed, and the UI logic (drag, hotkeys, highlights) is driven off this list.

---

### New drag‑and‑drop infrastructure

- **New `GameDnd.context.tsx` context + provider**:
  - Wraps the game board in a `DndContext` from `@dnd-kit/core` with `MouseSensor` and `TouchSensor` configured (8px movement to start drag, small delay on touch) to avoid accidental drags.
  - Keeps a single piece of state: `activeDragPayload: IDragPayload | null`, which includes:
    - `cardUuid`, `actionType` (a `CardActionType`), `legalActions`, `zone`, plus optional `imageUrl` and `cardWidth`.
  - **`handleDragStart`**:
    - When a drag begins, stores the payload from `event.active.data.current` into `activeDragPayload`.
  - **`handleDragEnd`** centralizes what actually happens when you drop:
    - If there is no valid drop target (`over` is null) it aborts.
    - Ignores drops where `over.id === drop-<same card>` – prevents a “no‑movement click” from firing actions.
    - If dropped on **`own-board-play-area`**:
      - Picks an action based on `legalActions`:
        - Prefer `Play`, else `PlayWithSingTogether` if available.
      - Sends a `['directAction', { sourceCardUuid, actionType }]` to the game server.
    - If dropped on another **card drop zone**:
      - Reads `targetCardUuid` from `over.data.current`.
      - Sends `['directAction', { sourceCardUuid, actionType: payload.actionType, targetCardUuids: [targetCardUuid] }]`.
  - Renders a **`DragOverlay`** that shows the card image while dragging (sized and styled, semi‑transparent, rotated slightly, etc.).
  - Public hook **`useGameDnd()`** exposes the current `activeDragPayload`.

- **`GameBoard/page.tsx` now wraps the whole board with `GameDndProvider`**:
  - Ensures every card and board area has access to the DnD context.

---

### Game card UI: draggable + droppable + challenge/quest cues

All in `GameCard.tsx`:

- **New imports**:
  - `CardActionType` from `CardTypes`.
  - `useGameDnd` and `IDragPayload` from the new DnD context.
  - `useDraggable`, `useDroppable` from `@dnd-kit/core`, and `useCombinedRefs` from `@dnd-kit/utilities`.

- **Primary drag action detection**:
  - Local constant `DRAGGABLE_ACTION_TYPES` contains the interesting actions (challenge, play, sing, shift, etc.).
  - Helper `getPrimaryDragActionType(legalActions)` chooses the “main” action for a drag:
    - First `Challenge`, otherwise prefers shift/sing variants, otherwise falls back to `Play`.

- **Draggable source behavior**:
  - A card is **draggable** if:
    - It has at least one `legalAction` in `DRAGGABLE_ACTION_TYPES`, **and**
    - Its `selectionState` is not `unselectable`.
  - `useDraggable` is configured with:
    - `id: card.uuid`.
    - A `data` payload (the `IDragPayload`) including the card id, chosen `actionType`, `legalActions`, zone, and precomputed `imageUrl`.
  - While dragging:
    - The source card’s style is updated with `opacity: 0.3` (visual feedback).
    - The **actual “floating” card** is rendered by `DragOverlay` in the context, not via transforms on the source.

- **Droppable target behavior on cards**:
  - Uses `useGameDnd()` to know what’s being dragged, and sets up:
    - `isInPlayCharacter` for in‑play character cards.
    - `isDraggedChallenge` flag when the active drag is a challenge.
  - A card becomes a **drop target** when:
    - For **sing/shift**: the drag is `PlayWithSing` or `PlayWithShift` and this card is an in‑play character (valid singer/shift target).
    - For **challenge**: the drag is a challenge and this card:
      - Is controlled by the opponent, and
      - Is either a `character` or `location`.
  - `useDroppable` registers a drop zone with id `drop-<card.uuid>` and stores `cardUuid` in its data.
  - Visual states on the card’s main box:
    - **Sing/shift target hover**: green glow and border when `isDropOver` and not a challenge.
    - **Challenge drag in progress**:
      - All opponent characters/locations show a subtle red border and glow (potential targets).
      - The currently hovered target gets a strong red glow/border (`isDropOver` and `isDraggedChallenge`).

- **Hover tracking for keyboard shortcut**:
  - `GameCard` now calls `setHoveredCard` from `Game.context` when:
    - Mouse enters an **in‑play** card (`CardStyle.InPlay`) → sets `hoveredCard`.
    - Mouse leaves → resets `hoveredCard` to `null`.

- **Visual hint for quest shortcut**:
  - If a card:
    - Has `legalActions` including `CardActionType.Quest`, and
    - Is controlled by the **connected player**,
  - A small yellow badge with **“Q”** is rendered on the card, indicating it can be quested with the `Q` hotkey.

---

### Board layout changes

- **`PlayerGrid.tsx`**:
  - Imports `CardActionType`, `useDroppable`, and `useGameDnd`.
  - Prop interface gains `isPlayerBoard?: boolean` (default `false`).
  - Reads `activeDragPayload` from the DnD context.
  - Configures a **board‑wide drop zone**:
    - `useDroppable({ id: 'own-board-play-area', disabled: !isPlayerBoard, data: { accepts: [Play, PlayWithSingTogether] } })`.
  - When a card with a playable action is dragged over this zone on the **player’s board**:
    - `showPlayAreaHighlight` becomes true.
    - The board’s characters area gets a green border and glow to signal a valid play target.

- **`PlayBoard.tsx`**:
  - When rendering the **player’s** `PlayerGrid`, it now passes `isPlayerBoard` so the above droppable/highlight is active there.

---

### Game context & keyboard shortcuts

- **`Game.context.tsx`** enhancements:
  - Imports `CardActionType` and `ICardData`.
  - Context shape extended with:
    - `challengerCard: ICardData | null` + `setChallengerCard`.
    - `hoveredCard: ICardData | null` + `setHoveredCard`.
  - Corresponding `useState` hooks added in `GameProvider`.
  - **Global key handling (`useEffect`)**:
    - On `keydown`:
      - If `e.key.toLowerCase() === 'q'` and:
        - `hoveredCard` exists,
        - `hoveredCard.legalActions` includes `CardActionType.Quest`,
        - `hoveredCard.controllerId === connectedPlayer`,
      - Then sends `['directAction', { sourceCardUuid: hoveredCard.uuid, actionType: CardActionType.Quest }]`.
      - If `e.key === 'Escape'`:
        - Calls `setChallengerCard(null)` to cancel any active challenge selection.
    - Listener is cleaned up on unmount.

- **`mock-game-provider.tsx`**:
  - The Storybook mock context is updated to supply the new fields (`challengerCard`, `setChallengerCard`, `hoveredCard`, `setHoveredCard`) so stories keep working.

---

### Dependencies / tooling

- **`package-lock.json` and `package.json`**:
  - Large, mostly mechanical diff (tens of thousands of lines) indicating:
    - Project metadata changes (e.g., name adjustment) and dependency graph refresh.
    - Inclusion of the `@dnd-kit` packages used by the new DnD context.
  - Functionally, this records the new drag‑and‑drop tooling and any transitive dependency updates needed for this feature.

---

If you want, I can next derive a short “how to use it” cheat‑sheet for players and QA (e.g., how to drag for sing/shift/challenge and how the `Q` hotkey behaves).