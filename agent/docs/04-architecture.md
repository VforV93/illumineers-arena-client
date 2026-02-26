## Overall Architecture

### High‑level overview

- **Frontend**: `illumineers-arena-client` (Next.js + React, App Router).
- **Backend Game Server**: `illumineers-arena` (Node + Express + Socket.IO, custom game engine).
- Communication happens through:
  - **REST API** (HTTP) for “slow” data: user, decks, runtime settings, unimplemented cards, etc.
  - **WebSocket (Socket.IO)** for game and lobby realtime state.
  - **JWT** as shared authentication mechanism (NextAuth on the client ↔ middleware on the game server).

---

### Frontend architecture (`illumineers-arena-client`)

- **Rendering & Routing**
  - Uses **Next.js App Router** with `src/app/**`:
    - `layout.tsx` defines metadata and the root HTML wrapper.
    - `ClientLayout.tsx`:
      - initializes client‑side providers (`ClientProviders`),
      - protects routes with `AuthGuard` and `TermsGuard`,
      - enables `GameProvider` only on pages requiring WebSockets (`/GameBoard`, `/lobby`, `/quickGame`).

- **Global state and contexts**
  - `Game.context.tsx`:
    - creates and manages a `socket.io-client` connection to the backend (`NEXT_PUBLIC_ROOT_URL` + path `/ws`).
    - keeps `gameState`, `lobbyState`, `bugReportState`, `lastQueueHeartbeat`, `connectedPlayer`.
    - exposes high‑level APIs:
      - `sendGameMessage(args)`: sends game events (wraps `socket.emit('game', ...)`).
      - `sendLobbyMessage(args)`: lobby events (`socket.emit('lobby', ...)`).
      - `sendMessage(type, args)`: generic wrapper.
      - `getOpponent`, `getConnectedPlayerPrompt`, `updateDistributionPrompt`, `resetStates`.
    - handles game prompts coming from the server (`promptState` in `gameState`), rendering UI via `Popup.context` and popup variants.
    - integrates sound effects via `useSoundHandler` and handles “distribute among targets” prompts via `useDistributionPrompt`.
  - `Popup.context.tsx`: manages an application‑wide popup stack (game prompts, generic modals).
  - `User.context.tsx`: provides user info (`useUser`) used by `GameContext`, `ControlHub`, Preferences, etc.

- **Data layer / Queries**
  - `@tanstack/react-query` with hooks in `src/app/_hooks/queries/**`:
    - `useRuntimeSettingsQuery` → `/runtime-settings` on backend.
    - `useUserQuery` → `/get-user`.
    - `useCardVariantMapQuery`, `useUnimplementedCardsQuery`, `useOngoingGamesQuery`, `useDecksQuery`, `useVariantPreferencesQuery`, etc.
  - Separation between:
    - **query keys** (`queryKeys.ts`),
    - **fetch hooks** (centralized HTTP/axios/fetch logic),
    - **static/mocked data** in `_hooks/data`.

- **UI & feature modules**
  - **HomePage**:
    - shows ongoing games (`/ongoing-games`), news, and game modes.
  - **GameBoard**:
    - uses `PlayerGrid`, `PlayBoard`, `PlayerTray` subcomponents (hand, discard, inkwell, etc.),
    - integrates `MessageBox`, `ActionAnimation`, and `Cards` components to render server state.
  - **Lobby / QuickGame**:
    - use `CreateGameForm`, `QuickGameForm`, and `Lobby` components to create lobbies, enter queues, and join games.
  - **Preferences**:
    - talk to endpoints like `/change-username`, `/change-avatar`, `/change-cardback`, `/get-user-variants-preferences`, etc.

- **UI stack and component boundaries**
  - **shadcn/Tailwind (non-Gameboard)**:
    - Primitives and wrappers live under `src/app/_components/ui/` (e.g. `AppButton`, `AppDialog`, `AppInput`, `card`, `dialog`, `dropdown-menu`).
    - All pages and shared components outside the Gameboard use Tailwind + shadcn only. No MUI theme is applied on these routes.
    - Global layout (`ClientLayout`), shell (Navbar, Footer), AuthGuard, and all non-Gameboard pages do not depend on MUI.
  - **MUI (Gameboard only)**:
    - The **Gameboard** (`src/app/_components/Gameboard/**`, `src/app/GameBoard/page.tsx`) still uses MUI. The MUI `ThemeProvider` and `CssBaseline` are applied only when the route is `/GameBoard` (see `ClientLayout.tsx` and `Theme.context.tsx`).
    - Theme definition: `src/app/_theme/theme.ts` is the MUI theme used by the Gameboard. New non-Gameboard UI must not rely on it.
  - **Shared components**:
    - `src/app/_components/_sharedcomponents/` contains components that may be used from both stacks. Prefer building new shared pieces on shadcn/Tailwind; Gameboard-specific visuals stay on MUI until a future Gameboard migration.
  - **Rule**: New features and pages must use shadcn/Tailwind. Do not introduce new MUI usage outside the Gameboard.

