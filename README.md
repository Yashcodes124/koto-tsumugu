# KOTO — Japanese Adventure Learning

**KOTO** (言葉) is an interactive Japanese adventure language-learning application inspired by the playful clarity of Duolingo, the structured Japanese pedagogy of LingoDeer, and classic Japanese RPG world exploration.

Learners travel across an illustrated Japanese world alongside **Mochi** (モチ) and a recurring cast of original local guides—progressing from **Hiragana Harbor** and **Katakana Market** through **Foundation Village** and **N5 Sakura District**, with visible milestones ahead in **N4 Kyoto** and **N3 Mountain Journey**.

---

## Product Highlights (Milestone 2: Product Transformation)

- **Original Illustrated World & Cast:** Custom Gemini-generated anime-inspired world map, companion portraits (default & celebratory), and three scenic Japanese environments paired with four recurring guides (*Mochi*, *Hana*, *Ren*, *Sora*).
- **6-Destination Navigation:** Responsive desktop left navigation rail and mobile compact header + bottom tab bar covering **Home**, **Learning Journey**, **Practice**, **Speaking**, **Review**, and **Profile**.
- **Interactive Japanese Adventure Map:** Six clickable illustrated landmarks showing `Completed`, `Active`, `Available`, and `Locked` quests with animated transitions and environment showcases.
- **Complete Foundation-to-N5 Curriculum (8 Playable Lessons):**
  1. Hiragana Recognition (`あ・い・う・え・お`)
  2. Basic Greetings (`あいさつ`)
  3. Katakana Recognition (`カタカナの看板`)
  4. Self-Introduction (`じこしょうかい`)
  5. Basic Vocabulary (`まいにちのことば`)
  6. Introductory Grammar (`〜は〜です・か`)
  7. Particle Exercises (`は・を・に・で・の`)
  8. Sentence Construction (`ぶんをつくろう`)
- **Dedicated Learning Studios:**
  - **Practice:** Separate interactive activities for *Vocabulary*, *Grammar*, *Kanji* (with readings & visual clues), and *Sentence Construction* (interactive word tiles).
  - **Speaking:** Multi-turn RPG *Conversations*, visual *Pronunciation & Tokyo Pitch-Accent* contour guide, and audio-first *Listening Check* powered by browser `ja-JP` Speech Synthesis.
  - **Review:** Spaced-repetition *Review Sanctuary* with audio, revealable meaning/examples, memory strength tracking, and XP rewards.
  - **Profile:** Traveler rank, streak & XP stats, **Foundation → N5 → N4 → N3** progress bars, Achievement Medals, and a cleanly separated **JLPT N5 Readiness Assessment**.
