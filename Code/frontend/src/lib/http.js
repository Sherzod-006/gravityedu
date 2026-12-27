import { getTexts } from './texts.js'

export class ApiError extends Error {
  constructor({ status, code, message, fieldErrors }) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.fieldErrors = fieldErrors ?? {}
  }
}

/** Server bergan fayl manzilini brauzer uchun to‘ldiradi. */
export const fileUrl = (path) => path && `/api${path}`

/** Backendga so‘rov. Har qanday muvaffaqiyatsizlik `ApiError` bo‘lib chiqadi. */
export async function api(path, { method = 'GET', body, signal } = {}) {
  let response
  try {
    response = await fetch(`/api${path}`, {
      method,
      signal,
      headers: body === undefined ? undefined : { 'content-type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch (error) {
    if (signal?.aborted) throw error
    throw new ApiError({ status: 0, code: 'NETWORK_ERROR', message: getTexts().errors.network })
  }

  const text = await response.text()
  let data = null
  try {
    data = text ? JSON.parse(text) : null
  } catch {
    // JSON bo‘lmagan javob (masalan, proxy xatosi) quyida umumiy xatoga aylanadi.
    if (response.ok) {
      throw new ApiError({
        status: response.status,
        code: 'INVALID_RESPONSE',
        message: getTexts().errors.unexpected,
      })
    }
  }
  if (!response.ok) {
    const { codes, unexpected } = getTexts().errors
    throw new ApiError({
      status: response.status,
      code: data?.code ?? 'INTERNAL_ERROR',
      message: codes[data?.code] ?? data?.message ?? unexpected,
      fieldErrors: data?.fieldErrors,
    })
  }
  return data
}