---

### Backend architecture (`illumineers-arena`)

- **Entry & server setup**
  - `GameServer.createAsync()`:
    - initializes `LocalFolderCardDataGetter` (cards from filesystem) and `DeckValidator`.
    - loads `runtimeSettings` from disk.
    - returns a `GameServer` instance.
  - `GameServer` constructor:
    - creates an `express` app + `http` server.
    - enables `cors` with `env.corsOrigins`.
    - configures HTTP routes via `setupAppRoutes(app)`.
    - initializes `socket.io` with:
      - path `/ws`,
      - CORS `env.corsOrigins`,
      - tuned `perMessageDeflate`.
    - sets up Socket.IO auth middleware:
      - reads `token` from `socket.handshake.auth.token`.
      - uses `UserFactory` to validate the token and build a `User`.
      - rejects unauthenticated connections.

- **Lobby & matchmaking**
  - Key objects:
    - `Lobby`: represents a single lobby, owns game state and players, and interacts with the game engine.
    - `QueueHandler`: maintains matchmaking queues for multiple `LorcanaGameFormat` values and performs pairing.
  - Typical flow:
    - The client calls `/create-lobby` or `/enter-queue` with deck + format.
    - `GameServer` validates the deck using `DeckValidator` via `processDeckValidation` and checks:
      - maintenance state (`areNewGamesBlocked`, `getMaintenanceLockInfo`),
      - ongoing game limits (`getOngoingGamesData`, `maxOngoingGames`).
    - For matchmaking (`enter-queue`):
      - `QueueHandler.addPlayer` enqueues a `QueuedPlayer`.
      - `matchmakeAllQueuesAsync()` finds compatible pairs and creates new Quick Game lobbies.
    - Socket connection:
      - When a socket connects, `onConnectionAsync` decides whether the user:
        - is already in a lobby (`userLobbyMap`),
        - is arriving via a lobby link (with `lobbyId` in query),
        - or is in a matchmaking queue (reconnect case).
      - It then attaches the socket to a `Lobby` or queue entry and registers listeners (`requeue`, `disconnect`, etc.).

- **Deck & variant management**
  - `DeckService` + `DeckValidator`:
    - deck CRUD for users (`/get-decks`, `/get-deck/:deckId`, `/save-deck`, `/delete-decks`).
    - calculates `unimplementedCards` for each deck.
  - `VariantService`:
    - manages card variant preferences per user (`/save-card-variant`, `/get-user-variants-preferences`).
  - `cardDataGetter`:
    - exposes the full card map (`/get-card-map`) and variant mapping (`/get-card-variant-map`).

- **Runtime settings & limits**
  - `runtimeSettings` control:
    - `maxOngoingGames`,
    - maintenance flags and metadata (`getMaintenanceLockInfo`).
  - `getNewGameStartBlockReason` and helpers:
    - decide whether game creation/queue/lobby actions should be blocked with a user‑friendly message (reasons: maintenance, max games).
  - The client reads this via `useRuntimeSettingsQuery` and surfaces it:
    - in `ControlHub` (maintenance alert),
    - in overlays or flows blocking new games.

- **Connections & disconnects**
  - `onSocketDisconnected`:
    - distinguishes between intentional disconnects (`manualDisconnect`) and accidental ones.
    - keeps a timeout (e.g. 20s) to allow reconnection.
    - for matchmaking, applies a temporary penalty when users drop during countdown.
  - `removeUserMaybeCleanupLobby`:
    - removes the user from the lobby and cleans it up if empty.

---

### Client ↔ Backend communication (summary)

- **Authentication**
  - NextAuth on the client manages the session and issues a `jwtToken`.
  - The token is passed to Socket.IO as `auth.token` and to HTTP APIs via `authMiddleware`.

- **Typical game flow**
  1. User opens Lobby or Quick Game:
     - client calls APIs to create a lobby or enter a queue.
  2. `GameProvider` creates a socket connection with query:
     - `user` (JSON user snapshot),
     - `lobby` (with `lobbyId` when needed),
     - `spectator` flag.
  3. Backend attaches the user to a `Lobby` or an existing queue.
  4. `gamestate` / `lobbystate` updates are sent via Socket.IO:
     - client updates `gameState` / `lobbyState` in `GameContext`,
     - hooks and components (GameBoard, Lobby, Popup) react accordingly.
  5. User actions (play card, respond to prompt, leave/requeue) are sent by:
     - `sendGameMessage([...])` for game events,
     - `sendLobbyMessage([...])` for lobby events,
     - HTTP calls for CRUD operations (e.g. decks, preferences).

