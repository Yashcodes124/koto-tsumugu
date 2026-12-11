# KOTO Design System

Visual and interaction specification for **KOTO — Japanese Editorial Language Studio**. All tokens are defined in [`src/index.css`](../src/index.css) and surfaced interactively inside the live app via [`src/components/views/DesignSystemView.tsx`](../src/components/views/DesignSystemView.tsx).

---

## 1. Color System (60 / 30 / 10 Budget)

KOTO uses a strictly cool-neutral archival palette inspired by Japanese bookmaking and natural pigments—never mixing warm and cool neutrals, and never conveying critical state through color alone.

| Token (`src/index.css`) | Name (Japanese) | Hex | Budget | Primary Role | Contrast Pairing |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `--color-washi` | Washi Canvas (白練) | `#F6F7F5` | 60% Canvas | Primary page canvas | `16.91:1` (AAA) vs Sumi Ink |
| `--color-paper` | Archival Paper (胡粉) | `#FFFFFF` | 60% Canvas | Elevated editorial cards & specimens | `18.18:1` (AAA) vs Sumi Ink |
| `--color-mist` | Soft Mist | `#ECEEEB` | 30% Structure | Segmented tab rails & subtle hovers | Structural surface |
| `--color-hairline` | Hairline Rule (薄鼠) | `#DFE2DD` | 30% Structure | 1px card boundaries & section rules | Structural divider |
| `--color-hairline-strong` | Hairline Strong | `#C9CEC7` | 30% Structure | Secondary button borders & kanji grid frame | Structural divider |
| `--color-sumi` | Sumi Ink (墨) | `#141615` | 30% Structure | Headlines, Kanji specimens, primary ink | `16.91:1` (AAA) vs Washi |
| `--color-graphite` | Graphite Prose (消炭) | `#454B48` | 30% Structure | Body descriptions, translations, notes | `8.89:1` (AAA) vs Paper |
| `--color-ash` | Stone Ash (灰汁) | `#656C68` | 30% Structure | Furigana ruby text, quiet unboxed metadata | `5.25:1` (AA) vs Paper |
| `--color-aizome` | Aizome Indigo (藍染) | `#1E3A5F` | 10% Accent | Primary buttons, active navigation, pitch lines | `11.49:1` (AAA) vs White |
| `--color-aizome-hover` | Aizome Hover | `#152B47` | 10% Accent | Primary action hover state | `14.54:1` (AAA) vs White |
| `--color-aizome-soft` | Aizome Soft | `#EAF0F6` | 10% Accent | Selected option tint & active surfaces | Subtle highlight |
| `--color-shu` | Shu Seal Crimson (朱) | `#B33A2E` | 10% Accent | Pitch downstep `┐` markers, seal buttons, errors | `5.83:1` (AA) vs White |
| `--color-tokiwa` | Tokiwa Pine (常磐) | `#2B5942` | 10% Accent | Mastered/completed status (always paired with text + icon) | `8.13:1` (AAA) vs White |
| `--color-kitsune` | Kitsune Ochre | `#8A5D1F` | 10% Accent | Reserved warm archival highlight | `5.75:1` (AA) vs White |

> Contrast ratios in the live `System` tab are calculated programmatically via `getContrastRatio()` and `getWcagGrade()` in [`src/utils/studyLogic.ts`](../src/utils/studyLogic.ts).

---

## 2. Typography Specification (2 + 1 Pairing)

Loaded via Google Fonts in [`index.html`](../index.html) and mapped to Tailwind utilities in [`src/index.css`](../src/index.css). Proportional Japanese metrics (`font-feature-settings: "palt" 1`) are enabled globally.

| Role | Font Family | Utility | Weight | Size & Rhythm | Usage |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Display & Literary Serif** | `Shippori Mincho` | `font-serif` | `400`, `500`, `600`, `700` | Hero: `2rem–2.75rem`, LH `1.18`; Headings: `1.25rem–1.625rem` | Wordmark, hero titles, section headings, Kanji canvases, literary Japanese passages |
| **UI & Bilingual Body Sans** | `Zen Kaku Gothic New` | `font-sans` | `400`, `500`, `700` | Body: `14px–16px`, LH `1.5–1.85`; Meta: `12px–13px` | Controls, English prose, Japanese UI labels, `<rt>` furigana guides |
| **Tabular Metrics & Specs** | `IBM Plex Mono` | `font-mono` | `400`, `500` | `11px–14px`, always paired with `tabular-nums` | Study durations, percentages, chapter indices (`01.`), pitch drop `[2]`, hex tokens |

