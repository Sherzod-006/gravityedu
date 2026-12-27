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

/** To‘lgan yosh. Ikkala kun ham `date` ustuni ko‘rinishida (UTC yarim tun). */
export function ageOn(birthDate: Date, day = today()): number {
  const years = day.getUTCFullYear() - birthDate.getUTCFullYear();
  const birthday =
    day.getUTCMonth() - birthDate.getUTCMonth() ||
    day.getUTCDate() - birthDate.getUTCDate();
  return birthday < 0 ? years - 1 : years;
}
