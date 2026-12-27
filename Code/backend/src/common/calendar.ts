const formatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Tashkent',
});

/** Toshkent bo‘yicha kalendar kuni, `date` ustunlari bilan solishtirish uchun (UTC yarim tun). */
export function today(now = new Date()): Date {
  return new Date(`${formatter.format(now)}T00:00:00Z`);
}

/** Toshkentdagi bugungi yarim tun, aniq vaqt bilan solishtirish uchun (UTC+5, yozgi vaqt yo‘q). */
export const startOfToday = (now = new Date()): Date =>
  new Date(today(now).getTime() - 5 * 3_600_000);