### Japanese Typesetting Rules
- **Furigana (`<ruby>` / `<rt>`):** `rt` is set at `0.44em` in `Zen Kaku Gothic New`, `color: var(--color-ash)`. Containers using `FuriganaText` enforce `leading-[2.3]` so phonetic guides never collide across wrapped lines.
- **Vertical Writing (`Tate-gaki`):** Supported via `.writing-vertical` (`writing-mode: vertical-rl; text-orientation: mixed;`) and demonstrated interactively in the `System → Typography` sandbox.
- **Word Integrity:** Mixed English/Japanese headings (such as comprehension prompts in `LessonPreviewView`) use `[word-break:keep-all]` to prevent mid-word kana breaks, while headings globally apply `text-wrap: balance`.

---

## 3. Spatial & Structural Rules (*Ma* — 間)

- **Content Container:** Centered `max-w-[1200px]` canvas with responsive horizontal padding (`px-4 sm:px-6 lg:px-8`).
- **Single-Level Elevation:** Cards use flat `1px solid #DFE2DD` hairline borders (`bg-paper` on `bg-washi`) without nested cards-within-cards or thick left accent bars.
- **Radius Scale:** `4px` (`rounded-[4px]`) for buttons, inputs, tabs, and inner specimen frames; `6px` (`rounded-[6px]`) for outer editorial cards.
- **Zero-Pill Metadata:** Static metadata (JLPT level, volume, duration, mode name) renders as unboxed inline text separated by typographic `·` dividers.
- **Touch & Motion Budgets:** Interactive targets maintain `≥ 40px` height (`≥ 44px` on mobile bottom navigation). Micro-interactions animate only compositor properties (`transform`, `opacity`, colors) within `150ms` using `cubic-bezier(0.16, 1, 0.3, 1)`, honoring `prefers-reduced-motion`.

---

## 4. Reusable Component Inventory

### Primitive UI Components (`src/components/ui/`)

| Component | File | Key Props | Notes |
| :--- | :--- | :--- | :--- |
| `Button` | `src/components/ui/Button.tsx` | `variant?: 'primary' \| 'secondary' \| 'ghost' \| 'seal'`, `size?: 'sm' \| 'md' \| 'lg'`, `fullWidth?`, `iconLeft?`, `iconRight?` | Single-line (`whitespace-nowrap`), `focus-visible` Aizome outline, accessible disabled states. |
| `EditorialCard` | `src/components/ui/EditorialCard.tsx` | `variant?: 'paper' \| 'washi' \| 'subtle'`, `padding?: 'none' \| 'md' \| 'lg'` | Archival sheet wrapper with hairline border. |
| `EditorialImage` | `src/components/ui/EditorialCard.tsx` | `src`, `alt`, `caption?`, `aspectClass?`, `fallbackGlyph?`, `fallbackTitle?` | Sets `referrerPolicy="no-referrer"` and renders a styled typographic fallback if an image fails to load. |
| `LinearProgress` | `src/components/ui/ProgressIndicators.tsx` | `value`, `label?`, `metaText?`, `tone?: 'aizome' \| 'tokiwa' \| 'sumi'` | `3px` hairline track with `role="progressbar"` and compositor `scaleX` fill. |
| `MasteryRing` | `src/components/ui/ProgressIndicators.tsx` | `value`, `size?`, `label`, `sublabel?` | Minimalist SVG circular gauge with tabular percentage center. |
| `VolumeSpineProgress` | `src/components/ui/ProgressIndicators.tsx` | `lessons`, `onSelectLesson?` | Archive bookshelf visual; each lesson is an interactive vertical book spine that fills proportionally. |

### Japanese Lesson Components (`src/components/lesson/`)

| Component | File | Key Props | Notes |
| :--- | :--- | :--- | :--- |
| `FuriganaText` | `src/components/lesson/FuriganaText.tsx` | `segments: RubySegment[]`, `policy?: 'always' \| 'tap' \| 'hidden'` | Semantic `<ruby>` renderer; `tap` mode turns each Kanji segment into an accessible toggle button with a tight dotted baseline underline. |
| `PitchAccentLine` | `src/components/lesson/PitchAccentLine.tsx` | `word: PitchWord`, `compact?` | SVG Tokyo pitch contour rendered from `buildPitchContour()`; marks downstep mora in Shu Crimson with `┐` and shows particle `が`. |
| `KanjiSpecimenCard` | `src/components/lesson/KanjiSpecimenCard.tsx` | `specimen: KanjiSpecimen`, `onPractice?` | Gallery Kanji canvas with toggleable 4-quadrant `.kanji-grid-bg` balance grid, Furigana toggle, On/Kun readings, and radical breakdown. |
| `LessonRowCard` | `src/components/lesson/LessonRowCard.tsx` | `lesson: CuratedLesson`, `onOpen` | Horizontal lesson list row with editorial numbering, status icon + text label, `LinearProgress`, and contextual action (`Review` / `Resume` / `Preview`). |
