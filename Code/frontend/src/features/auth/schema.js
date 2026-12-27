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
  const password = z.string().max(PASSWORD_MAX, errors.passwordLong(PASSWORD_MAX))

  // Sxemada yo‘q maydon (kirishda `fullName`) natijaga tushmaydi, serverga ham yuborilmaydi.
  return {
    login: z.object({ email, password: password.min(1, errors.passwordRequired) }),
    register: z.object({
      fullName: z.string().trim().min(1, errors.fullNameRequired).max(200, errors.fullNameLong),
      email,
      password: password.min(PASSWORD_MIN, errors.passwordShort(PASSWORD_MIN)),
    }),
  }
}
