# KOTO Architecture & State

Technical overview of the **KOTO** client-side architecture, navigation shell, learning modes, interactive lesson stage, and live state management as implemented in Phase 1.

---

## 1. Navigation & View Structure

KOTO uses a lightweight client-side view state (`AppView = 'dashboard' | 'modes' | 'lesson' | 'system'`) managed in [`src/App.tsx`](../src/App.tsx), keeping transitions instantaneous without external router overhead during Phase 1.

| View ID | Component | Purpose |
| :--- | :--- | :--- |
| `dashboard` | [`src/components/views/DashboardView.tsx`](../src/components/views/DashboardView.tsx) | Primary landing screen: active lesson hero split, 4-column Study Archive KPI strip, quick 3-mode overview, filterable Volume I lesson sequence, and companion margin rail (`KanjiSpecimenCard`, `VolumeSpineProgress`, 7-day cadence chart). |
| `modes` | [`src/components/views/ModesView.tsx`](../src/components/views/ModesView.tsx) | Three learning-mode selection interfaces: editorial visual triptych, live interactive mode specimen preview, and session parameter configurator. |
| `lesson` | [`src/components/views/LessonPreviewView.tsx`](../src/components/views/LessonPreviewView.tsx) | Working 2-step interactive lesson preview supporting all three learning modes, live Furigana disclosure controls, guided comprehension checks, and completion logging. |
| `system` | [`src/components/views/DesignSystemView.tsx`](../src/components/views/DesignSystemView.tsx) | Living design system manual with three tabs: `Color & Ma` (copyable tokens + live WCAG contrast math), `Typography` (horizontal/vertical + furigana sandbox), and `Components` (live interactive primitive lab). |

### Desktop vs. Mobile Navigation ([`src/components/layout/Navigation.tsx`](../src/components/layout/Navigation.tsx))
- **Desktop (`>= md`):** `TopNavigation` follows a strict 3-zone bar (`h-16`) inside `max-w-[1200px]`:
  1. Single-element wordmark button (`KOTO`) returning to `dashboard`.
  2. Four single-line text links (`Dashboard`, `Modes`, `Lesson`, `System`) with a `2px` Aizome bottom underline on the active view.
  3. One primary CTA (`Begin Study`) that resumes the first `in_progress` lesson.
- **Mobile (`< md`):**
  - Compact sticky top bar (`57px` rendered height) with `KOTO` wordmark and `Begin Study`.
  - Fixed `MobileBottomNav` (`56px` height) with 4 native `<button>` items (`Home`, `Modes`, `Lesson`, `System`), `min-h-[44px]` touch targets, and a top Aizome active bar.
  - Combined sticky chrome totals `113px` (~13.4% of an `844px` mobile viewport), respecting the `<= 15%` mobile sticky cap.

---

## 2. Three Learning Modes

Defined in [`src/data/kotoData.ts`](../src/data/kotoData.ts) (`LEARNING_MODES`) and rendered in [`ModesView.tsx`](../src/components/views/ModesView.tsx) and [`LessonPreviewView.tsx`](../src/components/views/LessonPreviewView.tsx):

| # | Mode ID | Name | Focus & Interactive UI |
| :--- | :--- | :--- | :--- |
| `01` | `script` | **Script & Stroke Atelier** (文字・筆順) | Architectural Kanji study with toggleable 4-quadrant balance grid, stroke counts, and radical decomposition (`青 + 争`). |
| `02` | `reading` | **Reading & Furigana Salon** (読解・振り仮名) | Short editorial passages with graduated Furigana policy (`always`, `tap`, `hidden`) and contextual lexical notes. |
| `03` | `cadence` | **Pitch & Spoken Cadence** (発音・会話) | Tokyo pitch-accent recognition (*Heiban*, *Atamadaka*, *Nakadaka*, *Odaka*) visualized with live SVG `PitchAccentLine` contours. |

In `ModesView`, configuring **Session Duration** (`5 | 12 | 20 min`), **Furigana Support** (`always | tap | hidden`), and **Material Balance** (`balanced | new | review`) immediately updates the Live Interface Preview and passes the resulting `SessionConfig` directly into `LessonPreviewView` when launching a session.

---

## 3. Interactive Lesson Flow (`LessonPreviewView.tsx`)

1. **Entry:** Users enter `lesson` via the header `Begin Study` button, any `LessonRowCard` / `VolumeSpineProgress` spine on the Dashboard, or `Start [Mode] Session` from `ModesView`.
2. **Study Stage:** Displays the two-zone layout:
   - *Left (7 cols):* Mode-specific Japanese study plate (Kanji grid card, Furigana reading passage, or SVG pitch contour) + Editorial Note.
   - *Right (5 cols):* Guided comprehension check (`role="radiogroup"`), `Check Understanding` button, and verified feedback panel pairing explicit icons (`Check` / `AlertCircle`) with status text and explanation.
3. **Completion & Dashboard Sync:** Advancing past the final plate (`2 of 2`) transitions to the completion summary sheet and invokes `onCompletePreview(activeLesson.id, sessionConfig.durationMinutes)`, updating live app state immediately.

---

## 4. State Management & Pure Logic Layer

### Application State ([`src/App.tsx`](../src/App.tsx))
- `activeView`: Current top-level view (`dashboard` default).
- `lessons`: Array of `CuratedLesson` items initialized from `INITIAL_LESSONS` (5 Volume I foundation units).
- `dailyMinutes` (initial `18`, goal `25`): Today's logged study cadence; dynamically updates Saturday's bar in `weeklyCadence`.
- `sessionConfig`: Active `{ mode, durationMinutes, furiganaPolicy, focus }`.
- `activeLessonId`: Tracks which lesson is loaded into `LessonPreviewView`.
- **Persistence:** `lessons`, `dailyMinutes`, and `sessionConfig` synchronize to `window.localStorage` under key `koto_phase1_state_v1` with safe try/catch fallbacks.

### Pure Domain Logic ([`src/utils/studyLogic.ts`](../src/utils/studyLogic.ts))
All mathematical and state-transformation logic is decoupled from React components and unit-tested in [`src/utils/studyLogic.test.ts`](../src/utils/studyLogic.test.ts):
- `getContrastRatio(hexA, hexB)` & `getWcagGrade(ratio)` — sRGB relative luminance WCAG 2.1 verification.
- `buildPitchContour(morae, dropIndex)` — Computes Tokyo Japanese H/L mora sequences, pattern classification (`Heiban` / `Atamadaka` / `Nakadaka` / `Odaka`), particle `が` pitch transition, and SVG polyline coordinates.
- `filterLessonsByMode(lessons, mode)` — Mode-based lesson filtering for the Dashboard sequence.
- `applyLessonProgress(lessons, lessonId, newProgress)` — Immutable lesson progress & status transition (`upcoming` → `in_progress` → `completed`).
- `summarizeArchiveProgress(lessons)` & `calculateCompletionPercent(completed, total)` — Archive completion totals and daily goal percentages.

---

## 5. Scope Boundary (Implemented vs. Upcoming)

- **Implemented (Phase 1):** Complete visual design system, responsive desktop/mobile navigation, learning dashboard with live local state, 3 configurable learning-mode selection interfaces, reusable UI/lesson primitives, 2-step interactive lesson preview per mode, and pure-logic unit tests.
- **Upcoming Phases (Not Yet Implemented):** Full multi-volume JLPT N5–N1 curriculum, native Japanese audio playback/TTS for pitch cadence, interactive canvas stroke-order drawing validation, spaced-repetition scheduling backend, and user accounts/cloud sync.
