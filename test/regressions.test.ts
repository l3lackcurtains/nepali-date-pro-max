/**
 * Regression tests for bugs found during the 2026-27 correctness audit.
 *
 * Regression tests plus guard tests for behaviour that was already correct.
 * Most (28 of 34) failed against the pre-fix source.
 */
import { describe, expect, it } from "vitest";
import {
  adToBs,
  bsDayOfYear,
  bsFromDayOfYear,
  bsToAd,
  daysInBsMonth,
  daysInBsYear,
  eachBsDayInAdRange,
  eachBsMonthInAdRange,
  eachMonthOfInterval,
  eachWeekOfInterval,
  endOfDay,
  formatDistanceToNow,
  formatRelative,
  getCalendarMonth,
  getCalendarYear,
  getLocale,
  NepaliDate,
  setDate,
  setDay,
  setDayOfYear,
  setHours,
  setMilliseconds,
  setMinutes,
  setMonth,
  setSeconds,
  setYear,
  startOfDay,
  startOfWeek,
} from "../src/index.js";

describe("BS calendar data — 2084–2086 (committee corrections)", () => {
  it("uses the corrected month lengths for 2084", () => {
    expect(
      [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((m) => daysInBsMonth(2084, m)),
    ).toEqual([31, 31, 32, 31, 31, 30, 30, 30, 29, 30, 30, 30]);
  });

  it("uses the corrected month lengths for 2085 and 2086", () => {
    expect(
      [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((m) => daysInBsMonth(2085, m)),
    ).toEqual([31, 32, 31, 32, 30, 31, 30, 30, 29, 30, 30, 30]);
    expect(
      [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((m) => daysInBsMonth(2086, m)),
    ).toEqual([30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 30, 30]);
  });

  it("converts the reference dates of the upstream correction", () => {
    // AD 2027-06-22 is Asar 8, 2084 (not Asar 7).
    expect(adToBs(2027, 6, 22)).toEqual({ year: 2084, month: 3, day: 8 });
    // Baisakh 1, 2085 falls on AD 2028-04-13 (not 2028-04-14).
    expect(adToBs(2028, 4, 13)).toEqual({ year: 2085, month: 1, day: 1 });
    // Magh 30, 2086 is AD 2030-02-12 (not 2030-02-13).
    expect(adToBs(2030, 2, 12)).toEqual({ year: 2086, month: 10, day: 30 });
  });

  it("keeps the BS year boundaries of 2084–2086 correct", () => {
    expect(bsToAd(2084, 1, 1)).toEqual({ year: 2027, month: 4, day: 14 });
    expect(bsToAd(2085, 1, 1)).toEqual({ year: 2028, month: 4, day: 13 });
    expect(bsToAd(2086, 1, 1)).toEqual({ year: 2029, month: 4, day: 14 });
    // 2087 is unaffected — the corrected years have the same total length.
    expect(bsToAd(2087, 1, 1)).toEqual({ year: 2030, month: 4, day: 14 });
  });

  it("still totals 365/366 days per year", () => {
    expect(daysInBsYear(2084)).toBe(365);
    expect(daysInBsYear(2085)).toBe(366);
    expect(daysInBsYear(2086)).toBe(365);
  });
});

describe("BS calendar data — pre-2000 corrections", () => {
  it("uses the correct Falgun/Chaitra lengths for 1981", () => {
    expect(daysInBsMonth(1981, 11)).toBe(30);
    expect(daysInBsMonth(1981, 12)).toBe(30);
    expect(bsToAd(1981, 12, 1)).toEqual({ year: 1925, month: 3, day: 14 });
  });

  it("uses the correct Asar/Shrawan lengths for 1997", () => {
    expect(daysInBsMonth(1997, 3)).toBe(32);
    expect(daysInBsMonth(1997, 4)).toBe(31);
    expect(bsToAd(1997, 4, 1)).toEqual({ year: 1940, month: 7, day: 16 });
  });

  it("uses the correct Bhadra/Ashwin lengths for 1998", () => {
    expect(daysInBsMonth(1998, 5)).toBe(31);
    expect(daysInBsMonth(1998, 6)).toBe(31);
    expect(bsToAd(1998, 6, 1)).toEqual({ year: 1941, month: 9, day: 16 });
  });

  it("round-trips every day of the corrected years", () => {
    for (const year of [1981, 1997, 1998, 2084, 2085, 2086]) {
      for (let month = 1; month <= 12; month++) {
        const dim = daysInBsMonth(year, month);
        for (let day = 1; day <= dim; day++) {
          const ad = bsToAd(year, month, day);
          expect(adToBs(ad.year, ad.month, ad.day)).toEqual({
            year,
            month,
            day,
          });
        }
      }
    }
  });
});

describe("bsDayOfYear validates its input", () => {
  it("rejects an out-of-range month", () => {
    expect(() => bsDayOfYear(2080, 13, 5)).toThrow(RangeError);
    expect(() => bsDayOfYear(2080, 0, 5)).toThrow(RangeError);
  });

  it("rejects a day that does not exist in the month", () => {
    expect(() => bsDayOfYear(2080, 1, 99)).toThrow(RangeError);
    expect(() => bsDayOfYear(2080, 1, 0)).toThrow(RangeError);
  });

  it("rejects a non-integer year/month/day", () => {
    expect(() => bsDayOfYear(2080.5, 1, 5)).toThrow(RangeError);
    expect(() => bsDayOfYear(2080, 1.5, 5)).toThrow(RangeError);
    expect(() => bsDayOfYear(2080, 1, 5.5)).toThrow(RangeError);
  });

  it("still returns the right value for valid input", () => {
    expect(bsDayOfYear(2080, 1, 1)).toBe(1);
    expect(bsDayOfYear(2080, 12, daysInBsMonth(2080, 12))).toBe(
      daysInBsYear(2080),
    );
    expect(bsFromDayOfYear(2080, 1)).toEqual({ month: 1, day: 1 });
  });
});

describe("diffDays truncates toward zero", () => {
  it("reports 0 days for two times on the same calendar day", () => {
    const late = NepaliDate.fromBs(2081, 1, 1, 23);
    const early = NepaliDate.fromBs(2081, 1, 1, 1);
    expect(late.diffDays(early)).toBe(0);
    expect(early.diffDays(late)).toBe(0);
  });

  it("reports 0 days for a 12-hour gap", () => {
    const a = NepaliDate.fromBs(2081, 1, 1, 0);
    const b = NepaliDate.fromBs(2081, 1, 1, 12);
    expect(b.diffDays(a)).toBe(0);
  });

  it("keeps whole-day differences exact", () => {
    const a = NepaliDate.fromBs(2081, 1, 1);
    const b = NepaliDate.fromBs(2081, 1, 8);
    expect(b.diffDays(a)).toBe(7);
    expect(a.diffDays(b)).toBe(-7);
  });

  it("never returns -0", () => {
    const a = NepaliDate.fromBs(2081, 1, 1, 10);
    const b = NepaliDate.fromBs(2081, 1, 1, 18);
    expect(Object.is(a.diffDays(b), 0)).toBe(true);
    expect(Object.is(a.differenceInMonths(b), 0)).toBe(true);
    expect(Object.is(a.differenceInWeeks(b), 0)).toBe(true);
    expect(Object.is(a.differenceInYears(b), 0)).toBe(true);
    const c = NepaliDate.fromBs(2081, 1, 1, 10, 0, 0, 0);
    const d = NepaliDate.fromBs(2081, 1, 1, 10, 0, 0, 500);
    expect(Object.is(c.differenceInSeconds(d), 0)).toBe(true);
    expect(Object.is(c.differenceInHours(d), 0)).toBe(true);
  });
});

describe("standalone helpers keep the instance locale", () => {
  const d = NepaliDate.fromBs(2081, 1, 15).locale("ne");

  it("setters preserve the locale", () => {
    expect(setYear(d, 2082).locale()).toBe("ne");
    expect(setMonth(d, 2).locale()).toBe("ne");
    expect(setDate(d, 2).locale()).toBe("ne");
    expect(setDay(d, 1).locale()).toBe("ne");
    expect(setDayOfYear(d, 5).locale()).toBe("ne");
    expect(setHours(d, 5).locale()).toBe("ne");
    expect(setMinutes(d, 5).locale()).toBe("ne");
    expect(setSeconds(d, 5).locale()).toBe("ne");
    expect(setMilliseconds(d, 5).locale()).toBe("ne");
  });

  it("day/week bounds preserve the locale", () => {
    expect(startOfDay(d).locale()).toBe("ne");
    expect(endOfDay(d).locale()).toBe("ne");
    expect(startOfWeek(d).locale()).toBe("ne");
  });
});

describe("standalone setDayOfYear validates its input", () => {
  const d = NepaliDate.fromBs(2081, 1, 15);

  it("rejects a day-of-year outside the year", () => {
    expect(() => setDayOfYear(d, 0)).toThrow(RangeError);
    expect(() => setDayOfYear(d, 400)).toThrow(RangeError);
  });

  it("rejects a non-integer day-of-year", () => {
    expect(() => setDayOfYear(d, 1.5)).toThrow(RangeError);
  });

  it("accepts a valid day-of-year", () => {
    expect(setDayOfYear(d, 1).toBs()).toEqual({ year: 2081, month: 1, day: 1 });
  });
});

describe("interval enumerators work at the supported-range boundaries", () => {
  it("eachMonthOfInterval can end on the last supported month", () => {
    const months = eachMonthOfInterval({
      start: NepaliDate.fromBs(2099, 1, 1),
      end: NepaliDate.fromBs(2099, 12, 1),
    });
    expect(months.length).toBe(12);
    expect(months[11]!.getMonth()).toBe(12);
  });

  it("eachWeekOfInterval can end on the last supported week", () => {
    const weeks = eachWeekOfInterval({
      start: NepaliDate.fromBs(2099, 12, 1),
      end: NepaliDate.fromBs(2099, 12, 30),
    });
    expect(weeks.length).toBeGreaterThan(0);
    weeks.forEach((w) => expect(w.getDay()).toBe(0));
  });

  it("eachWeekOfInterval can start in the first supported week", () => {
    const weeks = eachWeekOfInterval({
      start: NepaliDate.fromBs(1975, 1, 1),
      end: NepaliDate.fromBs(1975, 1, 8),
    });
    expect(weeks.length).toBe(1);
    expect(weeks[0]!.toString()).toBe("1975-01-02");
  });

  it("eachBsMonthInAdRange can reach the last supported month", () => {
    const months = eachBsMonthInAdRange(
      { year: 2043, month: 1, day: 1 },
      { year: 2043, month: 4, day: 13 },
    );
    expect(months.length).toBe(4);
  });
});

describe("getCalendarMonth works at the supported-range boundaries", () => {
  it("builds a grid for the first supported month", () => {
    const cal = getCalendarMonth(1975, 1);
    expect(cal.weeks.length).toBeGreaterThanOrEqual(5);
    cal.weeks.forEach((w) => expect(w.days.length).toBe(7));
    const current = cal.weeks
      .flatMap((w) => w.days)
      .filter((c) => c.isCurrentMonth);
    expect(current.length).toBe(cal.daysInMonth);
  });

  it("builds a grid for the last supported month", () => {
    const cal = getCalendarMonth(2099, 12);
    expect(cal.weeks.length).toBeGreaterThanOrEqual(5);
    cal.weeks.forEach((w) => expect(w.days.length).toBe(7));
  });

  it("builds every month of the first and last supported years", () => {
    expect(getCalendarYear(1975).length).toBe(12);
    expect(getCalendarYear(2099).length).toBe(12);
  });
});

describe("relative-time phrases", () => {
  it("pluralises correctly in the English phrasebook", () => {
    const en = getLocale("en");
    expect(en.relativeTime!.inNDays(1)).toBe("in 1 day");
    expect(en.relativeTime!.inNDays(3)).toBe("in 3 days");
    expect(en.relativeTime!.nDaysAgo(1)).toBe("1 day ago");
    expect(en.relativeTime!.nDaysAgo(3)).toBe("3 days ago");
  });
});

describe("formatRelative is relative to the given base", () => {
  it("describes yesterday/tomorrow relative to the base, not to now", () => {
    const base = NepaliDate.fromBs(2081, 6, 15);
    expect(formatRelative(base.addDays(-1), base)).toBe("yesterday");
    expect(formatRelative(base.addDays(1), base)).toBe("tomorrow");
    expect(formatRelative(base, base)).toBe("today");
    expect(formatRelative(base.addDays(3), base)).toBe("in 3 days");
    expect(formatRelative(base.addDays(-3), base)).toBe("3 days ago");
  });
});

describe("weekStartsOn is validated", () => {
  it("rejects an out-of-range weekStartsOn", () => {
    const d = NepaliDate.fromBs(2081, 1, 15);
    expect(() => d.startOfWeek({ weekStartsOn: 7 })).toThrow(RangeError);
    expect(() => d.startOfWeek({ weekStartsOn: -1 })).toThrow(RangeError);
    expect(() => startOfWeek(d, { weekStartsOn: 7 })).toThrow(RangeError);
    expect(() => d.setDay(1, { weekStartsOn: 7 })).toThrow(RangeError);
  });
});

describe("documented examples produce the documented output", () => {
  it("eachBsDayInAdRange starts at Baishakh 1, 2081 for AD 2024-04-13", () => {
    // AD 2024-04-13 is Baishakh 1, 2081 (the Nepali New Year) — not Baishakh 13.
    expect(
      eachBsDayInAdRange(
        { year: 2024, month: 4, day: 13 },
        { year: 2024, month: 4, day: 17 },
        { format: "DD MMMM YYYY" },
      ),
    ).toEqual([
      "01 Baishakh 2081",
      "02 Baishakh 2081",
      "03 Baishakh 2081",
      "04 Baishakh 2081",
      "05 Baishakh 2081",
    ]);
  });

  it("formatDistanceToNow renders one day ahead as 'about 1 day' in Nepali", () => {
    expect(
      formatDistanceToNow(new Date(Date.now() + 86_400_000), { locale: "ne" }),
    ).toBe("लगभग १ दिन पछि");
  });
});
