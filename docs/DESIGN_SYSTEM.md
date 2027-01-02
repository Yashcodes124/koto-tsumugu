# Design System — Daylight Adventure

KOTO uses a calm, sunlit **Daylight Adventure** visual language implemented with **Tailwind CSS v4 `@theme` tokens** in `src/index.css` — crisp sky-washi canvas, elevated white structural surfaces, balanced Japanese adventure accents, and tactile RPG-style controls.

---

## 1. Color Palette Tokens (`src/index.css`)

| Role | Token | Hex | Swatch Purpose |
| :--- | :--- | :--- | :--- |
| Canvas (60%) | `--color-canvas` | `#F6F8FC` | Primary page background |
| Subtle Canvas | `--color-canvas-subtle` | `#EDF2F9` | Soft section backdrops |
| Surface (30%) | `--color-surface` | `#FFFFFF` | Cards, panels, modals |
| Surface Soft | `--color-surface-soft` | `#F8FAFD` | Inset wells & subtle rows |
| Border Soft | `--color-border-soft` | `#DCE4F0` | Default card borders |
| Border Strong | `--color-border-strong` | `#C4D0E2` | Active/focused dividers |
| Ink | `--color-ink` | `#172033` | Primary headings & body |
| Ink Secondary | `--color-ink-secondary` | `#475569` | Supporting prose |
| Ink Muted | `--color-ink-muted` | `#64748B` | Captions, `<rt>` furigana |
| Torii (Accent) | `--color-torii` / `-dark` / `-soft` | `#E5484D` / `#C23035` / `#FFF1F2` | Primary CTAs, active quest |
| Indigo Wave | `--color-indigo-wave` / `-deep` / `-soft` | `#2563EB` / `#1D4ED8` / `#EFF6FF` | Active nav, focus rings, drills |
| Matcha | `--color-matcha` / `-dark` / `-soft` | `#16A34A` / `#15803D` / `#ECFDF3` | Mastery, sync success |
| Yuzu | `--color-yuzu` / `-bright` / `-soft` | `#D97706` / `#F59E0B` / `#FFFBEB` | Streaks, warnings, Kanji center |
| Sakura | `--color-sakura` / `-soft` | `#DB2777` / `#FDF2F8` | Milestones & N5 highlights |
| Sky Harbor | `--color-sky-harbor` / `-soft` | `#0284C7` / `#F0F9FF` | Kana & listening cues |

---

## 2. Typography & Furigana

- **Display (`--font-display`):** `Outfit`, `Zen Maru Gothic`, system fallbacks — balanced headings (`text-wrap: balance`).
- **Body / Japanese (`--font-sans`):** `Zen Maru Gothic`, `Hiragino Maru Gothic ProN`, `Yu Gothic`, system fallbacks.
- **Mono (`--font-mono`):** `IBM Plex Mono`, system monospace — code, metrics, romaji accents.
- **Numeric alignment:** `.tabular-nums` (`font-variant-numeric: tabular-nums`) keeps XP, timers, and counters stable during updates.
- **Ruby / Furigana:** `<ruby>` centered with `<rt>` sized at `0.45em` in `--color-ink-muted`, `user-select: none` so learners can copy clean Japanese text.

---

## 3. Tactile Controls, Motion & Accessibility

- **Tactile bevel classes (`src/index.css`):** `.btn-tactile-torii`, `.btn-tactile-indigo`, `.btn-tactile-matcha`, and `.tile-tactile` combine crisp bottom bevel borders (`4px`) with `translateY(2px)` active press feedback (`140ms cubic-bezier(0.16, 1, 0.3, 1)`).
- **Ambient motion:** `.animate-petal-drift` uses compositor-only `transform: translate3d(...) rotate(...)` + `opacity`.
- **Reduced motion:** Global `@media (prefers-reduced-motion: reduce)` collapses animations, transitions, and smooth scrolling.
- **Accessibility:** Keyboard `Skip to main content` link in `AppShell.tsx`, visible `:focus-visible` outline (`2px solid #2563EB`), semantic landmark regions, and high-contrast ink hierarchy.

