import { z } from 'zod'
import { phoneDigits } from './phone.js'
import { authTexts as t } from './texts.js'

export const PASSWORD_MIN = 8

const phone = z
  .string()
  .refine((value) => value !== '', { message: t.errors.phoneRequired, abort: true })
  .refine((value) => phoneDigits(value).length === 9, t.errors.phoneInvalid)

export const schemas = {
  login: z.object({ phone, password: z.string().min(1, t.errors.passwordRequired) }),
  register: z.object({
    fullName: z.string().trim().min(1, t.errors.fullNameRequired),
    phone,
    password: z.string().min(PASSWORD_MIN, t.errors.passwordShort(PASSWORD_MIN)),
  }),
}
