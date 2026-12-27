import { afterEach, expect, it, vi } from 'vitest'
import { api } from './http.js'

const respond = (body, status = 200) =>
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(body, { status })))

afterEach(() => vi.unstubAllGlobals())

it('JSON yuboradi va javobni qaytaradi', async () => {
  respond('{"id":"1"}', 201)
  await expect(api('/schools', { method: 'POST', body: { name: 'A' } })).resolves.toEqual({ id: '1' })
  expect(fetch).toHaveBeenCalledWith(
    '/api/schools',
    expect.objectContaining({ method: 'POST', body: '{"name":"A"}' }),
  )
})

it('backend xatosini maydonlari bilan beradi', async () => {
  const error = { code: 'VALIDATION_FAILED', message: 'Tekshiring.', fieldErrors: { name: ['Kiriting.'] } }
  respond(JSON.stringify(error), 400)
  await expect(api('/x')).rejects.toMatchObject({ status: 400, ...error })
})

it('JSON bo‘lmagan xato va aloqa uzilishi ham ApiError bo‘ladi', async () => {
  respond('<html>', 502)
  await expect(api('/x')).rejects.toMatchObject({ status: 502, code: 'INTERNAL_ERROR' })
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('failed')))
  await expect(api('/x')).rejects.toMatchObject({ code: 'NETWORK_ERROR' })
})
