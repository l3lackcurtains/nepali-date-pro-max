/**
 * Interval enumerators — date-fns-style. Each function yields every BS unit
 * (day, week, month, year) within `[start, end]` inclusive. Order follows the
 * sign of `end − start` (forward by default; reversed if `end < start`).
 */

import { type NepaliInterval } from "./comparisons.js";
import { FIRST_BS_YEAR } from "./data.js";
import { monthStepIsSupported, weekStepIsSupported } from "./internal.js";
import type { NepaliDate } from "./nepali-date.js";

/**
 * The week-start (weekday === `weekStartsOn`) of the week containing `date`.
 *
 * Returns `null` when that week begins before the supported calendar range
 * (only possible in the first week of BS 1975), because no representable
 * week-start exists for it.
 */
function weekStartWithinRange(
  date: NepaliDate,
  weekStartsOn: number,
): NepaliDate | null {
  const diff = (date.getDay() - weekStartsOn + 7) % 7;
  if (date.getYear() === FIRST_BS_YEAR && diff > date.getDayOfYear() - 1) {
    return null;
  }
  return date.subDays(diff);
}

/**
 * Every BS calendar day in `interval`, inclusive of both endpoints.
 *
 * @example
 * eachDayOfInterval({
 *   start: NepaliDate.fromBs(2081, 1, 1),
 *   end:   NepaliDate.fromBs(2081, 1, 7),
 * }).map(d => d.toString())
 * // → ["2081-01-01","2081-01-02",…,"2081-01-07"]
 */
export function eachDayOfInterval(interval: NepaliInterval): NepaliDate[] {
  const { start, end } = interval;
  const sign = start.isAfter(end) ? -1 : 1;
  const total = Math.abs(start.diffDays(end));
  const out: NepaliDate[] = [];
  for (let i = 0; i <= total; i++) out.push(start.addDays(i * sign));
  return out;
}

/**
 * Every BS month within `interval`, returning the **first day** of each month.
 */
export function eachMonthOfInterval(interval: NepaliInterval): NepaliDate[] {
  const { start, end } = interval;
  const sign = start.isAfter(end) ? -1 : 1;
  const out: NepaliDate[] = [];
  let cur = start.startOfMonth();
  const last = end.startOfMonth();
  while (
    sign === 1 ? !cur.isAfter(last) : !cur.isBefore(last)
  ) {
    out.push(cur);
    // Stop before stepping past the last supported BS month.
    if (!monthStepIsSupported(cur, sign)) break;
    cur = cur.addMonths(sign);
  }
  return out;
}

/** Every BS year within `interval`, returning Baishakh 1 of each. */
export function eachYearOfInterval(interval: NepaliInterval): NepaliDate[] {
  const { start, end } = interval;
  const sign = start.isAfter(end) ? -1 : 1;
  const out: NepaliDate[] = [];
  const count = Math.abs(end.getYear() - start.getYear()) + 1;
  let cur = start.startOfYear();
  for (let i = 0; i < count; i++) {
    out.push(cur);
    if (i < count - 1) cur = cur.addYears(sign);
  }
  return out;
}

/**
 * Every week-start within `interval`. Default `weekStartsOn = 0` (Sunday).
 */
export function eachWeekOfInterval(
  interval: NepaliInterval,
  options: { weekStartsOn?: number } = {},
): NepaliDate[] {
  const { start, end } = interval;
  const sign = start.isAfter(end) ? -1 : 1;
  const out: NepaliDate[] = [];
  const weekStartsOn = options.weekStartsOn ?? 0;
  const last = weekStartWithinRange(end, weekStartsOn);
  if (!last) return out;
  const first = weekStartWithinRange(start, weekStartsOn);
  // The week containing `start` may begin before the supported calendar — in
  // that case the first week-start inside the range is used instead.
  let cur = first ?? start.addDays(7 - ((start.getDay() - weekStartsOn + 7) % 7));
  while (sign === 1 ? !cur.isAfter(last) : !cur.isBefore(last)) {
    out.push(cur);
    // Stop before stepping past the last supported BS week.
    if (!weekStepIsSupported(cur, sign)) break;
    cur = cur.addDays(7 * sign);
  }
  return out;
}

/** Every Nth weekday within `interval` (e.g. all Saturdays). `weekday` 0=Sun..6=Sat. */
export function eachWeekendOfInterval(
  interval: NepaliInterval,
  weekday = 6,
): NepaliDate[] {
  return eachDayOfInterval(interval).filter((d) => d.getDay() === weekday);
}
