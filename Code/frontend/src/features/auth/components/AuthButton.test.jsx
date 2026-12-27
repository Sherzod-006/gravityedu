import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, it, vi } from 'vitest'
import { AuthButton } from './AuthButton.jsx'

beforeEach(() => {
  // jsdom modal dialogni qo‘llamaydi.
  HTMLDialogElement.prototype.showModal = vi.fn(function () {
    this.open = true
  })
  HTMLDialogElement.prototype.close = vi.fn(function () {
    this.open = false
  })
})

const click = (name) => userEvent.click(screen.getByRole('button', { name }))

it('bo‘sh formada xatolarni maydon yonida ko‘rsatadi', async () => {
  render(<AuthButton />)
  await click('Kirish')
  await click('Hisobga kirish')
  expect(screen.getByLabelText('Telefon raqam')).toHaveAccessibleDescription(
    '+998 Telefon raqamingizni kiriting.',
  )
  expect(screen.getByLabelText('Parol')).toBeInvalid()
})

it('ro‘yxatdan o‘tish: telefon saqlanadi, raqam ajratiladi, parol uzunligi kuzatiladi', async () => {
  render(<AuthButton />)
  await click('Kirish')
  await userEvent.type(screen.getByLabelText('Telefon raqam'), '901234567')
  await click('Ro‘yxatdan o‘tish')
  expect(screen.getByLabelText('Telefon raqam')).toHaveValue('90 123 45 67')

  await userEvent.type(screen.getByLabelText('Ism va familiya'), 'Sinov Shaxs')
  await userEvent.type(screen.getByLabelText('Parol'), 'abcde')
  expect(screen.getByText('Yana kamida 3 ta belgi kerak')).toBeInTheDocument()
  await click('Hisob ochish')
  expect(screen.getByText('Parol kamida 8 ta belgidan iborat bo‘lsin.')).toBeInTheDocument()

  await userEvent.type(screen.getByLabelText('Parol'), 'fgh')
  expect(screen.getByText('Parol uzunligi yetarli')).toBeInTheDocument()
  await click('Hisob ochish')
  expect(await screen.findByText(/hech qayerga yuborilmadi/)).toBeInTheDocument()
})

it('parolni ko‘rsatadi va yopilganda formani tozalaydi', async () => {
  render(<AuthButton />)
  await click('Kirish')
  await userEvent.type(screen.getByLabelText('Parol'), 'maxfiy')
  await click('Parolni ko‘rsatish')
  expect(screen.getByLabelText('Parol')).toHaveAttribute('type', 'text')
  await click('Yopish')
  await click('Kirish')
  expect(screen.getByLabelText('Parol')).toHaveValue('')
  expect(screen.getByLabelText('Parol')).toHaveAttribute('type', 'password')
})
