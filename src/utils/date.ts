export const WEEKDAY_LABELS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'] as const;

export const MONTH_NAMES_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
] as const;

export const DAY_NAMES_FULL_ID = [
  'Minggu',
  'Senin',
  'Selasa',
  'Rabu',
  'Kamis',
  'Jumat',
  'Sabtu',
] as const;

export function padTwo(value: number): string {
  return String(value).padStart(2, '0');
}

export function formatDateKey(date: Date): string {
  return `${date.getFullYear()}-${padTwo(date.getMonth() + 1)}-${padTwo(date.getDate())}`;
}

export function parseDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function getTodayKey(): string {
  return formatDateKey(new Date());
}

export function isSameMonth(dateKey: string, year: number, monthIndex: number): boolean {
  const [y, m] = dateKey.split('-').map(Number);
  return y === year && m - 1 === monthIndex;
}

export function formatMonthYear(year: number, monthIndex: number): string {
  return `${MONTH_NAMES_ID[monthIndex]} ${year}`;
}

export function formatFullDateId(dateKey: string): string {
  const date = parseDateKey(dateKey);
  const dayName = DAY_NAMES_FULL_ID[date.getDay()];
  const dayNum = date.getDate();
  const monthName = MONTH_NAMES_ID[date.getMonth()];
  return `${dayName}, ${dayNum} ${monthName} ${date.getFullYear()}`;
}

export function formatShortDateId(dateKey: string): string {
  const date = parseDateKey(dateKey);
  const dayNum = date.getDate();
  const monthName = MONTH_NAMES_ID[date.getMonth()].slice(0, 3);
  return `${dayNum} ${monthName}`;
}

export interface CalendarCellDay {
  dateKey: string;
  dayNumber: number;
  isCurrentMonth: boolean;
  isToday: boolean;
  isWeekend: boolean;
}

/**
 * Generates a Monday-to-Sunday calendar grid covering all days of the target month.
 */
export function getMonthGridDays(year: number, monthIndex: number): CalendarCellDay[] {
  const todayKey = getTodayKey();
  const firstOfMonth = new Date(year, monthIndex, 1);
  const lastOfMonth = new Date(year, monthIndex + 1, 0);

  // Convert JS getDay() (0=Sun..6=Sat) to Monday-first index (0=Mon..6=Sun)
  const startOffset = (firstOfMonth.getDay() + 6) % 7;
  const daysInMonth = lastOfMonth.getDate();
  const totalVisible = startOffset + daysInMonth;
  const totalCells = Math.ceil(totalVisible / 7) * 7;

  const cells: CalendarCellDay[] = [];
  for (let i = 0; i < totalCells; i++) {
    const dayDate = new Date(year, monthIndex, 1 - startOffset + i);
    const dateKey = formatDateKey(dayDate);
    const dayOfWeek = dayDate.getDay();
    cells.push({
      dateKey,
      dayNumber: dayDate.getDate(),
      isCurrentMonth: dayDate.getMonth() === monthIndex && dayDate.getFullYear() === year,
      isToday: dateKey === todayKey,
      isWeekend: dayOfWeek === 0 || dayOfWeek === 6,
    });
  }

  return cells;
}

export function clampDayInMonth(year: number, monthIndex: number, targetDay: number): string {
  const maxDay = new Date(year, monthIndex + 1, 0).getDate();
  const safeDay = Math.min(Math.max(1, targetDay), maxDay);
  return `${year}-${padTwo(monthIndex + 1)}-${padTwo(safeDay)}`;
}
