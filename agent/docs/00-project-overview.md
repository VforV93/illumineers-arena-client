## Illumineers Arena – Project Overview

### What this project is

Illumineers Arena is an online platform to play Disney Lorcana digitally, with:
- deck building (create, manage, and validate decks),
- real‑time matches between players (quick match and custom lobbies),
- basic social features (chat, avatars, preferences, Discord integration),
- tools for administrators and moderators (server settings, maintenance control, load limits).

The project is made of two main parts:
- **Frontend** (`illumineers-arena-client`): Next.js/React web app that handles UI, routing, client state and communication with the game server.
- **Backend / Game Server** (`illumineers-arena`): Node/Express + Socket.IO server that implements the game engine, matchmaking, and all domain APIs (decks, variants, runtime settings, etc.).

---

### Main goals

- **Smooth gameplay experience**
  - Real‑time synced game board via WebSocket (`socket.io`).
  - Robust handling of disconnects, reconnects, and matchmaking queues.
  - Support for spectators and multiple concurrent games.

- **Rich deck management**
  - Create, edit, delete and mark favorite decks.
  - Server‑side deck validation (`DeckValidator`) to ensure legal formats.
  - Report of unimplemented cards in decks.

- **User customization**
  - Login via NextAuth with JWT shared with the game server.
  - Avatars, cardbacks, and card variant preferences.
  - Sound, UI, welcome message, and keyboard shortcut preferences.

- **Operations & maintenance**
  - Editable runtime settings (e.g. max ongoing games).
  - Maintenance mode that blocks new games while keeping the service online.
  - Logging and automated tests on the core game engine.

---

### User types and use cases

- **Regular player**
  - Signs in via the `auth` page.
  - Manages decks in the Decks section.
  - Joins quick matches or creates/joins custom lobbies.
  - Plays on the GameBoard and receives real‑time prompts and state updates.

- **Spectator**
  - Connects to existing games in read‑only mode (using the `spectator` flag on the socket connection).
  - Sees game state but cannot send game actions.

- **Moderator / Admin**
  - Accesses `admin/server-settings`.
  - Edits runtime settings (maintenance, limits, operational toggles).
  - Has extra roles and permissions (enforced by `AuthMiddleWare` on the backend and `roleUtils` on the client).

---

### Key flows (high level)

- **Login & session**
  - The frontend uses NextAuth to authenticate the user.
  - Once logged in, the client gets a `jwtToken` that is used:
    - for HTTP calls to the game server (via `authMiddleware`),
    - for the `socket.io` connection (`auth.token`) used by game/lobby.

- **Creating / joining a game**
  1. The player selects a deck (or creates/edits one).
  2. Starts a quick match (`/enter-queue`) or creates a lobby (`/create-lobby`).
  3. The backend:
     - validates the deck,
     - checks maintenance and ongoing game limits,
     - either puts the player into a matchmaking queue or creates a new lobby.
  4. The `GameProvider` on the client opens a WebSocket connection to the game server, which attaches the socket to the correct lobby.

- **Playing a game**
  - The backend game engine updates `gameState` and sends it through Socket.IO.
  - The `GameContext` on the frontend:
    - receives `gamestate` and `lobbystate`,
    - manages prompts (popups, card selections, distributions),
    - coordinates UI components (GameBoard, cards, popups, sounds).

- **End of game / requeue**
  - At the end of a game, players can:
    - leave the lobby (server cleanup),
    - or use the requeue action to re‑enter matchmaking with the same deck.

---

### Why this architecture

- **Clear separation of concerns**
  - The frontend focuses on UX and presentation (React, MUI, popups, animations, preferences).
  - The backend encapsulates the Lorcana domain logic: decks, card engine, matchmaking, integrity checks.

- **Scalability and maintainability**
  - Socket.IO and Express allow scaling the game server (with multiple instances behind a load balancer, plus potential Redis/ZeroMQ coordination).
  - The game rules are thoroughly tested with Jasmine and separated from the REST/WebSocket layer.

- **Modern user experience**
  - Next.js 16 with App Router provides hybrid SSR/CSR, basic SEO, and good performance.
  - React Query simplifies remote data state management and caching.

## Illumineers Arena – Overview

### Cos'è il progetto

Illumineers Arena è una piattaforma online per giocare a Disney Lorcana in modalità digitale, con:
- creazione e gestione dei mazzi (deck building),
- partite in tempo reale tra giocatori (quick match e lobby personalizzate),
- funzionalità social di base (chat, avatar, preferenze, integrazioni Discord),
- strumenti per amministratori/moderatori (server settings, controllo manutenzione, limiti di carico).

