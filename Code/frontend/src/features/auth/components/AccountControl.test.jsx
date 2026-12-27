import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { Providers } from '../../../app/providers.jsx'
import { AccountControl } from './AccountControl.jsx'

const USER = { personId: '1', fullName: 'Sinov Shaxs', email: 'sinov@example.com' }
let replies

beforeEach(() => {
  // jsdom modal dialogni qo‘llamaydi.
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true
  }
  HTMLDialogElement.prototype.close = function () {
    this.open = false
  }
  replies = { '/api/auth/session': [200, { user: null }] }
  vi.stubGlobal(
    'fetch',
    vi.fn(async (path) => {
      const [status, body] = replies[path]
      return new Response(JSON.stringify(body), { status })
    }),
  )
})
afterEach(() => vi.unstubAllGlobals())

const click = async (name) => userEvent.click(await screen.findByRole('button', { name }))
const type = (label, text) => userEvent.type(screen.getByLabelText(label), text)
const open = async () => {
  render(
    <MemoryRouter>
      <AccountControl />
    </MemoryRouter>,
    { wrapper: Providers },
  )
  await click('Kirish')
}

it('noto‘g‘ri to‘ldirilgan forma yuborilmaydi', async () => {
  await open()
  await type('Email', 'xato@')
  await click('Hisobga kirish')
  expect(screen.getByLabelText('Email')).toHaveAccessibleDescription(/to‘liq emas/)
  expect(screen.getByLabelText('Parol')).toHaveAccessibleDescription('Parolni kiriting.')
  expect(fetch).toHaveBeenCalledTimes(1)
})

it('ro‘yxatdan o‘tadi, ismni ko‘rsatadi va chiqadi', async () => {
  replies['/api/auth/register'] = [201, { user: USER }]
  replies['/api/auth/logout'] = [200, { user: null }]
  await open()
  await type('Email', USER.email)
  await click('Ro‘yxatdan o‘tish')
  expect(screen.getByLabelText('Email')).toHaveValue(USER.email)
  await type('Ism va familiya', USER.fullName)
  await type('Parol', 'abcde')
  expect(screen.getByText('Yana kamida 3 ta belgi kerak')).toBeInTheDocument()
  await type('Parol', 'fgh')
  expect(screen.getByText('Parol uzunligi yetarli')).toBeInTheDocument()
  await click('Hisob ochish')

  expect(await screen.findByText(USER.fullName)).toBeInTheDocument()
  const [, request] = fetch.mock.calls.find(([path]) => path === '/api/auth/register')
  expect(JSON.parse(request.body)).toEqual({
    fullName: USER.fullName,
    email: USER.email,
    password: 'abcdefgh',
  })
  await click('Chiqish')
  expect(await screen.findByRole('button', { name: 'Kirish' })).toBeInTheDocument()
})

it('server xatosini ko‘rsatadi va kiritilgan qiymatni saqlaydi', async () => {
  replies['/api/auth/login'] = [401, { code: 'INVALID_CREDENTIALS', message: 'Email yoki parol noto‘g‘ri.' }]
  replies['/api/auth/register'] = [
    409,
    { code: 'EMAIL_TAKEN', message: 'Bu email band.', fieldErrors: { email: ['Bu email band.'] } },
  ]
  await open()
  await type('Email', USER.email)
  await type('Parol', 'sinov-parol')
  await click('Hisobga kirish')
  expect(await screen.findByRole('alert')).toHaveTextContent('Email yoki parol noto‘g‘ri.')
  expect(screen.getByLabelText('Parol')).toHaveValue('sinov-parol')

  await click('Ro‘yxatdan o‘tish')
  expect(screen.getByRole('alert')).toBeEmptyDOMElement()
  await type('Ism va familiya', USER.fullName)
  await click('Hisob ochish')
  expect(await screen.findByText('Bu email band.')).toBeInTheDocument()
  expect(screen.getByLabelText('Email')).toHaveFocus()
})

it('yopilganda parol tozalanadi', async () => {
  await open()
  await type('Parol', 'maxfiy')
  await click('Parolni ko‘rsatish')
  expect(screen.getByLabelText('Parol')).toHaveAttribute('type', 'text')
  await click('Yopish')
  await click('Kirish')
  expect(screen.getByLabelText('Parol')).toHaveValue('')
  expect(screen.getByLabelText('Parol')).toHaveAttribute('type', 'password')
})
