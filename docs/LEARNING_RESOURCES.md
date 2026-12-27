# KOTO — Free & Open-License Japanese Learning Resources

This document records the verified external Japanese-learning resource catalog (`src/data/learningResources.ts`), KanjiVG stroke-path coverage (`src/data/kanji/strokePaths.ts`), licensing/attribution obligations, and asset pipeline notes.

> **Editorial Principle:** All external resources are **optional supplementary links**. KOTO links directly to original providers without scraping, proxying, or redistributing third-party content. No ratings, download counts, or bookmark counts are fabricated.

---

## 1. Curated External Resource Catalog (10 Verified Sources)

All URLs were checked via live HTTP request on **2026-12-27**:

> **Important Level & Access Notice:** KOTO's suggested JLPT tags (`Foundation`, `N5`–`N1`, `General`) are **approximate editorial recommendations**, not official provider-issued JLPT equivalencies.
>
> **Access Model Definitions:**
> - **Free:** Core content accessible at no cost (may still require a free provider account, noted explicitly).
> - **Open-license:** Data/assets published under an explicit open license (e.g., CC BY-SA 3.0) permitting reuse with attribution/share-alike.
> - **Freemium:** Free account or limited starter tier with a paid subscription required for full archives or features.
> - **Paid:** Requires payment to access core learning content (none currently in KOTO's 10-resource curated catalog).

| ID | Title | Provider | URL | Access Model | Account? | Approx. JLPT Rec. | Skills | Check Status (`2026-12-27`) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `curated-irodori-jpf` | IRODORI: Japanese for Life in Japan | The Japan Foundation | `https://www.irodori.jpf.go.jp/en/` | Free | No | Foundation, N5, N4 | Grammar, Vocab, Reading, Listening, Speaking | `verified` (HTTP 200) |
| `curated-minato-jf` | JF Japanese e-Learning Minato | The Japan Foundation | `https://minato-jf.jp/` | Free | Yes (free) | Foundation, N5, N4 | Kana, Grammar, Vocab, Listening, Speaking, JLPT | `verified` (HTTP 200) |
| `curated-tofugu-japanese` | Tofugu — Learn Japanese Guides | Tofugu | `https://www.tofugu.com/japanese/` | Free | No | Foundation, N5, N4 | Kana, Grammar, Vocab, Kanji | `verified` (HTTP 200) |
| `curated-nhk-news-web-easy` | NHK News Web Easy | NHK | `https://news.web.nhk/news/easy/` | Free | No | N4, N3 | Reading, Listening, Vocab | `verified` (HTTP 200; redirected from legacy `www3.nhk.or.jp/news/easy/`) |
| `curated-nhk-easy-japanese` | NHK World — Easy Japanese | NHK World-Japan | `https://www3.nhk.or.jp/nhkworld/lesson/en/` | Free | No | Foundation, N5 | Listening, Speaking, Vocab | `verified` (HTTP 200; redirected from legacy `www.nhk.or.jp/lesson/en/`) |
| `curated-satori-reader` | Satori Reader | Satori Reader (Human Japanese) | `https://www.satorireader.com/` | Freemium | Yes | N4, N3, N2 | Reading, Listening, Vocab, Grammar | `verified` (HTTP 200; limited free starter episodes) |
| `curated-japanesepod101` | JapanesePod101 | Innovative Language Learning | `https://www.japanesepod101.com/` | Freemium | Yes | Foundation, N5, N4, N3 | Listening, Speaking, Vocab | `verified` (HTTP 200; starter & weekly free tier) |
| `curated-kanjivg-project` | KanjiVG Open Stroke-Order Archive | KanjiVG Project (Ulrich Apel) | `https://kanjivg.tagaini.net/` | Open-license | No | General, N5, N4, N3 | Kanji, Kana | `verified` (HTTP 200; CC BY-SA 3.0) |
| `curated-jisho-dictionary` | Jisho.org Japanese Dictionary | Jisho.org | `https://jisho.org/` | Free | No | General, Foundation, N5–N1 | Kanji, Vocab, Grammar, Reading | `verified` (HTTP 200; JMdict/KANJIDIC2/Tatoeba) |
| `curated-jlpt-official-samples` | Official JLPT Sample Questions Portal (N5–N1) | The Japan Foundation & JEES | `https://www.jlpt.jp/e/samples/forlearners.html` | Free | No | N5–N1 | JLPT, Reading, Listening, Grammar, Vocab, Kanji | `maintenance_at_check` (HTTP 200 final URL `https://www.jlpt.jp/maintenance.html`) |

---

## 2. Contextual Integration Across KOTO

Rendered via `src/components/library/SupplementaryResourcesBar.tsx` (subtle, non-intrusive, warm editorial card strip):

- **Kana Studio (`kana`):** Tofugu, Minato
- **Practice Studio — Vocabulary & Grammar (`foundation`):** IRODORI, Minato, Tofugu
- **Practice Studio — Reading (`reading`):** NHK News Web Easy, Satori Reader
- **Speaking Studio — Listening (`listening`):** NHK World Easy Japanese, Minato, JapanesePod101
- **Speaking Studio — Conversations/Pitch (`speaking`):** Minato, NHK World Easy Japanese
- **Kanji Center (`kanji`):** KanjiVG, Jisho.org
- **JLPT Exam Center Hub (`jlpt`):** Official JLPT Sample Questions Portal, Minato (outside active timed exams)

---

## 3. Licensing, Attribution & Privacy Notes

- **No Copying:** Free websites (Japan Foundation, NHK, Tofugu, Jisho) retain their copyrights; KOTO links externally with `target="_blank" rel="noopener noreferrer"`.
- **Freemium Transparency:** Satori Reader and JapanesePod101 are explicitly tagged `Freemium` with `accountRequired: true` and honest `accessNote` text describing paid archive limits.
- **KanjiVG (CC BY-SA 3.0):** Official stroke-path vectors stored in `src/data/kanji/strokePaths.ts` preserve Ulrich Apel / KanjiVG CC BY-SA 3.0 attribution. Any future redistribution of derived stroke data must keep CC BY-SA 3.0 attribution and share-alike terms.
- **External Privacy:** KOTO passes no learner progress, emails, or identifiers to external resource URLs.

---

## 4. KanjiVG Stroke-Path Coverage

Validated by `src/utils/kanjiVg.ts` and `src/utils/kanjiVg.test.ts` against `ALL_KANJI`:

| Metric | Count | Notes |
| :--- | :---: | :--- |
| Total KOTO Kanji (`ALL_KANJI`) | **235** | N5: 105, N4: 100, N3: 30 |
| Verified KanjiVG vector entries | **56** | **24%** coverage (36 baseline + 20 newly imported & validated: 15 N5, 5 N4) |
| Missing vector entries | **179** | Rendered honestly with the Guided Sequence instructional fallback in `KanjiStrokeAnimator` (no invented SVG paths) |

Newly added official KanjiVG characters (validated exact stroke count & SVG syntax):
- **N5 (15):** `時` (06642, 10), `分` (05206, 4), `電` (096fb, 13), `車` (08eca, 7), `読` (08aad, 14), `書` (066f8, 10), `食` (098df, 9), `飲` (098f2, 12), `聞` (0805e, 14), `来` (06765, 7), `出` (051fa, 5), `入` (05165, 2), `校` (06821, 10), `友` (053cb, 4), `家` (05bb6, 10)
- **N4 (5):** `駅` (099c5, 14), `店` (05e97, 8), `買` (08cb7, 12), `話` (08a71, 13), `語` (08a9e, 14)

---

## 5. Asset Pipeline (`public/images/` WebP)

All 7 active illustrated assets were converted from JPEG (`6,991,662 B` / `6.99 MB`) to WebP (`1,402,908 B` / `1.40 MB`, `-80.0%`) via ImageMagick `libwebp` (`-strip -quality 82 -define webp:method=6`) while preserving exact dimensions (`1376x768` environments/map, `1024x1024` companion portraits) and aspect ratios. They now reside in Vite's conventional `public/images/` directory and are referenced from `src/data/assets.ts` as `/images/*.webp`—so both Vite builds and direct `node:test`/`tsx` executions work cleanly, and the legacy `copy-unbundled-src-assets` plugin in `vite.config.ts` was removed.
