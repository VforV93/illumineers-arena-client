## Illumineers Arena – Primitives shadcn/ui per la nuova UI

### Principio: NON basarsi sulla UI vecchia

- **Non** usare la UI esistente (MUI o altro) come riferimento visivo o di layout.
- **Non** “mappare” o “sostituire 1:1” componenti vecchi con componenti nuovi per somigliare al passato.
- Dal codice esistente si estrae **solo**:
  - **Cosa deve fare** l’app (flussi, dati, comportamenti, feature).
  - **Dove** quelle funzionalità sono usate (quali pagine, quali componenti).
- **Tutto il resto** (aspetto, layout, gerarchia visiva, pattern UI) si **ridisegna da zero** usando shadcn/ui e Tailwind come base per la **nuova** interfaccia.

---

### Project reference and documentation

- Come riferimento di progetto, usare la documentazione in **`agent/docs`** per contesto, decisioni architetturali e convenzioni.

---

### Cosa mantenere (solo funzionale)

Dall’inventario del codebase si identificano **solo** le funzionalità da preservare, non il modo in cui sono presentate:

- **Flussi**: login, lobby, creazione partita, deck, preferenze, admin, ecc.
- **Dati e API**: stessi endpoint, stessi contesti (User, Game, React Query), stessi dati dove servono.
- **Comportamenti**: logout, leave lobby, salva preferenze, validazioni, messaggi di errore, manutenzione, ecc.
- **Gameboard**: escluso dal refactor UI per ora (resta su MUI).

Layout, colori, disposizione, “dove mettere il menu”, “come appare un form” sono **scelte di design nuove**, non derivate dalla vecchia UI.

---

### Primitives shadcn/ui (base per la nuova UI)

Set di primitives da usare sotto `src/app/_components/ui/**` per costruire la **nuova** interfaccia:

- **Buttons**: `Button`
- **Form e input**: `Input`, `Textarea`, `Select`, `Checkbox`, `Switch` (e in seguito `Slider`, `RadioGroup` se servono)
- **Overlay e feedback**: `Dialog`, `AlertDialog`, `Popover`, `DropdownMenu`, `Tooltip`
- **Layout e contenuto**: `Card`, `Tabs`, `Skeleton`
- **Notifiche**: `Sonner` (o simile) per toast, con helper di progetto

Stile: usare il default shadcn (o una theme custom definita **per il nuovo design**), non per emulare la vecchia UI.

---

### Wrappers di progetto (`App*`)

Per non esporre i dettagli di shadcn al resto dell’app, si usano wrapper:

- **`AppButton`**: varianti (primary, secondary, danger, ghost) definite per la **nuova** UI.
- **`AppInput`** / **`AppTextarea`**: label, helper text, error, `fullWidth` come serve al nuovo design.
- **`AppSelect`**: selezione valore in form (QuickGame, CreateGame, Preferences, ecc.).
- **`AppCheckbox`** / **`AppSwitch`**: boolean con label/descrizione, stile allineato al nuovo design.
- **`AppDialog`**: header, footer, chiusura; per conferme e contenuti modali.
- **`AppCard`**: superfici per card, riepiloghi, pannelli (home, deck, lobby, ecc.).
- **`AppTabs`**: navigazione a tab (preferenze, dettaglio deck, ecc.).

Posizione: `src/app/_components/ui/AppButton/AppButton.tsx` (e storie Storybook) e analoghi per gli altri.

---

### Uso dei primitives (senza “mapping” dalla vecchia UI)

- **Pulsanti e azioni**: `AppButton` (primary/secondary/danger/ghost) e, se serve, `Button` con `size="icon"`.
- **Testo e textarea**: `AppInput`, `AppTextarea`; validazione e messaggi via stato React (e eventuale pattern Form).
- **Selezione e menu**: valore singolo → `AppSelect`; menu contestuali (profilo, “more”) → `DropdownMenu`; conferme → `AppDialog` / `AlertDialog`.
- **Boolean**: `AppCheckbox`, `AppSwitch` dove servono toggle nel nuovo layout.
- **Modali**: `AppDialog` per contenuti e conferme.
- **Overlay**: preview, info piccoli → `Popover`; tooltip → `Tooltip`.
- **Superfici e sezioni**: `AppCard`; layout con HTML semantico e Tailwind.
- **Tab**: `AppTabs` dove il nuovo design prevede tab.
- **Feedback globale**: toast con Sonner (o equivalente).

Nessuna di queste scelte è “per sostituire MUI”: sono i mattoni della **nuova** UI.

---

### Token e theme (per il nuovo design)

Quando si customizzano colori e tipografia, farlo **per il nuovo design** (brand Illumineers, accessibilità, leggibilità), non per “avvicinarsi” al tema MUI vecchio:

- Usare token semantici (`--primary`, `--background`, `--card`, `--destructive`, ecc.) e Tailwind.
- **Sempre** abbinare sfondo e testo con contrasto sufficiente; preferire coppie semantiche (`bg-background` + `text-foreground`, ecc.).
- Tipografia e spacing: definiti in base al nuovo design system, non al tema MUI.

---

### Linee guida

- **Nuovi componenti**: usare i wrapper `App*` e Tailwind; stile e layout in linea con la **nuova** UI.
- **Componenti da riimplementare**: mantenere **solo** dati, flussi e comportamenti; **ridisegnare** struttura e aspetto con primitives shadcn e Tailwind.
- **Gameboard**: resta su MUI; non usare questi primitives finché non ci sarà un refactor dedicato.
- **Non** prendere come riferimento visivo o di layout la UI esistente; identificare solo cosa deve **fare** l’app e rifare il resto da zero.
- **Storybook**: per **ogni** componente nuovo o rifattorizzato aggiungere **sempre** un file `*.stories.tsx` (o `*.stories.mdx`) co‑locato al componente, che documenti stati e utilizzo. Considerarlo un passo obbligatorio prima di dare il task per completato.
