import dayjs, { type Dayjs } from "dayjs";
import NepaliDate from "nepali-date-converter";

export type DateInput = string | Date | number;

const DATE_ONLY_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const SQLITE_TIMESTAMP_RE =
  /^(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2}:\d{2}(?:\.\d+)?)$/;
const BS_MONTH_RE = /^(\d{4})-(\d{2})$/;

function parseLocalDateOnly(value: string): Dayjs {
  const match = DATE_ONLY_RE.exec(value);
  if (!match) throw new Error(`Invalid local date: ${value}`);
  const [, year, month, day] = match;
  return dayjs(new Date(Number(year), Number(month) - 1, Number(day)));
}

/**
 * Parses a SQLite `YYYY-MM-DD HH:MM:SS` timestamp as UTC and returns a local
 * Day.js instance. Existing columns such as `sold_at` are written by SQLite's
 * `datetime('now')`, which is UTC, so they must never be parsed as local time.
 */
export function parseSqliteTimestamp(timestamp: string): Dayjs {
  const match = SQLITE_TIMESTAMP_RE.exec(timestamp.trim());
  if (!match) throw new Error(`Invalid SQLite timestamp: ${timestamp}`);
  return dayjs(`${match[1]}T${match[2]}Z`);
}

/**
 * Converts any supported app date input to a local Day.js instance:
 * - `YYYY-MM-DD` is a local calendar date (no UTC conversion)
 * - SQLite `YYYY-MM-DD HH:MM:SS` is UTC and converted to local time
 * - ISO timestamps and Date/number values are parsed as instants
 */
export function toLocalDayjs(value: DateInput = new Date()): Dayjs {
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (DATE_ONLY_RE.test(trimmed)) return parseLocalDateOnly(trimmed);
    if (SQLITE_TIMESTAMP_RE.test(trimmed)) return parseSqliteTimestamp(trimmed);
    return dayjs(trimmed);
  }
  return dayjs(value);
}

function toAdDateObject(value: DateInput = new Date()): Date {
  if (typeof value === "string") {
    const trimmed = value.trim();
    const dateOnly = DATE_ONLY_RE.exec(trimmed);
    if (dateOnly) {
      const [, year, month, day] = dateOnly;
      // Noon avoids any local DST edge while keeping the same local calendar day.
      return new Date(Number(year), Number(month) - 1, Number(day), 12);
    }
  }
  return toLocalDayjs(value).toDate();
}

function createNepaliDate(value: DateInput = new Date()): NepaliDate {
  return new NepaliDate(toAdDateObject(value));
}

/** Converts a date/instant to a zero-padded BS date (`YYYY-MM-DD`). */
export function toBsDate(value: DateInput = new Date()): string {
  return createNepaliDate(value).format("YYYY-MM-DD");
}

/** Converts a date/instant to a zero-padded BS month key (`YYYY-MM`). */
export function toBsMonthKey(value: DateInput = new Date()): string {
  return createNepaliDate(value).format("YYYY-MM");
}

function parseBsMonthKey(month: string): { year: number; monthIndex: number } {
  const match = BS_MONTH_RE.exec(month);
  if (!match) throw new Error(`Invalid BS month: ${month}`);
  const year = Number(match[1]);
  const monthNumber = Number(match[2]);
  if (monthNumber < 1 || monthNumber > 12) {
    throw new Error(`Invalid BS month: ${month}`);
  }
  return { year, monthIndex: monthNumber - 1 };
}

/** Returns the next BS month key using the converter for BS month arithmetic. */
export function nextBsMonth(month: string): string {
  const { year, monthIndex } = parseBsMonthKey(month);
  const date = new NepaliDate(year, monthIndex, 1);
  date.setMonth(monthIndex + 1);
  return date.format("YYYY-MM");
}

/** Inclusive/exclusive `YYYY-MM-DD` bounds for a BS month. */
export function bsMonthDateRange(month: string): {
  start: string;
  endExclusive: string;
} {
  parseBsMonthKey(month);
  return {
    start: `${month}-01`,
    endExclusive: `${nextBsMonth(month)}-01`,
  };
}

/**
 * UTC SQLite timestamp for the start of a BS month in local time. Used when a
 * UTC timestamp column (such as `udharo_entries.created_at`) has no `bs_date`.
 */
