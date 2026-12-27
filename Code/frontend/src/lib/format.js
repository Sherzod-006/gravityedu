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
