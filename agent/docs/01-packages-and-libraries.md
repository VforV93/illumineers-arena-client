## Packages and Libraries

### Client (`illumineers-arena-client`)

- **Core framework**
  - `next@16` (Next.js App Router, `src/app` as root)
  - `react@19` and `react-dom@19`

- **UI / Styling**
  - `@mui/material`, `@mui/icons-material`
  - `@emotion/react`, `@emotion/styled`
  - Custom fonts wired through `layout.tsx` and `fonts.ts`

- **State & Data Fetching**
  - `@tanstack/react-query` for client‑side queries (`_hooks/queries/**`)

- **Authentication & security**
  - `next-auth` for authentication in the Next.js layer
  - `jsonwebtoken` for client‑side JWT handling

- **Realtime / WebSocket**
  - `socket.io-client` for WebSocket communication with the game server (`Game.context.tsx`)

- **Utilities**
  - `date-fns` for date formatting
  - `html-react-parser` for rendering HTML snippets on the client
  - `react-icons` (e.g. `FaDiscord`)
  - `react-confetti` for visual celebration effects
  - `uuid` for unique identifiers

- **Tooling / Dev**
  - `typescript`
  - `eslint`, `eslint-config-next`, `@stylistic/eslint-plugin`

### Backend (`illumineers-arena`)

- **Runtime & Server**
  - `express` as main HTTP server
  - `socket.io` as WebSocket server (path `/ws`)
  - `cors` for CORS configuration

- **Database & Storage**
  - `mongodb` + `@types/mongodb`
  - Helper scripts for seeding data (`populate-default-decks`, dev users, etc.)

- **Auth & Security**
  - `jsonwebtoken`
  - Custom middleware in `middleware/AuthMiddleWare` for protected endpoints and role enforcement

- **Tooling / Dev & Test**
  - `typescript`, `ts-node`, `tsc-watch`
  - `eslint`, `typescript-eslint`, additional ESLint plugins
  - `jasmine` + reporters for the test suite (`test/**`)
  - `nodemon`, `concurrently`, `rimraf`

- **Other**
  - `winston` + `winston-daily-rotate-file` for logging
  - `zeromq` (future integrations / IPC)
  - `underscore`, `seedrandom`, and other internal utilities

