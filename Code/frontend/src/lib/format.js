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
