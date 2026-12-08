const MONTHS_GENITIVE = [
  'января',
  'февраля',
  'марта',
  'апреля',
  'мая',
  'июня',
  'июля',
  'августа',
  'сентября',
  'октября',
  'ноября',
  'декабря',
];

const MONTHS_NOMINATIVE = [
  'Январь',
  'Февраль',
  'Март',
  'Апрель',
  'Май',
  'Июнь',
  'Июль',
  'Август',
  'Сентябрь',
  'Октябрь',
  'Ноябрь',
  'Декабрь',
];

const WEEKDAYS_SHORT = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
export const CALENDAR_WEEKDAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

export function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getTodayKey(): string {
  return toDateKey(new Date());
}

export function parseDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0);
}

export function addDays(dateKey: string, deltaDays: number): string {
  const dt = parseDateKey(dateKey);
  dt.setDate(dt.getDate() + deltaDays);
  return toDateKey(dt);
}

export function daysBetween(olderKey: string, newerKey: string): number {
  const a = parseDateKey(olderKey).getTime();
  const b = parseDateKey(newerKey).getTime();
  return Math.round((b - a) / (1000 * 60 * 60 * 24));
}

export function formatRussianDate(dateKey: string, includeYear = false): string {
  const dt = parseDateKey(dateKey);
  const day = dt.getDate();
  const month = MONTHS_GENITIVE[dt.getMonth()];
  if (includeYear) {
    return `${day} ${month} ${dt.getFullYear()}`;
  }
  return `${day} ${month}`;
}

export function formatShortDate(dateKey: string): string {
  const dt = parseDateKey(dateKey);
  const day = String(dt.getDate()).padStart(2, '0');
  const month = String(dt.getMonth() + 1).padStart(2, '0');
  return `${day}.${month}`;
}

export function formatFriendlyDate(dateKey: string, todayKey = getTodayKey()): string {
  if (dateKey === todayKey) return 'Сегодня';
  if (dateKey === addDays(todayKey, -1)) return 'Вчера';
  if (dateKey === addDays(todayKey, 1)) return 'Завтра';
  const dt = parseDateKey(dateKey);
  const wd = WEEKDAYS_SHORT[dt.getDay()];
  return `${wd}, ${formatRussianDate(dateKey)}`;
}

export function formatMonthTitle(year: number, monthIndex: number): string {
  return `${MONTHS_NOMINATIVE[monthIndex]} ${year}`;
}

export function getWeekdayShort(dateKey: string): string {
  return WEEKDAYS_SHORT[parseDateKey(dateKey).getDay()];
}

export interface CalendarCell {
  dateKey: string;
  dayNumber: number;
  isCurrentMonth: boolean;
}

export function buildMonthGrid(year: number, monthIndex: number): CalendarCell[] {
  const firstOfMonth = new Date(year, monthIndex, 1, 12, 0, 0);
  const jsWeekday = firstOfMonth.getDay(); // 0=Sun..6=Sat
  const mondayOffset = (jsWeekday + 6) % 7; // 0=Mon..6=Sun

  const startDate = new Date(year, monthIndex, 1 - mondayOffset, 12, 0, 0);
  const cells: CalendarCell[] = [];
  for (let i = 0; i < 42; i++) {
    const dt = new Date(startDate);
    dt.setDate(startDate.getDate() + i);
    cells.push({
      dateKey: toDateKey(dt),
      dayNumber: dt.getDate(),
      isCurrentMonth: dt.getMonth() === monthIndex,
    });
  }
  // Drop trailing week if completely next month
  const lastWeekAllNext = cells.slice(35).every((c) => !c.isCurrentMonth);
  return lastWeekAllNext ? cells.slice(0, 35) : cells;
}

export function getRecentWeekStrip(anchorDateKey: string): string[] {
  const dt = parseDateKey(anchorDateKey);
  const jsWeekday = dt.getDay(); // 0=Sun..6=Sat
  const mondayOffset = (jsWeekday + 6) % 7; // 0=Mon..6=Sun
  const mondayKey = addDays(anchorDateKey, -mondayOffset);

  const days: string[] = [];
  for (let i = 0; i < 7; i++) {
    days.push(addDays(mondayKey, i));
  }
  return days;
}
