/** Kod (+998) siz 9 raqam. Kod bilan yozilgan yoki qo‘yilgan raqamdan kod olib tashlanadi. */
export function phoneDigits(value) {
  const digits = value.replace(/\D/g, '')
  const local = digits.length > 9 && digits.startsWith('998') ? digits.slice(3) : digits
  return local.slice(0, 9)
}

/** `901234567` → `90 123 45 67`. To‘liq bo‘lmagan raqam ham shu tartibda ajratiladi. */
export function formatPhone(value) {
  const digits = phoneDigits(value)
  return [digits.slice(0, 2), digits.slice(2, 5), digits.slice(5, 7), digits.slice(7)]
    .filter(Boolean)
    .join(' ')
}