## Architettura complessiva

### Overview

- **Frontend**: `illumineers-arena-client` (Next.js + React, App Router).
- **Backend Game Server**: `illumineers-arena` (Node + Express + Socket.IO, engine di gioco custom).
- La comunicazione avviene tramite:
  - **REST API** (HTTP) per dati “lenti”: utente, deck, runtime settings, unimplemented cards, ecc.
  - **WebSocket (Socket.IO)** per stato di gioco e lobby realtime.
  - **JWT** come meccanismo di autenticazione condiviso (NextAuth lato client ↔ middleware lato game server).

---

### Architettura Frontend (`illumineers-arena-client`)

- **Rendering & Routing**
  - Usa **Next.js App Router** con `src/app/**`:
    - `layout.tsx` definisce metadata e wrapper HTML.
    - `ClientLayout.tsx` si occupa di:
      - inizializzare provider client‑side (`ClientProviders`)
      - proteggere le route con `AuthGuard` e `TermsGuard`
      - attivare `GameProvider` solo sulle pagine che richiedono WebSocket (`/GameBoard`, `/lobby`, `/quickGame`).

- **Stato globale e contesti**
  - `Game.context.tsx`:
    - crea e gestisce una connessione `socket.io-client` verso il backend (`NEXTPUBLIC_ROOT_URL` + path `/ws`).
    - mantiene `gameState`, `lobbyState`, `bugReportState`, `lastQueueHeartbeat`, `connectedPlayer`.
    - espone API ad alto livello:
      - `sendGameMessage(args)`: invia eventi di gioco (wrappa `socket.emit('game', ...)`).
      - `sendLobbyMessage(args)`: per eventi di lobby (`socket.emit('lobby', ...)`).
      - `sendMessage(type, args)`: wrapper generico.
      - `getOpponent`, `getConnectedPlayerPrompt`, `updateDistributionPrompt`, `resetStates`.
    - gestisce prompt di gioco provenienti dal server (via `promptState` in `gameState`), mostrando popup tramite `Popup.context` e componenti variant di `Popup`.
    - integra effetti sonori tramite `useSoundHandler` e sincronizza distribuzione risorse tramite `useDistributionPrompt`.
  - `Popup.context.tsx`: gestisce uno stack di popup applicativi (prompt di gioco, modali varie).
  - `User.context.tsx`: fornisce info utente (`useUser`) usate da `GameContext`, `ControlHub`, Preferences, ecc.

- **Data layer / Query**
  - `@tanstack/react-query` con hook in `src/app/_hooks/queries/**`:
    - `useRuntimeSettingsQuery` → chiama `/runtime-settings` sul backend.
    - `useUserQuery` → chiama `/get-user`.
    - `useCardVariantMapQuery`, `useUnimplementedCardsQuery`, `useOngoingGamesQuery`, `useDecksQuery`, `useVariantPreferencesQuery`, ecc.
  - Separazione tra:
    - **query keys** (`queryKeys.ts`),
    - **hook di fetch** (API HTTP centralizzate con `axios`/`fetch`, dedotto dai nomi),
    - **dati statici/mock** in `_hooks/data`.

- **UI & Moduli funzionali**
  - HomePage mostra:
    - partite in corso (`/ongoing-games`), news, modalità di gioco.
  - GameBoard usa:
    - `PlayerGrid`, `PlayBoard`, sotto-componenti `PlayerTray` (mano, discard, inkwell, ecc.),
    - `MessageBox`, `ActionAnimation`, e componenti `Cards` per visualizzare lo stato del server.
  - Lobby/QuickGame:
    - usano `CreateGameForm`, `QuickGameForm` e componenti `Lobby` per creare lobby, entrare in queue, joinare partite.
  - Preferences:
    - comunicate con le route `/change-username`, `/change-avatar`, `/change-cardback`, `/get-user-variants-preferences`, ecc.

---

### Architettura Backend (`illumineers-arena`)

- **Entry & Server Setup**
  - `GameServer.createAsync()`:
    - inizializza `LocalFolderCardDataGetter` (carte dal filesystem) e `DeckValidator`.
    - carica `runtimeSettings` da disco.
    - crea un’istanza di `GameServer`.
  - Costruttore `GameServer`:
    - crea un `express` app + `http` server.
    - abilita `cors` con `env.corsOrigins`.
    - configura route HTTP tramite `setupAppRoutes(app)`.
    - inizializza `socket.io` con:
      - path `/ws`,
      - CORS `env.corsOrigins`,
      - `perMessageDeflate` configurato.
    - abilita middleware Socket.IO di auth:
      - legge `token` da `socket.handshake.auth.token`.
      - usa `UserFactory` per validare il token e creare `User`.
      - rifiuta connessioni non autenticate.

