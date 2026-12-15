// 식단 화면의 년·월·주차 계산. 날짜는 시간대 영향을 받지 않도록 "YYYY-MM-DD" 문자열로만 다룹니다.
// 한 주는 월요일에 시작하고, 1주차는 그 달 1일이 들어 있는 주입니다.
// 그래서 첫 주와 마지막 주에는 앞뒤 달의 날짜가 섞일 수 있습니다.

const DAY_MS = 24 * 60 * 60 * 1000;

const toDateString = (ms: number) => new Date(ms).toISOString().slice(0, 10);

/** 실제로 존재하는 "YYYY-MM-DD" 날짜인지 확인합니다. (2026-02-30 같은 값은 false) */
export function isDateString(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const ms = Date.parse(value);
  return !Number.isNaN(ms) && toDateString(ms) === value;
}

/** 시작일부터 7일의 날짜를 돌려줍니다. */
export function datesOfWeek(start: string): string[] {
  const ms = Date.parse(start);
  return Array.from({ length: 7 }, (_, i) => toDateString(ms + i * DAY_MS));
}

/** 그 달에 속한 모든 주의 시작일(월요일)을 순서대로 돌려줍니다. month는 1~12입니다. */
export function weekStartsOfMonth(year: number, month: number): string[] {
  const first = Date.UTC(year, month - 1, 1);
  const last = Date.UTC(year, month, 0);
  const daysFromMonday = (new Date(first).getUTCDay() + 6) % 7;

  const starts: string[] = [];
  for (let ms = first - daysFromMonday * DAY_MS; ms <= last; ms += 7 * DAY_MS) {
    starts.push(toDateString(ms));
  }
  return starts;
}

/** 한국 시간 기준 오늘 날짜 */
export function todayInKorea(): string {
  return toDateString(Date.now() + 9 * 60 * 60 * 1000);
}
