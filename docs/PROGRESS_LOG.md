# KOTO Build & Progress Log

Living phase-by-phase tracker for **KOTO — Japanese Editorial Language Studio**. Update this file in place as new phases are built and verified.

---

## Phase 1 — Design Foundation & Working Interface Shell (`Completed`)

**Date:** 2026-12-11  
**Goal:** Research Japanese editorial UI/typography and deliver the complete visual design system, responsive navigation, learning dashboard, three learning-mode selection interfaces, reusable UI/lesson primitives, and an interactive Phase 1 lesson preview—without building the full curriculum yet.

### Key Deliverables Implemented
- **Design Tokens & Typography (`index.html`, `src/index.css`, `metadata.json`):**
  - Configured *Shippori Mincho*, *Zen Kaku Gothic New*, and *IBM Plex Mono* via Google Fonts.
  - Defined 60-30-10 cool-neutral Washi/Sumi/Aizome/Shu color tokens, semantic `<ruby>`/`<rt>` furigana styles, `.writing-vertical` support, `.kanji-grid-bg` balance grid, and `prefers-reduced-motion` rules.
- **Editorial Photography (`src/assets/images/`):**
  - Generated 4 cohesive Japanese editorial photographs (`koto_hero_study`, `koto_mode_script`, `koto_mode_reading`, `koto_mode_cadence`).
- **Core Types, Data & Pure Logic (`src/types/koto.ts`, `src/data/kotoData.ts`, `src/utils/studyLogic.ts`):**
  - Modeled Phase 1 Volume I lessons, 3 learning modes, Kanji specimen (`静`), 4 Tokyo pitch-accent specimens, and design token specs.
  - Built pure functions for WCAG 2.1 contrast calculation, Tokyo pitch-accent SVG contour geometry, and immutable progress updates (`src/utils/studyLogic.test.ts`).
- **Reusable Component Library (`src/components/ui/`, `src/components/lesson/`):**
  - Built `Button`, `EditorialCard`, `EditorialImage`, `LinearProgress`, `MasteryRing`, `VolumeSpineProgress`, `FuriganaText`, `PitchAccentLine`, `KanjiSpecimenCard`, and `LessonRowCard`.
- **Views & Navigation (`src/components/layout/Navigation.tsx`, `src/components/views/`, `src/App.tsx`):**
  - Implemented 3-zone desktop `TopNavigation`, 13.4%-height mobile sticky header + `MobileBottomNav`, `DashboardView`, `ModesView`, `LessonPreviewView`, and `DesignSystemView`, wired with `localStorage` persistence (`koto_phase1_state_v1`).
- **Living Documentation (`README.md`, `docs/DESIGN_SYSTEM.md`, `docs/ARCHITECTURE.md`, `docs/PROGRESS_LOG.md`):**
  - Documented verified file paths, design tokens, component props, architecture, and phase boundaries.

### Verification Status
- **Unit Tests:** `npx --yes tsx --test src/utils/studyLogic.test.ts` — 3/3 suites passing (WCAG contrast ratios, pitch-accent contours, lesson progress math).
- **Type Check & Build:** `npm run lint` (`tsc --noEmit`) and `npm run build` (`vite build`) — passing with zero errors.
- **Live Browser Review (Headless Chromium):**
  - Verified desktop (`1440x900`) and mobile (`390x844`, `0px` horizontal overflow, `113px` total sticky chrome) across `Dashboard`, `Modes`, `Lesson`, and `System` with zero console errors.
  - Polished tap-to-reveal dotted underline spacing in `FuriganaText`, Japanese heading word-breaking (`[word-break:keep-all]`), `LessonPreviewView` progress bar framing, mobile hero CTA stacking, and contrast pair labels in `DesignSystemView`.

---

## Upcoming Planned Milestones (`Not Yet Started`)

| Phase | Planned Scope | Status |
| :--- | :--- | :--- |
| **Phase 2 — Curriculum Engine & Study Decks** | Expand Volume I–III lessons across Script, Reading, and Cadence modes with structured lesson data and unit progression rules. | Planned |
| **Phase 3 — Audio, Pitch Playback & Stroke Practice** | Add native audio/TTS playback with slow/natural pacing for `Pitch & Spoken Cadence` and interactive stroke-order canvas practice for `Script & Stroke Atelier`. | Planned |
| **Phase 4 — Spaced Repetition & Cloud Sync** | Add SRS review scheduling, user authentication, and persistent cross-device study history. | Planned |
