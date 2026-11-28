/**
 * Immutable field setters — date-fns-style. Each function returns a NEW
 * `NepaliDate`; the input is never modified.
 *
 * When the new field would make the date invalid (e.g. setting day to 31 in a
 * month that only has 30), the day-of-month is **clamped down** to the last
 * valid day of that month (matches date-fns behavior).
 *
 * Every helper delegates to the matching {@link NepaliDate} instance method,
 * so the returned instance keeps the source date's locale and time-of-day.
 */

import { NepaliDate } from "./nepali-date.js";
import { FIRST_BS_YEAR, LAST_BS_YEAR } from "./data.js";

/** Returns a new instance with the BS year set to `year`. Clamps day-of-month. */
export function setYear(date: NepaliDate, year: number): NepaliDate {
  if (!Number.isInteger(year) || year < FIRST_BS_YEAR || year > LAST_BS_YEAR) {
    throw new RangeError(
      `setYear: ${year} is outside supported range [${FIRST_BS_YEAR}, ${LAST_BS_YEAR}]`,
    );
  }
  return date.setYear(year);
}

/** Returns a new instance with the BS month set (1..12). Clamps day-of-month. */
export function setMonth(date: NepaliDate, month: number): NepaliDate {
  if (!Number.isInteger(month) || month < 1 || month > 12) {
    throw new RangeError(`setMonth: ${month} must be integer 1..12`);
  }
  return date.setMonth(month);
}

/** Returns a new instance with the day-of-month set. Throws if day is out of valid range. */
export function setDate(date: NepaliDate, day: number): NepaliDate {
  return date.setDate(day);
}

/**
 * Returns a new instance moved to a specific day of week within the same week.
 * `weekday`: 0=Sunday … 6=Saturday. Default week start is Sunday.
 */
export function setDay(
  date: NepaliDate,
  weekday: number,
  options: { weekStartsOn?: number } = {},
): NepaliDate {
  return date.setDay(weekday, options);
}

/**
 * Returns a new instance with the day-of-year set (1..(365|366)).
 *
 * @throws RangeError when `dayOfYear` is not an integer in `1..daysInYear`.
 */
export function setDayOfYear(date: NepaliDate, dayOfYear: number): NepaliDate {
  return date.setDayOfYear(dayOfYear);
}

/** Returns a new instance with the hour-of-day set (0..23). */
export function setHours(date: NepaliDate, hours: number): NepaliDate {
  return date.setHours(hours);
}

/** Returns a new instance with the minute-of-hour set (0..59). */
export function setMinutes(date: NepaliDate, minutes: number): NepaliDate {
  return date.setMinutes(minutes);
}

/** Returns a new instance with the second-of-minute set (0..59). */
export function setSeconds(date: NepaliDate, seconds: number): NepaliDate {
  return date.setSeconds(seconds);
}

/** Returns a new instance with the millisecond-of-second set (0..999). */
export function setMilliseconds(date: NepaliDate, ms: number): NepaliDate {
  return date.setMilliseconds(ms);
}
