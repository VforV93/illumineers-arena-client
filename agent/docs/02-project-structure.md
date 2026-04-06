## Project Structure

### Client (`illumineers-arena-client`)

- **`src/app`** (Next.js App Router)
  - **`layout.tsx`**: defines the root layout, SEO/OpenGraph metadata, wraps content with `ClientLayout`.
  - **`ClientLayout.tsx`**: handles client‑side providers:
    - `ClientProviders` (React Query, theming, etc.)
    - `AuthGuard`, `TermsGuard`
    - `GameProvider` for pages that require WebSockets (`/GameBoard`, `/lobby`, `/quickGame`)
    - `NavBar` for non‑auth pages.
  - **Main pages**
    - `page.tsx`: homepage.
    - `auth/page.tsx`: login/auth.
    - `GameBoard/page.tsx`: realtime game table.
    - `lobby/page.tsx`, `quickGame/page.tsx`, `creategame/page.tsx`.
    - `DeckPage/page.tsx`, `DeckPage/[DeckId]/page.tsx`, `DeckPage/layout.tsx`.
    - `Preferences/page.tsx`, `Terms/page.tsx`, `Unimplemented/page.tsx`, `admin/server-settings/page.tsx`.
    - API route `api/auth/[...nextauth]/route.ts` for NextAuth.

- **`src/app/_components`**
  - **`_sharedcomponents`**: library of reusable components across features (see dedicated file).
  - **`HomePage`**: homepage‑specific components (`PublicGames`, `News`, `HomePagePlayMode`, `GamesInProgress`).
  - **`Gameboard`**: game table specific components (`PlayerGrid`, `PlayBoard`, `PlayerTray`, animations, messages, etc.).
  - **`DeckPage`**: deck management UI (`DeckComponent`, add deck dialog, etc.).
  - **`Lobby`**: lobby/queue elements (`Deck`, `SetUpCard`, types in `LobbyTypes.ts`).
  - **`Auth`**, **`QuickGame`**, **`ClientProviders`**, etc., grouped by feature.
  - **Storybook**: for every new or refactored component, add a co‑located `*.stories.tsx` (or `*.stories.mdx`) that documents the component’s states and usage; treat this as a mandatory step when delivering a component.
  - **Responsive and mobile**: all refactored and new UI components must be responsive (e.g. Tailwind breakpoints) and must support mobile (touch-friendly targets, readable text, layout that adapts to small screens—e.g. drawer/sheet menu instead of a fixed bar where appropriate).

- **`src/app/_contexts`**
  - `Game.context.tsx`: manages `socket.io-client` connection, game/lobby state, game/lobby message sending, disconnect handling, game prompts, spectator mode.
  - `Popup.context.tsx`: global management of UI popups/prompts.
  - `User.context.tsx` (implied from `useUser` usage in `GameContext`): user info and authentication state.

- **`src/app/_hooks`**
  - **`_hooks/queries`**: React Query hooks for:
    - runtime settings (`useRuntimeSettingsQuery`)
    - user (`useUserQuery`)
    - unimplemented cards, variant preferences, ongoing games, decks, etc.
  - **`_hooks/data`**: mocked/static data (e.g. decks, users) used on the client.
  - Other hooks: `useUnderCards`, `useDistributionPrompt`, `useSoundHandler`, etc., for game‑specific UI logic.

- **`src/app/_utils`**
  - `commonStrings.ts`: global string constants (Discord/Kofi links, titles).
  - `DeckStorageUtils.ts`: client‑side deck storage helpers.
  - `roleUtils.ts`: role helpers (`isSuperModRole`, etc.).
  - `s3Utils.ts`: S3‑related client initialization (side‑effect import in `layout.tsx`).

- **`src/app/_constants`**
  - `constants.ts`, `mockData.ts`: config and static data for gameplay or mocks.

- **`src/app/_theme`**
  - `theme.ts`: MUI theme (palette, typography, etc.).

- **`src/lib`**
  - `auth.ts`: helpers for NextAuth and functions like `isAuthenticatedSession`.
  - `discord.ts`: integration with Discord (webhooks/bot, inferred from name).

### Backend (`illumineers-arena`)

- **`server`**
  - **`gamenode/GameServer.ts`**: main game server entry point:
    - initializes Express, CORS, Socket.IO (`/ws`).
    - sets up Socket.IO auth middleware (NextAuth JWT verification).
    - defines all HTTP routes used by the client:
      - `/runtime-settings`, `/admin/runtime-settings`
      - `/get-unimplemented`, `/get-card-map`, `/get-card-variant-map`
      - `/get-user`, `/toggle-welcome-message`, `/change-username`, `/change-avatar`, `/change-cardback`
      - `/get-decks`, `/get-deck/:deckId`, `/save-deck`, `/delete-decks`
      - `/ongoing-games`, `/create-lobby`, `/join-lobby`, `/enter-queue`, `/health`, `/test-game-setups`, `/start-test-game`
    - manages lobbies, matchmaking queue, reconnects, disconnects, and maintenance limits.
  - **`gamenode/Lobby.ts`, `gamenode/QueueHandler.ts`**: lobby and matchmaking management, heartbeat.
  - **`game/**`**: full game logic for cards, effects, formats (card engine, watchers, systems, etc.).
  - **`utils/**`**:
    - `deck/DeckService`, `DeckValidator`, `DeckInterfaces`
    - `user/User`, `UserFactory`
    - `cardData/LocalFolderCardDataGetter`
    - `profanityFilter`, `variantCardPreferences/VariantService`
  - **`middleware/AuthMiddleWare.ts`**: middleware for protected routes, roles, cardback/variant checks.
  - **`runtimeSettings`**: runtime settings management (max ongoing games, maintenance lock, etc.).

- **`test/**`**
  - Jasmine test suite for game core, individual cards, and game phases.