Il progetto è composto da due parti principali:
- **Frontend** (`illumineers-arena-client`): applicazione web Next.js/React che gestisce UI, routing, stato client e comunicazione con il server.
- **Backend/Game Server** (`illumineers-arena`): server Node/Express + Socket.IO che implementa l’engine di gioco, la logica di matchmaking e tutte le API di dominio (deck, varianti, runtime settings, ecc.).

---

### Obiettivi principali

- **Esperienza di gioco fluida**:
  - board di gioco in tempo reale sincronizzata via WebSocket (`socket.io`),
  - gestione robusta di disconnessioni, reconnessioni e code di matchmaking,
  - supporto a spettatori (spectator mode) e partite multiple in parallelo.

- **Gestione ricca dei mazzi**:
  - creazione, modifica, cancellazione e marcatura dei deck preferiti,
  - validazione server‑side dei deck (`DeckValidator`) per garantire formati legali,
  - segnalazione delle carte non ancora implementate.

- **Personalizzazione dell’utente**:
  - login con NextAuth e JWT condiviso con il game server,
  - avatar, cardback, preferenze di varianti delle carte,
  - preferenze di suono, interfaccia, messaggi di benvenuto, scorciatoie da tastiera.

- **Operatività e manutenzione**:
  - runtime settings modificabili (es. max partite in corso),
  - meccanismo di maintenance mode che blocca la creazione di nuove partite,
  - logging e test automatizzati sul core di gioco.

---

### Tipologie di utenti e use case

- **Giocatore normale**
  - si autentica tramite la pagina `auth`,
  - gestisce i propri deck nella sezione Decks,
  - entra in partite veloci (quick game) o crea/join lobby,
  - gioca le partite nel GameBoard ricevendo prompt di gioco e aggiornamenti real‑time.

- **Spettatore**
  - può connettersi a partite esistenti in modalità sola visualizzazione (flag `spectator` nella connessione socket),
  - vede lo stato della partita ma non può inviare azioni di gioco.

- **Moderatore / Admin**
  - accede a `admin/server-settings`,
  - modifica runtime settings (es. manutenzione, limiti, impostazioni operative),
  - ha ruoli e permessi aggiuntivi (controllati da `AuthMiddleWare` lato backend e `roleUtils` lato client).

---

### Flussi chiave (alto livello)

- **Login & sessione**
  - Il frontend usa NextAuth per autenticare l’utente.
  - Una volta loggato, il client ottiene un `jwtToken` usato:
    - nelle chiamate HTTP verso il game server (middleware `authMiddleware`),
    - nella connessione `socket.io` (`auth.token`) per game/lobby.

- **Creazione / join di una partita**
  1. Il giocatore seleziona un deck (o lo crea/modifica).
  2. Avvia un quick match (`/enter-queue`) o crea una lobby (`/create-lobby`).
  3. Il backend:
     - valida il deck,
     - verifica che non ci siano limiti di manutenzione o di partite attive violati,
     - inserisce il giocatore in una queue o crea una nuova lobby.
  4. Il `GameProvider` sul client apre una connessione WebSocket verso il game server, che aggancia il socket alla lobby corretta.

- **Svolgimento della partita**
  - Il game engine sul backend aggiorna il `gameState` e lo invia via Socket.IO.
  - Il `GameContext` nel frontend:
    - riceve `gamestate` e `lobbystate`,
    - gestisce prompt (popup, scelte, distribuzioni di valori),
    - coordina i componenti UI (GameBoard, carte, popup, suoni).

- **Fine partita / requeue**
  - Alla fine di una partita, i giocatori possono:
    - uscire dalla lobby (cleanup lato server),
    - oppure usare l’azione di requeue per essere rimessi in matchmaking con lo stesso deck.

---

### Perché questa architettura

- **Separazione netta delle responsabilità**
  - Il frontend rimane focalizzato su UX e presentazione (React, MUI, popup, animazioni, preferenze).
  - Il backend incapsula tutta la logica di dominio di Lorcana: deck, engine delle carte, matchmaking, controlli di integrità.

- **Scalabilità e manutenibilità**
  - Socket.IO e Express consentono di scalare il game server (anche con istanze multiple dietro un load balancer, usando eventualmente meccanismi come Redis/ZeroMQ per coordinare).
  - Le regole di gioco sono altamente testate con Jasmine, separate dal layer REST/WebSocket.

- **Esperienza utente moderna**
  - Next.js 16 con App Router garantisce SSR/CSR ibrido, SEO base e performance.
  - React Query riduce la complessità della gestione di stato per i dati remoti.

