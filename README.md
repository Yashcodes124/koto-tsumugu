# KOTO — Japanese Editorial Language Studio

**KOTO** (言葉) is a quiet, editorial Japanese language-learning studio built around print-inspired typography, generous *Ma* (間) negative space, and deliberate single-focus study modes.

Currently in **Phase 1 (Design Foundation & Interactive Interface Shell)** — establishing the complete visual design system, responsive desktop/mobile navigation, learning dashboard, three configurable learning modes, and an interactive Phase 1 lesson preview.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| Framework | React 19 + TypeScript |
| Build & Dev Server | Vite 8 (`port 3000`) |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`, `@theme` tokens in `src/index.css`) |
| Icons | `lucide-react` |
| Fonts | Google Fonts — *Shippori Mincho*, *Zen Kaku Gothic New*, *IBM Plex Mono* |
| Unit Testing | Node built-in `node:test` + `node:assert/strict` executed via `tsx` |
| Persistence (Phase 1) | Browser `localStorage` (`koto_phase1_state_v1`) |

---

## Folder Structure

```text
.
├── index.html                          # Entry HTML, metadata & Google Fonts
├── metadata.json                       # Applet metadata & title
├── package.json                        # Scripts & dependencies
├── vite.config.ts                      # Vite + Tailwind v4 + asset copy plugin
├── docs/
│   ├── DESIGN_SYSTEM.md                # Colors, typography, Ma spacing & UI inventory
│   ├── ARCHITECTURE.md                 # Navigation, modes, lesson flow & state
│   └── PROGRESS_LOG.md                 # Phase-by-phase build & verification log
└── src/
    ├── main.tsx                        # React root mount
    ├── App.tsx                         # Top-level view state & localStorage persistence
    ├── index.css                       # Tailwind v4 @theme tokens, ruby & kanji grid rules
    ├── types/
    │   └── koto.ts                     # Core domain TypeScript interfaces
    ├── data/
    │   └── kotoData.ts                 # Phase 1 seed lessons, modes, specimens & token specs
    ├── utils/
    │   ├── studyLogic.ts               # Pure WCAG contrast, Tokyo pitch contour & progress math
    │   └── studyLogic.test.ts          # Unit tests for studyLogic.ts
    ├── assets/images/                  # Generated editorial study & mode photography
    └── components/
        ├── layout/
        │   └── Navigation.tsx          # Desktop 3-zone header, mobile bottom bar & footer
        ├── ui/
        │   ├── Button.tsx              # Primary, secondary, ghost & seal button variants
        │   ├── EditorialCard.tsx       # Paper/washi cards & fallback-safe EditorialImage
        │   └── ProgressIndicators.tsx  # LinearProgress, MasteryRing & VolumeSpineProgress
        ├── lesson/
        │   ├── FuriganaText.tsx        # Semantic <ruby>/<rt> with always/tap/hidden modes
        │   ├── PitchAccentLine.tsx     # SVG Tokyo pitch-accent mora contour diagram
        │   ├── KanjiSpecimenCard.tsx   # Gallery Kanji viewer with toggleable balance grid
        │   └── LessonRowCard.tsx       # Numbered Volume I lesson row with progress & CTA
        └── views/
            ├── DashboardView.tsx       # Editorial hero, archive KPIs, modes & margin rail
            ├── ModesView.tsx           # 3-mode triptych, live specimen preview & configurator
            ├── LessonPreviewView.tsx   # Working 2-step preview stage across all 3 modes
            └── DesignSystemView.tsx    # Interactive Color & Ma, Typography & Components manual
```

---

## Local Setup & Commands

```bash
# Install dependencies
npm install

# Start local development server (http://localhost:3000)
npm run dev

# Type-check with TypeScript
npm run lint

# Run pure-logic unit tests
npx --yes tsx --test src/utils/studyLogic.test.ts

# Production build
npm run build

# Preview production build
npm run preview
```

---

## Documentation Index

- **[`docs/DESIGN_SYSTEM.md`](./docs/DESIGN_SYSTEM.md)** — Color tokens, WCAG contrast rules, 2+1 typography pairing, *Ma* spatial geometry, and reusable component inventory.
- **[`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md)** — View routing, responsive desktop/mobile navigation contract, the three learning modes, interactive lesson flow, and live progress state.
- **[`docs/PROGRESS_LOG.md`](./docs/PROGRESS_LOG.md)** — Phase-by-phase build history, implemented vs. upcoming scope, and verification status.