- **Supabase-Ready Data Layer:** Progress state is decoupled behind `ProgressRepository` (`src/services/progressRepository.ts`), currently backed by `localStorage` so Supabase can be swapped in without modifying UI components.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| Framework | React 19 + TypeScript |
| Build & Dev Server | Vite 8 (`port 3000`) |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`, `@theme` tokens in `src/index.css`) |
| Motion | `motion` (`motion/react` with `<MotionConfig reducedMotion="user">`) |
| Icons | `lucide-react` + custom SVG adventure emblems (`IllustrationIcons.tsx`) |
| Audio | Web Speech API (`ja-JP` normal & slow speed) + Web Audio API feedback chimes |
| Fonts | Google Fonts — *Outfit*, *Zen Maru Gothic*, *IBM Plex Mono* |
| Unit Testing | Node built-in `node:test` + `node:assert/strict` executed via `tsx` |
| Persistence (Current) | `LocalStorageProgressRepository` (`koto_adventure_progress_v1`) behind `ProgressRepository` |

---

## Folder Structure

```text
.
├── index.html                                  # Entry HTML, metadata & Google Fonts
├── metadata.json                               # Applet metadata
├── package.json                                # Scripts & dependencies
├── vite.config.ts                              # Vite + Tailwind v4 + asset copy plugin
├── docs/
│   ├── DESIGN_SYSTEM.md                        # Daylight Adventure tokens, typography, art assets & motion
│   ├── ARCHITECTURE.md                         # App shell, views, curriculum engine, audio & repository layer
│   └── PROGRESS_LOG.md                         # Milestone-by-milestone transformation & verification log
└── src/
    ├── main.tsx                                # React root mount
    ├── App.tsx                                 # MotionConfig shell, 6-tab routing, lesson runner & repository sync
    ├── index.css                               # Daylight Adventure palette, tactile RPG bevels & petal animations
    ├── types/
    │   └── adventure.ts                        # Domain types for world map, lessons, exercises, reviews & progress
    ├── data/
    │   ├── assets.ts                           # Centralized manifest for generated Gemini artwork paths
    │   ├── characters.ts                       # Recurring original cast (Mochi, Hana, Ren, Sora) & reaction lines
    │   ├── curriculum.ts                       # 6 regions, 8 playable Foundation-N5 lessons, N4/N3 milestones & badges
    │   ├── practiceData.ts                     # Vocabulary, Grammar, Kanji & Sentence Construction drills
    │   └── speakingData.ts                     # Guided RPG conversations, pitch-accent words & listening prompts
    ├── services/
    │   └── progressRepository.ts               # Abstract ProgressRepository interface + localStorage implementation
    ├── utils/
    │   ├── progression.ts                      # Pure unlock rules, XP/rank curve, review deck & achievement checks
    │   ├── progression.test.ts                 # Deterministic unit tests for progression.ts
    │   ├── audio.ts                            # Japanese Web Speech playback & Web Audio chime synthesizer
    │   ├── studyLogic.ts                       # Reusable Tokyo pitch-accent contour math & WCAG helpers
    │   └── studyLogic.test.ts                  # Unit tests for studyLogic.ts
    ├── assets/images/                          # Generated anime-inspired world map, Mochi & environment artwork
    └── components/
        ├── layout/
        │   └── AppShell.tsx                    # Responsive desktop rail + mobile top/bottom tab navigation
        ├── character/
        │   └── CompanionAvatar.tsx             # Expressive Mochi portraits, cast SVG avatars & speech cards
        ├── ui/
        │   ├── AdventureMotion.tsx             # AnimatedProgressBar, FloatingPetals & CelebrationBurst
        │   └── IllustrationIcons.tsx           # Custom Japanese adventure SVG emblems
        ├── lesson/
        │   └── LessonRunnerView.tsx            # Explanation -> Examples -> Practice/Assessment -> Celebration
        └── views/
            ├── HomeView.tsx                    # Companion welcome, daily goal, streak, XP, continue CTA & side quests
            ├── JourneyMapView.tsx              # Interactive illustrated Japan world map & region quest list
            ├── PracticeView.tsx                # Vocabulary, Grammar, Kanji & Sentence Construction studio
            ├── SpeakingView.tsx                # Conversations, Pronunciation pitch guide & Listening check
            ├── ReviewView.tsx                  # Spaced-repetition recall sanctuary & concept strength list
            └── ProfileView.tsx                 # Rank, stats, Foundation-to-N3 bars, badges & JLPT N5 check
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

# Run unit tests
npx --yes tsx --test src/utils/progression.test.ts src/utils/studyLogic.test.ts

# Production build
npm run build
```

---

## Documentation Index

- **[`docs/DESIGN_SYSTEM.md`](./docs/DESIGN_SYSTEM.md)** — Daylight Adventure color system, typography, tactile RPG buttons, generated artwork catalog, character direction, and motion guidelines.
- **[`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md)** — Navigation structure, curriculum & progression model, lesson runner flow, audio system, and Supabase-ready repository abstraction.
- **[`docs/PROGRESS_LOG.md`](./docs/PROGRESS_LOG.md)** — Complete milestone history, implemented scope, and verification log.
