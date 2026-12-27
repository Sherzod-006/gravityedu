import { z } from 'zod'
import { authTexts as t } from './texts.js'

export const PASSWORD_MIN = 8
const PASSWORD_MAX = 128

const email = z.string().trim().min(1, { message: t.errors.emailRequired, abort: true }).pipe(z.email(t.errors.emailInvalid))
const password = z.string().max(PASSWORD_MAX, t.errors.passwordLong(PASSWORD_MAX))

// Sxemada yo‘q maydon (kirishda `fullName`) natijaga tushmaydi, serverga ham yuborilmaydi.
export const schemas = {
  login: z.object({ email, password: password.min(1, t.errors.passwordRequired) }),
  register: z.object({
    fullName: z.string().trim().min(1, t.errors.fullNameRequired).max(200, t.errors.fullNameLong),
    email,
    password: password.min(PASSWORD_MIN, t.errors.passwordShort(PASSWORD_MIN)),
  }),
}
