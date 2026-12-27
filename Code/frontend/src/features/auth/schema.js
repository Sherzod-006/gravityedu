import { z } from 'zod'

export const PASSWORD_MIN = 8
const PASSWORD_MAX = 128

/** O‘zbekiston raqami kodsiz yozilsa ham `+998…` ko‘rinishiga keladi. */
function normalizePhone(value) {
  const phone = value.replace(/[\s()-]/g, '')
  if (/^\d{9}$/.test(phone)) return `+998${phone}`
  return /^998\d{9}$/.test(phone) ? `+${phone}` : phone
}

/** Qurilmadagi bugungi kun, `YYYY-MM-DD`. */
export const todayValue = () => new Date().toLocaleDateString('en-CA')

/** `errors` — tanlangan tildagi xato matnlari. */
export function createSchemas(errors) {
  const email = z
    .string()
    .trim()
    .min(1, { message: errors.emailRequired, abort: true })
    .pipe(z.email(errors.emailInvalid))
  const fullName = z
    .string()
    .trim()
    .min(1, errors.fullNameRequired)
    .max(200, errors.fullNameLong)
  const password = z.string().max(PASSWORD_MAX, errors.passwordLong(PASSWORD_MAX))

  // Sxemada yo‘q maydon (kirishda `fullName`) natijaga tushmaydi, serverga ham yuborilmaydi.
  return {
    profile: z.object({ fullName }),
    // Hammasi ixtiyoriy: bo‘sh qator serverda qiymatni tozalaydi.
    details: z.object({
      birthDate: z
        .string()
        .refine((day) => !day || (day >= '1900-01-01' && day <= todayValue()), errors.birthDateInvalid),
      phone: z
        .string()
        .transform(normalizePhone)
        .refine((phone) => !phone || /^\+[1-9]\d{7,14}$/.test(phone), errors.phoneInvalid),
      region: z.string(),
      district: z.string().trim().max(100, errors.tooLong(100)),
      address: z.string().trim().max(300, errors.tooLong(300)),
    }),
    email: z.object({ email, currentPassword: password.min(1, errors.passwordRequired) }),
    password: z.object({
      currentPassword: password.min(1, errors.passwordRequired),
      newPassword: password.min(PASSWORD_MIN, errors.passwordShort(PASSWORD_MIN)),
    }),
    login: z.object({ email, password: password.min(1, errors.passwordRequired) }),
    register: z.object({
      fullName,
      email,
      password: password.min(PASSWORD_MIN, errors.passwordShort(PASSWORD_MIN)),
    }),
  }
}
