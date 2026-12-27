const UZ_MONTHS = [
  'yanvar',
  'fevral',
  'mart',
  'aprel',
  'may',
  'iyun',
  'iyul',
  'avgust',
  'sentabr',
  'oktabr',
  'noyabr',
  'dekabr',
]

/** `YYYY-MM-DD` kalendar kunini tanlangan tilda ko‘rsatadi. */
export function formatDate(day, language) {
  const [year, month, date] = day.split('-').map(Number)
  if (language === 'uz') return `${year}-yil ${date}-${UZ_MONTHS[month - 1]}`
  return new Intl.DateTimeFormat(language, { dateStyle: 'long' }).format(new Date(year, month - 1, date))
}

/** Shu kundagi soat: 09:05. */
export const formatTime = (iso) =>
  new Intl.DateTimeFormat('ru', { hour: '2-digit', minute: '2-digit' }).format(new Date(iso))

/** ISO vaqtni tanlangan tilda, qurilmaning vaqt mintaqasida ko‘rsatadi. */
export function formatDateTime(iso, language) {
  const date = new Date(iso)
  if (language !== 'uz') {
    return new Intl.DateTimeFormat(language, { dateStyle: 'long', timeStyle: 'short' }).format(date)
  }
  // Brauzerlar o‘zbekcha oy nomlarini bilmaydi: "2026 M12 27" chiqadi.
  const time = [date.getHours(), date.getMinutes()].map((part) => String(part).padStart(2, '0'))
  return `${date.getFullYear()}-yil ${date.getDate()}-${UZ_MONTHS[date.getMonth()]}, ${time.join(':')}`
}

const UZ_MONTHS_SHORT = ['yan', 'fev', 'mar', 'apr', 'may', 'iyn', 'iyl', 'avg', 'sen', 'okt', 'noy', 'dek']

/** `YYYY-MM` oyni ko‘rsatadi: `short` — o‘q yozuvi uchun faqat oy nomi. */
export function formatMonth(value, language, { short = false } = {}) {
  const [year, month] = value.split('-').map(Number)
  if (language === 'uz') {
    return short ? UZ_MONTHS_SHORT[month - 1] : `${year}-yil ${UZ_MONTHS[month - 1]}`
  }
  const options = short ? { month: 'short' } : { month: 'long', year: 'numeric' }
  return new Intl.DateTimeFormat(language, options).format(new Date(year, month - 1))
}

// O‘zbekcha son yozuvi ruschadagidek: 1 250 va 7,5. Brauzer buni o‘zi bilmaydi.
const numberLocale = (language) => (language === 'uz' ? 'ru' : language)

/** Son yoki decimal string. */
export const formatNumber = (value, language) =>
  new Intl.NumberFormat(numberLocale(language)).format(value)

export const formatPercent = (share, language) =>
  new Intl.NumberFormat(numberLocale(language), { style: 'percent' }).format(share)

const UZ_UNITS = { year: 'yil', month: 'oy', day: 'kun' }

/** Kunlar sonini eng yirik birligida ko‘rsatadi: "2 yil", "5 oy", "12 kun". */
export function formatDuration(days, language) {
  const [count, unit] =
    days >= 365 ? [days / 365.25, 'year'] : days >= 31 ? [days / 30.44, 'month'] : [days, 'day']
  const whole = Math.max(Math.floor(count), unit === 'day' ? 0 : 1)
  if (language === 'uz') return `${whole} ${UZ_UNITS[unit]}`
  return new Intl.NumberFormat(language, { style: 'unit', unit, unitDisplay: 'long' }).format(whole)
}