export function bsMonthStartSqliteTimestamp(month: string): string {
  const { year, monthIndex } = parseBsMonthKey(month);
  const bsDate = new NepaliDate(year, monthIndex, 1);
  return toSqliteTimestamp(dayjs(bsDate.toJsDate()).startOf("day"));
}

export function formatDate(date: DateInput): string {
  return toLocalDayjs(date).format("MMM D, YYYY");
}

export function formatTime(date: DateInput): string {
  return toLocalDayjs(date).format("hh:mm A");
}

export function formatDateTime(date: DateInput): string {
  return toLocalDayjs(date).format("MMM D, YYYY hh:mm A");
}

export function startOfDay(date: DateInput = new Date()): string {
  return toSqliteTimestamp(toLocalDayjs(date).startOf("day"));
}

/**
 * Local calendar date in SQLite's `YYYY-MM-DD` form.
 *
 * `toISOString()` is UTC, so using it for a calendar date shifts the day for
 * part of every day in non-UTC timezones. Use this for due dates, sync-queue
 * entry dates, and ledger transaction dates.
 */
export function formatLocalDate(date: DateInput = new Date()): string {
  return toLocalDayjs(date).format("YYYY-MM-DD");
}

/**
 * Converts a local instant to SQLite's UTC `YYYY-MM-DD HH:MM:SS` form.
 *
 * `datetime('now')` stores UTC, so local calendar boundaries must be converted
 * before comparing with columns such as `sold_at` / `purchased_at`.
 */
export function toSqliteTimestamp(date: Dayjs): string {
  return date.toISOString().replace("T", " ").replace("Z", "").slice(0, 19);
}

export function startOfWeek(date: DateInput = new Date()): string {
  return toSqliteTimestamp(toLocalDayjs(date).startOf("week"));
}

export function startOfMonth(date: DateInput = new Date()): string {
  return toSqliteTimestamp(toLocalDayjs(date).startOf("month"));
}

export function startOfYear(date: DateInput = new Date()): string {
  return toSqliteTimestamp(toLocalDayjs(date).startOf("year"));
}

export function daysAgo(days: number): string {
  return toSqliteTimestamp(dayjs().subtract(days, "day"));
}

export function isOverdue(dueDate: string | null | undefined): boolean {
  if (!dueDate) return false;
  return toLocalDayjs(dueDate).isBefore(dayjs(), "day");
}

/** BS month names, matching `nepali-date-converter`'s English names. */
export const NEPALI_MONTHS = [
  "Baisakh",
  "Jestha",
  "Asar",
  "Shrawan",
  "Bhadra",
  "Aswin",
  "Kartik",
  "Mangsir",
  "Poush",
  "Magh",
  "Falgun",
  "Chaitra",
] as const;

export function nepalMonthForDate(date: DateInput = new Date()): string {
  return createNepaliDate(date).format("MMMM");
}

const BS_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * Formats a stored BS date (`YYYY-MM-DD`) for display, e.g.
 * `2083-09-17` → `17 Poush 2083 BS`. Returns the input unchanged when it is
 * not a BS date string so partial/legacy values never throw in lists.
 */
export function formatBsDate(value: string): string {
  const match = BS_DATE_RE.exec(value.trim());
  if (!match) return value;
  const [, year, month, day] = match;
  const monthName = NEPALI_MONTHS[Number(month) - 1];
  if (!monthName) return value;
  return `${Number(day)} ${monthName} ${year} BS`;
}

export function lastMonths(
  count: number,
  from: DateInput = new Date(),
): { label: string; month: string }[] {
  const base = createNepaliDate(from);
  const baseYear = base.getYear();
  const baseMonth = base.getMonth();
  const result: { label: string; month: string }[] = [];
  for (let i = count - 1; i >= 0; i--) {
    const date = new NepaliDate(baseYear, baseMonth, 1);
    date.setMonth(baseMonth - i);
    result.push({
      label: date.format("MMMM"),
      month: date.format("YYYY-MM"),
    });
  }
  return result;
}

export function lastWeekdayLabels(
  from: DateInput = new Date(),
): { label: string; weekday: number }[] {
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const result: { label: string; weekday: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const date = toLocalDayjs(from).subtract(i, "day");
    result.push({ label: days[date.day()], weekday: date.day() });
  }
  return result;
}