- **Gestione Lobby & Matchmaking**
  - Oggetti chiave:
    - `Lobby`: rappresenta una lobby singola, tiene game state, utenti, e interagisce con il game engine.
    - `QueueHandler`: tiene liste di attesa per formati diversi (`LorcanaGameFormat`), fa matchmaking.
  - Flusso tipico:
    - Il client chiama `/create-lobby` o `/enter-queue` passando deck e formato.
    - `GameServer` valida il deck con `DeckValidator` (`processDeckValidation`) e verifica:
      - limiti di manutenzione (`areNewGamesBlocked`, `getMaintenanceLockInfo`),
      - limiti di partite attive (`getOngoingGamesData`, `maxOngoingGames`).
    - Per matchmaking (`enter-queue`):
      - `QueueHandler.addPlayer` mette in coda una struttura `QueuedPlayer`.
      - `matchmakeAllQueuesAsync()` combina coppie di player in nuove `Lobby` Quick Game.
    - Connessione Socket:
      - All’arrivo di una connessione, `onConnectionAsync` determina se l’utente:
        - è già in lobby (`userLobbyMap`),
        - arriva da link con `lobbyId` in query,
        - o è in una queue (riconnessione matchmaking).
      - In base al caso, aggancia il socket alla `Lobby` o all’entry di queue e registra listener (es. `requeue`, `disconnect`).

- **Gestione Deck & Varianti**
  - `DeckService` + `DeckValidator`:
    - CRUD dei deck utente (`/get-decks`, `/get-deck/:deckId`, `/save-deck`, `/delete-decks`).
    - calcolo di `unimplementedCards` per ogni deck.
  - `VariantService`:
    - gestisce preferenze di variant per ogni carta (`/save-card-variant`, `/get-user-variants-preferences`).
  - `cardDataGetter`:
    - espone mappa di tutte le carte (`/get-card-map`) e mapping varianti (`/get-card-variant-map`).

- **Runtime Settings & Limitazioni**
  - `runtimeSettings` gestisce:
    - `maxOngoingGames`,
    - flag di manutenzione e relative info (`getMaintenanceLockInfo`).
  - `getNewGameStartBlockReason` e helper correlati:
    - calcolano se un’azione di creazione partita/lobby/queue debba essere bloccata con un messaggio user‑friendly (motivi: manutenzione, limite partite).
  - Il client legge queste info tramite `useRuntimeSettingsQuery` e le espone:
    - nel `ControlHub` (alert manutenzione),
    - negli overlay/game flow quando le azioni sono bloccate.

- **Gestione connessioni / disconnessioni**
  - `onSocketDisconnected`:
    - distingue tra disconnessioni intenzionali (`manualDisconnect`) e involontarie.
    - mantiene un timeout (es. 20s) per permettere reconnessione.
    - per matchmaking, applica penalità temporanea (20s) per chi lascia durante il countdown.
  - `removeUserMaybeCleanupLobby`:
    - rimuove utente dalla lobby e la chiude se vuota.

---

### Comunicazione Client ↔ Backend (flow sintetico)

- **Autenticazione**
  - NextAuth nel client gestisce sessione e genera `jwtToken`.
  - Il token viene passato a Socket.IO come `auth.token` e come header alle API protette (`authMiddleware`).

- **Game flow tipico**
  1. Utente apre lobby o quick game:
     - il client chiama le API per creare lobby o entrare in queue.
  2. Il `GameProvider` crea una connessione Socket con query:
     - `user` (JSON con dati utente),
     - `lobby` (con `lobbyId` se presente),
     - flag `spectator`.
  3. Backend aggancia l’utente a una `Lobby` o a una queue esistente.
  4. Gli aggiornamenti di `gameState`/`lobbystate` vengono inviati via `socket.emit`:
     - il client aggiorna `gameState`/`lobbyState` nel `GameContext`.
     - gli hook e componenti (GameBoard, Lobby, Popup) reagiscono ai cambi di stato.
  5. Le azioni dell’utente (giocare carte, azioni di prompt, leave/requeue) sono inviate dal client con:
     - `sendGameMessage([...])` per eventi di gioco,
     - `sendLobbyMessage([...])` per eventi di lobby,
     - eventuali chiamate HTTP (es. salvataggio deck).