### Notifications & Toasts (`NotificationProvider.tsx`)

Transient feedback uses a unified, accessible toast stack (`useNotify()`, backed by the pure `src/utils/notificationQueue.ts` queue) mounted at the root inside `<MotionConfig reducedMotion="user">`:

- **Semantic tones:** `success` (`4.0s`), `info` (`4.2s`), `warning` (`5.5s`), and `error` (`6.5s`); `durationMs: 0` keeps actionable alerts (such as expired cloud sessions with an inline **Sign In** action) sticky until dismissed.
- **Visual styling:** Elevated `#FFFFFF` cards with all-around hairline semantic borders (no heavy left accent stripe), icon badge + title + message, compositor-only `scaleX` countdown bar, and an accessible dismiss button.
- **Behavior:** Capped at 4 visible toasts with ID and content deduplication; timers pause automatically on hover or keyboard focus.
- **Responsive placement:** Bottom-right on desktop (`lg:bottom-6 lg:right-6`) and top-center `8px` below the `52px` mobile header (`top-[60px] inset-x-3`).
- **Screen-reader semantics:** Live region (`role="region"`, `aria-label="Notifications"`) using `role="status"` / `aria-live="polite"` for `success`/`info` and `role="alert"` / `aria-live="assertive"` for `warning`/`error`.
- **Scope:** Reserved for meaningful state changes (lesson/exam completion, achievements, FSRS enrollment/retention changes, community actions, moderation, sync/session errors, profile updates, and journey resets) — not per-keystroke or per-question quiz noise.

---

## 4. Responsive Shell (Desktop & Mobile)

<table>
  <tr>
    <td width="72%" valign="top">
      <img src="./assets/home-desktop.png" alt="Desktop sidebar shell" />
      <p align="center"><sub><b>Desktop (<code>1440×900</code>)</b> — Fixed left sidebar with 8 views, compact rank/streak card, and sync trigger.</sub></p>
    </td>
    <td width="28%" valign="top">
      <img src="./assets/home-mobile.png" alt="Mobile top and bottom navigation shell" />
      <p align="center"><sub><b>Mobile (<code>390×844</code>)</b> — 52px top bar + 62px bottom nav.</sub></p>
    </td>
  </tr>
</table>

---

## 5. Optimized WebP Illustration Gallery (`public/images/`)

All 7 illustrated assets are served from `public/images/` as WebP (`1.40 MB` total, reduced from `6.99 MB` JPEG via `libwebp`):

| Preview | File | Size | Used In |
| :---: | :--- | :---: | :--- |
| <img src="../public/images/koto_companion_mochi_1797011291594.webp" width="72" alt="Mochi companion" /> | `koto_companion_mochi_1797011291594.webp` | `80 KB` | Home hero, Auth modal, avatars |
| <img src="../public/images/koto_companion_celebrate_1797011294213.webp" width="72" alt="Mochi celebrating" /> | `koto_companion_celebrate_1797011294213.webp` | `111 KB` | Lesson completion & celebrations |
| <img src="../public/images/koto_world_map_1797011291668.webp" width="120" alt="Japan world map" /> | `koto_world_map_1797011291668.webp` | `236 KB` | Learning Journey map |
| <img src="../public/images/koto_env_harbor_market_1797011294885.webp" width="120" alt="Harbor market" /> | `koto_env_harbor_market_1797011294885.webp` | `207 KB` | Hiragana Harbor & Katakana Market |
| <img src="../public/images/koto_env_sakura_village_1797011295361.webp" width="120" alt="Sakura village" /> | `koto_env_sakura_village_1797011295361.webp` | `236 KB` | Foundation Village & N5 Sakura District |
| <img src="../public/images/koto_env_kyoto_mountain_1797011296226.webp" width="120" alt="Kyoto mountains" /> | `koto_env_kyoto_mountain_1797011296226.webp` | `286 KB` | N4 Kyoto & N3 Mountain Journey |
| <img src="../public/images/koto_community_library_1797174867298.webp" width="120" alt="Community Library pavilion" /> | `koto_community_library_1797174867298.webp` | `214 KB` | Community Library header |
