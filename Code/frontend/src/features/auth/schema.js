import { z } from 'zod'

export const PASSWORD_MIN = 8
const PASSWORD_MAX = 128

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
