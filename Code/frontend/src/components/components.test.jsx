import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Button } from './Button.jsx'
import { SelectField, TextField } from './Field.jsx'
import { Table } from './Table.jsx'
import { ToastProvider } from './Toast.jsx'
import { useToast } from './toast-context.js'

describe('Button', () => {
  it('loading paytida formani qayta yubormaydi', async () => {
    const onSubmit = vi.fn((event) => event.preventDefault())
    const onClick = vi.fn()
    render(
      <form onSubmit={onSubmit}>
        <input aria-label="nom" />
        <Button type="submit" loading onClick={onClick}>
          Saqlash
        </Button>
      </form>,
    )
    await userEvent.click(screen.getByRole('button'))
    await userEvent.type(screen.getByLabelText('nom'), 'a{Enter}')
    expect(onSubmit).not.toHaveBeenCalled()
    expect(onClick).not.toHaveBeenCalled()
  })
})

describe('Field', () => {
  it('izoh va xatoni maydonga bog‘laydi', () => {
    render(<TextField label="Nomi" hint="Rasmiy nom." error="Kiriting." />)
    const input = screen.getByLabelText('Nomi')
    expect(input).toBeInvalid()
    expect(input).toHaveAccessibleDescription('Rasmiy nom. Kiriting.')
  })

  it('variantsiz select faol emas', () => {
    render(<SelectField label="Tuman" options={[]} />)
    expect(screen.getByLabelText('Tuman')).toBeDisabled()
    expect(screen.getByText('Variantlar yo‘q')).toBeInTheDocument()
  })
})

describe('Table', () => {
  const props = {
    caption: 'Maktablar',
    columns: [{ key: 'name', header: 'Maktab', sortable: true }],
    rows: [{ id: '1', name: 'A' }],
  }

  it('saralash yo‘nalishini almashtiradi', async () => {
    const onSort = vi.fn()
    render(<Table {...props} sort={{ key: 'name', direction: 'asc' }} onSort={onSort} />)
    expect(screen.getByRole('columnheader')).toHaveAttribute('aria-sort', 'ascending')
    await userEvent.click(screen.getByRole('button', { name: 'Maktab' }))
    expect(onSort).toHaveBeenCalledWith({ key: 'name', direction: 'desc' })
  })

  it('yuklanish, bo‘sh va xato holatlari', async () => {
    const onRetry = vi.fn()
    const { rerender } = render(<Table {...props} rows={undefined} loading />)
    expect(screen.getByRole('status')).toHaveTextContent('Yuklanmoqda')
    rerender(<Table {...props} rows={[]} empty={{ title: 'Topilmadi' }} />)
    expect(screen.getByText('Topilmadi')).toBeInTheDocument()
    rerender(<Table {...props} error={{ message: 'Yuklanmadi.', onRetry }} />)
    expect(screen.getByRole('alert')).toHaveTextContent('Yuklanmadi.')
    await userEvent.click(screen.getByRole('button', { name: 'Qayta urinish' }))
    expect(onRetry).toHaveBeenCalled()
  })

  it('qo‘shni sahifa bo‘lmasa tugma faol emas', () => {
    render(<Table {...props} pagination={{ onNext: () => {} }} />)
    expect(screen.getByRole('button', { name: 'Oldingi' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Keyingi' })).toBeEnabled()
  })
})

describe('Toast', () => {
  afterEach(() => vi.useRealTimers())

  function Trigger({ type }) {
    const toast = useToast()
    return <button onClick={() => toast({ type, message: type })}>{`ochish ${type}`}</button>
  }

  it('muvaffaqiyat o‘zi yopiladi, xato yopilguncha turadi', () => {
    vi.useFakeTimers()
    render(
      <ToastProvider>
        <Trigger type="success" />
        <Trigger type="error" />
      </ToastProvider>,
    )
    const region = within(screen.getByRole('region', { name: 'Bildirishnomalar' }))
    fireEvent.click(screen.getByText('ochish success'))
    fireEvent.click(screen.getByText('ochish error'))
    expect(region.getAllByRole('listitem')).toHaveLength(2)
    act(() => vi.advanceTimersByTime(7000))
    expect(region.getAllByRole('listitem')).toHaveLength(1)
    fireEvent.click(region.getByRole('button', { name: 'Yopish' }))
    expect(region.queryByRole('listitem')).not.toBeInTheDocument()
  })
})
