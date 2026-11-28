# Changelog

## [4.0.0](https://github.com/l3lackcurtains/nepali-date-pro-max/compare/v3.0.0...v4.0.0) (2026-11-28)


### ⚠ BREAKING CHANGES

* 2026-2027 toolchain upgrade and correctness fixes
* 2.0.0 — Day.js-style locale system + calendar data overhaul

### Features

* 2.0.0 — Day.js-style locale system + calendar data overhaul ([8d49c27](https://github.com/l3lackcurtains/nepali-date-pro-max/commit/8d49c2756b95d7bfa451a9c50108dd49509ebf87))
* 2026-2027 toolchain upgrade and correctness fixes ([d755255](https://github.com/l3lackcurtains/nepali-date-pro-max/commit/d7552550283168a48a7eed4d149f594e114d8604))
* add comprehensive tests for Nepali date conversion and formatting ([9e07f42](https://github.com/l3lackcurtains/nepali-date-pro-max/commit/9e07f425330dc910d098eac902f9017d33d8e4e1))
* add locale-data helpers and enhance calendar cell formatting for bilingual support ([7bbd4de](https://github.com/l3lackcurtains/nepali-date-pro-max/commit/7bbd4de162b2e259131bb383da84cb1a50d30006))
* add subtraction methods and setters for NepaliDate class with comprehensive tests ([3cad706](https://github.com/l3lackcurtains/nepali-date-pro-max/commit/3cad7063e03ad6f98995520be7838333a2b84a2a))
* **distance:** enhance distance formatting functions to accept polymorphic inputs ([9128c82](https://github.com/l3lackcurtains/nepali-date-pro-max/commit/9128c82e87bc229b55bb9d786b5533ca5807fbf5))

## 3.0.0 — Calendar data corrections + locale-preserving setters

> **Major release.** Several public behaviours change (calendar data corrections, stricter validation, `diffDays` truncation, locale-preserving setters). Read the *Changed (BREAKING)* list below before upgrading.

> **Why:** the Bikram Sambat month-length table had drifted from the authoritative source, the
> standalone (non-class) setter helpers silently reset a date's locale, and several helpers
> accepted invalid input instead of throwing. All of these are now fixed and covered by tests.

### Fixed

- **BS 2084 / 2085 / 2086 month lengths were stale.** The library documents itself as aligned
  with the authoritative table at [subeshb1/Nepali-Date](https://github.com/subeshb1/Nepali-Date);
  that table was corrected on **2026-10-26** (commit `fa1aad70`, *"fix(ISS-73): month days for
  2084-2086"*) and this package still carried the pre-fix rows. Effect: BS 2084 was off by one
  day from Jestha onward, **Baisakh 1, 2085 was AD 2028-04-14 instead of 2028-04-13**, and
  BS 2086 was off by a day from Magh onward. Confirmed independently against the
  `sonill/nepali-dates` and `amitgaru/nepali-datetime` tables.
- **BS 1981 / 1997 / 1998 month lengths were wrong** — three transcription slips in the
  hand-curated 1975–1999 block. Both independent references agree against the old rows. Year
  totals stay 365, so only intra-year dates shift: 1981 Chaitra 1 moved to AD 1925-03-14,
  1997 Shrawan 1 to AD 1940-07-16, 1998 Ashwin 1 to AD 1941-09-16.
- **`bsDayOfYear()` did not validate month/day** — `bsDayOfYear(2080, 13, 5)` returned `370`,
  `(2080, 1, 99)` returned `99`, `(2080, 0, 5)` returned `5`, `(2080.5, 1, 5)` returned `5`.
  It now throws a `RangeError`, matching `bsFromDayOfYear`.
- **Standalone `setDayOfYear()` had no validation** — `setDayOfYear(d, 0)` silently produced
  `2080-12-30` and `setDayOfYear(d, 400)` silently rolled into 2082. It now throws a `RangeError`.
- **The standalone setter helpers silently dropped the instance locale.** `setYear`, `setMonth`,
  `setDate`, `setDay`, `setHours`, `setMinutes`, `setSeconds`, `setMilliseconds`, `startOfDay`
  and `endOfDay` rebuilt the date via `NepaliDate.fromBs(...)`, which resets the locale — a
  `.locale("ne")` date came back as `"en"`. They now delegate to the class methods, which
  preserve it.
- **`diffDays()` rounded instead of truncating** — 23:00 vs 01:00 *on the same calendar day*
  reported 1 day apart, and a 12-hour gap reported 1 day. It now truncates toward zero,
  consistent with `differenceInHours/Minutes/Seconds` and date-fns.
- **`differenceIn*` could return `-0`** — `sign * Math.max(0, 0)` produced `-0`, which fails
  `Object.is(x, 0)` and `expect(x).toBe(0)`. Same for `differenceInWeeks/Hours/Minutes/Seconds/Years`
  on sub-unit gaps. Normalised through a shared `wholeUnits()` helper.
- **`getCalendarMonth(1975, 1)` and `getCalendarMonth(2099, 12)` threw** — the adjacent-month
  padding cells fall outside the supported range. `getCalendarYear(1975)` / `getCalendarYear(2099)`
  threw too. Out-of-range padding cells are now emitted as empty slots (the same `bs.year === 0`
  sentinel `padding: false` already used).
- **Enumerators threw at the range boundary** — `eachMonthOfInterval` ending in BS 2099-12
  threw *"addMonths: result BS year 2100 is outside supported range"*; `eachBsMonthInAdRange`
  did the same; `eachWeekOfInterval` threw when the interval ended in the last supported week or
  started in the first (whose week-start predates the range). They now stop/skip at the boundary.
- **English relative-time phrases were not pluralised** — `inNDays(1)` produced `"in 1 days"` and
  `nDaysAgo(1)` produced `"1 days ago"`. Now `"in 1 day"` / `"1 day ago"`.
- **`formatRelative(date, base)` was relative to *now*, not to `base`** — with an explicit base,
  "the day before the base" rendered `"1 days ago"` instead of `"yesterday"`. Every phrase is
  now base-relative, which also removes the wall-clock dependency.
- **`weekStartsOn` was not validated** in `startOfWeek` / `setDay` (`weekStartsOn: 7` silently
  behaved like `0`). Now a `RangeError`.
- Three `@example` blocks documented outputs the code did not produce (`eachBsDayInAdRange` claimed
  `"13 Baishakh 2081"` for AD 2024-04-13, which *is* Baishakh 1; `formatDistanceToNow` claimed
  `"१ दिन पछि"` where the 24–42 h bucket renders *"about 1 day"*). Examples fixed.

### Changed (BREAKING)

- BS dates in the affected years now resolve to different AD dates (see above). This is a
  **data correction**, not a regression — the old values were wrong.
- `bsDayOfYear()` and `setDayOfYear()` now throw a `RangeError` on invalid input.
- The standalone setter helpers now preserve the instance locale.
- `diffDays()` truncates toward zero for sub-day differences.
- `differenceIn*` never returns `-0`.
- `getCalendarMonth` / `getCalendarYear` at the range edges no longer throw.
- The interval enumerators no longer throw at the range boundary.
- `formatRelative(date, base)` is now base-relative.
- `weekStartsOn` outside 0–6 now throws a `RangeError` in `startOfWeek` / `setDay`.

### Added

- `src/internal.ts` — internal range-boundary helpers (not exported from the package entry).
- `test/regressions.test.ts` — 34 new tests (28 of them fail against the pre-fix source).

### Post-release review
- CI, release and `prepublishOnly` now run `npm run build` **before** `npm run lint`. `dist/` is gitignored, so publint on a fresh checkout previously failed with seven missing-file errors.

### Tooling

- Toolchain upgraded to the 2026 stack: **tsup 9**, **TypeScript 6** (the JS-based release whose
  type system matches TS 7), **Vitest 5**, Node **≥ 22**, ES2022 target.
- `exports` map restructured to per-condition types (`import` → `.d.ts`, `require` → `.d.cts`).
  CommonJS consumers on `moduleResolution: node16` previously received ESM type declarations
  (`arethetypeswrong` reported *"Masquerading as ESM"*); it is now clean in every resolution mode.
- `tsconfig.json`: ES2022 target/lib, `moduleDetection: force`, `verbatimModuleSyntax: true`.
- Added a GitHub Actions CI workflow: typecheck → test → **publint** → build, on Node 22 and 24.
- Added `publint` as a devDependency and a `npm run lint` script — it catches packaging mistakes
  (bad `exports` maps, missing files, wrong `main`/`types`) before they reach a registry.

### Known limitations (unchanged)

- **BS 1975–1999 is not astronomically exact.** Falgun 1 lands on Feb 12 in ~23 of 25 years
  (Kumbha sankranti should be Feb 13/14) and Baisakh 1 sits on April 13 for 25 consecutive
  years. Every available reference table has the same defect, so there is no authoritative source
  to correct it against — changing it would be a coin flip.
- **BS 2091–2099 are projections** — the calendar committee has not finalised them.
- `startOfFiscalYear()` / `endOfFiscalYear()` throw for dates in BS 1975 (months 1–3) and
  BS 2099 (months 4–12): FY 1974/2099 does not exist inside the supported range.

---

## 2.0.1 — Locale-data convenience + richer calendar cells (additive)
