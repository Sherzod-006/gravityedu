/** Shaxsiy ma’lumotlar, to‘ldirish tartibida. */
export const DETAIL_FIELDS = ['birthDate', 'phone', 'region', 'district', 'address']

const COUNTED = ['fullName', 'email', 'photoUrl', ...DETAIL_FIELDS]

export const missingFields = (user) => COUNTED.filter((field) => !user[field])

/** Profilning necha foizi to‘ldirilgan. */
export const profilePercent = (user) =>
  Math.round((1 - missingFields(user).length / COUNTED.length) * 100)

/** `field` dan keyingi bo‘sh maydon. `field` berilmasa birinchisi. */
export const nextMissingDetail = (user, field) =>
  DETAIL_FIELDS.slice(DETAIL_FIELDS.indexOf(field) + 1).find((key) => !user[key]) ?? null
