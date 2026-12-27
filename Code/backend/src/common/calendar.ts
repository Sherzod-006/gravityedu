const formatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Tashkent',
});

/** Toshkent bo‘yicha kalendar kuni, `date` ustunlari bilan solishtirish uchun (UTC yarim tun). */
export function today(now = new Date()): Date {
  return new Date(`${formatter.format(now)}T00:00:00Z`);
}
