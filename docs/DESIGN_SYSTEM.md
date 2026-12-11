# KOTO — Japanese Adventure Learning Design System

This document defines the visual language, color system, typography, illustration catalog, tactile game-UI primitives, and animation architecture for the **KOTO Japanese Adventure Learning** transformation.

---

## 1. Visual Direction & Personality

KOTO transitioned from a muted editorial magazine aesthetic to a **bright, encouraging Japanese daylight adventure world** inspired by Duolingo's tactile clarity, LingoDeer's structured Japanese presentation, and Studio Ghibli / Japanese RPG overworld storytelling.

Core design principles:
- **Warm & Encouraging:** Characters greet learners, explain concepts briefly, react visibly to correct and incorrect answers, and celebrate completed milestones without stern exam framing.
- **60–30–10 Color Discipline:** Bright sky-washi daylight canvas (60%), crisp white elevated cards and subtle borders (30%), and vibrant Japanese-inspired accents reserved strictly for interactive actions, map beacons, and progress feedback (10%).
- **Zero-Pill Metadata:** Status labels, tracks, and XP metadata use clean inline text separated by `·` rather than pill-badge clutter.
- **Dual-Coded Semantic Feedback:** Correct, retry, locked, and active states always combine color with explicit iconography (`CheckCircle2`, `XCircle`, `Lock`, `Play`) and clear human text labels.

---

## 2. Color Tokens (`src/index.css`)

| Role | Token | Hex | Usage |
| :--- | :--- | :--- | :--- |
| Dominant Canvas | `--color-canvas` | `#F6F8FC` | Crisp daylight sky-washi page ground |
| Subtle Surface | `--color-canvas-subtle` | `#EDF2F9` | Locked cards, recessed trays, secondary tints |
| Structural Card | `--color-surface` | `#FFFFFF` | Primary cards, lesson stage, sidebar rail |
| Hairline Border | `--color-border-soft` | `#DCE4F0` | Card edges, dividers, tile outlines |
| Primary Ink | `--color-ink` | `#172033` | Display titles, Japanese script, primary text |
| Secondary Ink | `--color-ink-secondary` | `#475569` | Body prose, supporting descriptions |
| Muted Ink | `--color-ink-muted` | `#64748B` | Captions, romaji hints, metadata |
| Primary CTA / Active | `--color-torii` / `--color-torii-dark` | `#E5484D` / `#C23035` | Torii Vermilion primary quest actions & active beacons |
| Brand / Navigation | `--color-indigo-wave` / `--color-indigo-deep` | `#2563EB` / `#1D4ED8` | Indigo Wave navigation active state, audio buttons, tiles |
| Mastery / Correct | `--color-matcha` / `--color-matcha-dark` | `#16A34A` / `#15803D` | Completed quests, positive feedback, speaking studio |
| Streak / XP / Caution | `--color-yuzu` / `--color-yuzu-bright` | `#D97706` / `#F59E0B` | Streaks, XP rewards, gentle retry encouragement |
| N5 Accent | `--color-sakura` | `#DB2777` | Sakura District highlights & achievement banners |
| Harbor Accent | `--color-sky-harbor` | `#0284C7` | Hiragana Harbor & Foundation track bars |

---

## 3. Typography (2+1 System)

Loaded via Google Fonts in `index.html`:

1. **Display & UI Headings:** `Outfit` (`500`, `600`, `700`, `800`) — Friendly geometric headings with `text-wrap: balance` to prevent orphan words.
2. **Body & Japanese Script:** `Zen Maru Gothic` (`400`, `500`, `700`) — Softly rounded, highly legible Hiragana, Katakana, Kanji, and English prose.
3. **Metrics & Romaji:** `IBM Plex Mono` (`500`, `600`) paired with `.tabular-nums` (`font-variant-numeric: tabular-nums`) for XP, streaks, progress ratios, and romaji cues.

---

## 4. Tactile Game-UI Primitives

Defined in `src/index.css`:
- **`.btn-tactile-torii`**, **`.btn-tactile-indigo`**, **`.btn-tactile-matcha`:** Crisp `4px` bottom bevel buttons that press down smoothly (`translateY(2px)`) in `140ms` using `cubic-bezier(0.16, 1, 0.3, 1)`.
- **`.tile-tactile`:** Interactive option cards and Japanese sentence-building word tiles with `2px` border + `4px` tactile bottom edge and Indigo hover highlight.
- **Measured Media Scrims:** Environment backdrops on `HomeView` and `JourneyMapView` apply high-contrast bottom scrims (`from-[#0F172A]/92 via-[#0F172A]/45 to-transparent`) so white captions remain legible over sunlit illustrations.

---

## 5. Generated Artwork & Cast Catalog (`src/data/assets.ts`)

All primary illustrations were generated with Gemini image generation and saved locally under `src/assets/images/` (copied into `dist/src/assets` during production builds via `vite.config.ts`):

| Asset Key | File | Aspect | Role |
| :--- | :--- | :--- | :--- |
| `worldMap` | `koto_world_map_1797011291668.jpg` | `16:9` | Interactive Japanese adventure map spanning all 6 regions |
| `companionMochi` | `koto_companion_mochi_1797011291594.jpg` | `1:1` | Mochi (Shiba-fox spirit guide) welcoming portrait |
| `companionCelebrate` | `koto_companion_celebrate_1797011294213.jpg` | `1:1` | Mochi leaping in victory with sakura petals & origami stars |
| `envHarborMarket` | `koto_env_harbor_market_1797011294885.jpg` | `16:9` | Hiragana Harbor & Katakana Market coastal boardwalk scene |
| `envSakuraVillage` | `koto_env_sakura_village_1797011295361.jpg` | `16:9` | Foundation Village & N5 Sakura District blossom bridge scene |
| `envKyotoMountain` | `koto_env_kyoto_mountain_1797011296226.jpg` | `16:9` | N4 Kyoto torii path & N3 Mountain Journey alpine vista |

### Original Character Cast (`src/data/characters.ts` & `src/components/character/CompanionAvatar.tsx`)
- **Mochi (`モチ`):** Primary learning companion using generated portraits with mood-driven animated rings and poses (`happy`, `explaining`, `encouraging`, `celebrating`, `listening`).
- **Hana (`ハナ`):** Harbor baker & market host (custom illustrated SVG portrait) guiding Hiragana Harbor & Katakana Market.
- **Ren (`レン`):** Lantern-maker & storyteller (custom illustrated SVG portrait) guiding Foundation Village & N5 Sakura District.
- **Sora (`ソラ`):** Mountain trail guide (custom illustrated SVG portrait) previewing N4 Kyoto & N3 Mountain Journey.

---

## 6. Animation & Reduced Motion (`src/components/ui/AdventureMotion.tsx`)

All Motion animations live inside `<MotionConfig reducedMotion="user">` in `src/App.tsx` and animate compositor-only properties (`transform`, `opacity`):
- **`AnimatedProgressBar`:** Smooth `scaleX` progress bars for daily XP, lesson steps, review strength, and JLPT track mastery.
- **`FloatingPetals`:** Subtle drifting sakura petals in the Home hero, disabled automatically under `prefers-reduced-motion: reduce`.
- **`CelebrationBurst`:** Radiating festive confetti anchored behind Mochi's celebratory portrait on lesson completion without obscuring text.
- **View & Exercise Transitions:** `<AnimatePresence mode="wait">` transitions across tabs, lesson stages, practice sets, and review flashcards.
