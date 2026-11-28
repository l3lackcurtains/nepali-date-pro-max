/**
 * Internal helpers shared across modules. **Not part of the public API** —
 * nothing here is re-exported from `index.ts`.
 */

import {
  ANCHOR_AD_DAY,
  ANCHOR_AD_MONTH,
  ANCHOR_AD_YEAR,
  BS_YEAR_DATA,
  BS_YEAR_TOTALS,
  daysInBsMonth,
  FIRST_BS_YEAR,
  LAST_BS_YEAR,
} from "./data.js";
import type { NepaliDate } from "./nepali-date.js";

/** Milliseconds in a day. */
export const MS_PER_DAY = 86_400_000;

/** UTC timestamp of the first supported day (BS 1975-01-01 = AD 1918-04-13). */
export const SUPPORTED_START_MS = Date.UTC(
  ANCHOR_AD_YEAR,
  ANCHOR_AD_MONTH - 1,
  ANCHOR_AD_DAY,
);

/**
 * Number of days from BS 1975-01-01 to the last day of BS 2099.
 */
function daysToLastSupportedDay(): number {
  let days = 0;
  for (let y = FIRST_BS_YEAR; y < LAST_BS_YEAR; y++) days += BS_YEAR_TOTALS[y]!;
  const lastYear = BS_YEAR_DATA[LAST_BS_YEAR]!;
  for (let m = 0; m < 11; m++) days += lastYear[m]!;
  return days + daysInBsMonth(LAST_BS_YEAR, 12) - 1;
}

/** UTC timestamp of the last supported day (the final day of BS 2099). */
export const SUPPORTED_END_MS =
  SUPPORTED_START_MS + daysToLastSupportedDay() * MS_PER_DAY;

/** True when `utcMs` falls inside the supported calendar range. */
export function isWithinSupportedRange(utcMs: number): boolean {
  return utcMs >= SUPPORTED_START_MS && utcMs <= SUPPORTED_END_MS;
}

/**
 * True when stepping `sign` months from `cur` stays inside the supported BS
 * range — used to stop enumerations before walking past the last month.
 */
export function monthStepIsSupported(cur: NepaliDate, sign: number): boolean {
  const total = (cur.getYear() - FIRST_BS_YEAR) * 12 + (cur.getMonth() - 1) + sign;
  const year = FIRST_BS_YEAR + Math.floor(total / 12);
  return year >= FIRST_BS_YEAR && year <= LAST_BS_YEAR;
}

/**
 * True when stepping `sign` weeks from `cur` stays inside the supported BS
 * range — used to stop enumerations before walking past the last week.
 */
export function weekStepIsSupported(cur: NepaliDate, sign: number): boolean {
  const ad = cur.toAd();
  const ts = Date.UTC(ad.year, ad.month - 1, ad.day) + sign * 7 * MS_PER_DAY;
  return isWithinSupportedRange(ts);
}
