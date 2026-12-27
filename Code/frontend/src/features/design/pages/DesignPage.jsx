import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { Avatar } from '../../../components/Avatar.jsx'
import { Button } from '../../../components/Button.jsx'
import { Card } from '../../../components/Card.jsx'
import { BarList } from '../../../components/charts/BarList.jsx'
import { ChartCard } from '../../../components/charts/ChartCard.jsx'
import { ColumnChart } from '../../../components/charts/ColumnChart.jsx'
import { DonutChart } from '../../../components/charts/DonutChart.jsx'
import { LineChart } from '../../../components/charts/LineChart.jsx'
import { Dialog } from '../../../components/Dialog.jsx'
import { SelectField, TextareaField, TextField } from '../../../components/Field.jsx'
import { IconButton } from '../../../components/IconButton.jsx'
import { PageHeader } from '../../../components/PageHeader.jsx'
import { Presence } from '../../../components/Presence.jsx'
import { SegmentedControl } from '../../../components/SegmentedControl.jsx'
import { StateView } from '../../../components/StateView.jsx'
import { Status } from '../../../components/Status.jsx'
import { Table } from '../../../components/Table.jsx'
import { Tabs } from '../../../components/Tabs.jsx'
import { useToast } from '../../../components/toast-context.js'
import { api } from '../../../lib/http.js'
import styles from './DesignPage.module.css'

/* Faqat ishlab chiqishda ochiladi: umumiy komponentlar va ularning holatlari. Ma’lumotlar o‘ylab topilgan. */

const COLORS = [
  'background',
  'surface',
  'text',
  'muted',
  'primary',
  'success',
  'warning',
  'danger',
  'border',
  'border-control',
]

const SCHOOLS = [
  { id: '1', name: 'Namuna maktabi 1', region: 'Toshkent', students: 480, status: 'open' },
  { id: '2', name: 'Namuna maktabi 2', region: 'Samarqand', students: 312, status: 'closed' },
  { id: '3', name: 'Namuna maktabi 3', region: 'Buxoro', students: 655, status: 'open' },
]

const COLUMNS = [
  { key: 'name', header: 'Maktab', sortable: true },
  { key: 'region', header: 'Hudud' },
  { key: 'students', header: 'O‘quvchilar', numeric: true, sortable: true, hideOnCard: true },
  {
    key: 'status',
    header: 'Qabul',
    render: ({ status }) =>
      status === 'open' ? (
        <Status tone="success">Ochiq</Status>
      ) : (
        <Status tone="warning">Yopiq</Status>
      ),
  },
]

const schema = z.object({
  name: z.string().trim().min(1, 'Maktab nomini kiriting.'),
  region: z.string().min(1, 'Hududni tanlang.'),
  note: z.string(),
})

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

function Section({ title, children }) {
  return (
    <section className={styles.section}>
      <h2>{title}</h2>
      {children}
    </section>
  )
}

function SegmentedDemo() {
  const [view, setView] = useState('table')
  const [period, setPeriod] = useState('week')
  return (
    <>
      <SegmentedControl
        label="Ko‘rinishi"
        value={view}
        onChange={setView}
        options={[
          { value: 'table', label: 'Jadval', icon: 'checklist' },
          { value: 'cards', label: 'Kartalar', icon: 'dashboard' },
        ]}
      />
      <SegmentedControl
        label="Davr"
        value={period}
        onChange={setPeriod}
        options={[
          { value: 'week', label: 'Hafta' },
          { value: 'month', label: 'Oy' },
        ]}
      />
    </>
  )
}

function TabsDemo() {
  const [tab, setTab] = useState('lessons')
  return (
    <Tabs
      label="Sinf bo‘limlari"
      value={tab}
      onChange={setTab}
      tabs={[
        { id: 'lessons', label: 'Darslar', icon: 'book' },
        { id: 'pupils', label: 'O‘quvchilar', icon: 'students' },
      ]}
    >
      <p>{tab === 'lessons' ? 'Darslar ro‘yxati' : 'O‘quvchilar ro‘yxati'}</p>
    </Tabs>
  )
}

const QUARTERS = ['1-chorak', '2-chorak', '3-chorak', '4-chorak'].map((label) => ({ key: label, label, short: label }))
const PARTS = [
  { key: 'a', label: 'Namuna A', color: 'var(--chart-1)', values: [40, 52, 61, 74] },
  { key: 'b', label: 'Namuna B', color: 'var(--chart-2)', values: [22, 20, 31, 28] },
]

function ChartsDemo() {
  const table = {
    columns: [
      { key: 'id', header: 'Chorak' },
      ...PARTS.map(({ key, label }) => ({ key, header: label, numeric: true })),
    ],
    rows: QUARTERS.map(({ key }, index) => ({ id: key, a: PARTS[0].values[index], b: PARTS[1].values[index] })),
  }
  const last = PARTS.map(({ values, ...part }) => ({ ...part, value: values.at(-1) }))
  return (
    <div className={styles.cards}>
      <ChartCard title="Chiziqli" legend={PARTS} table={table}>
        <LineChart label="Chiziqli" points={QUARTERS} series={PARTS} />
      </ChartCard>
      <ChartCard title="Ustunli" legend={PARTS} table={table}>
        <ColumnChart label="Ustunli" points={QUARTERS} series={PARTS} />
      </ChartCard>
      <ChartCard title="Doiraviy">
        <DonutChart parts={last} />
      </ChartCard>
      <ChartCard title="Reyting">
        <BarList items={last} color="var(--chart-5)" />
      </ChartCard>
      <ChartCard title="Bo‘sh" empty={{ title: 'Hali ma’lumot yo‘q' }} />
    </div>
  )
}

function ServerStatus() {
  const { isPending, isError, error, refetch } = useQuery({
    queryKey: ['health'],
    queryFn: ({ signal }) => api('/health', { signal }),
  })
  if (isPending) return <StateView type="loading" />
  if (isError) {
    return (
      <StateView
        type="error"
        title={error.message}
        action={<Button onClick={() => refetch()}>Qayta urinish</Button>}
      />
    )
  }
  return <StateView type="success" title="Server va baza ishlayapti" />
}

function DemoForm() {
  const toast = useToast()
  const { register, handleSubmit, formState } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { name: '', region: '', note: '' },
  })
  const { errors, isSubmitting } = formState

  const save = async ({ name }) => {
    await wait(800)
    toast({ type: 'success', message: `${name} saqlandi.` })
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit(save)} noValidate>
      <TextField
        label="Maktab nomi"
        hint="Guvohnomadagi rasmiy nom."
        error={errors.name?.message}
        {...register('name')}
      />
      <SelectField
        label="Hudud"
        options={['Toshkent', 'Samarqand', 'Buxoro'].map((value) => ({ value, label: value }))}
        error={errors.region?.message}
        {...register('region')}
      />
      <SelectField label="Tuman" options={[]} />
      <TextField label="Taklif kodi" optional suffix={<IconButton icon="info" label="Kod haqida" />} />
      <TextareaField label="Izoh" optional {...register('note')} />
      <TextField label="Ariza raqami" value="Yuborilgach beriladi" disabled readOnly />
      <div className={styles.row}>
        <Button type="submit" variant="primary" loading={isSubmitting}>
          {isSubmitting ? 'Saqlanmoqda…' : 'Saqlash'}
        </Button>
      </div>
    </form>
  )
}

function DemoTable() {
  const [sort, setSort] = useState({ key: 'name', direction: 'asc' })
  const [state, setState] = useState('data')
  const sign = sort.direction === 'asc' ? 1 : -1
  const rows = SCHOOLS.toSorted((a, b) => (a[sort.key] > b[sort.key] ? sign : -sign))

  return (
    <>
      <SelectField
        className={styles.narrow}
        label="Jadval holati"
        value={state}
        onChange={(event) => setState(event.target.value || 'data')}
        options={[
          { value: 'data', label: 'Ma’lumot bor' },
          { value: 'loading', label: 'Yuklanish' },
          { value: 'empty', label: 'Bo‘sh' },
          { value: 'error', label: 'Xato' },
        ]}
      />
      <Table
        caption="Maktablar"
        columns={COLUMNS}
        rows={state === 'data' ? rows : []}
        loading={state === 'loading'}
        error={
          state === 'error'
            ? { message: 'Maktablarni yuklab bo‘lmadi.', onRetry: () => setState('data') }
            : undefined
        }
        empty={{
          title: 'Mos maktab topilmadi',
          description: 'Filtrlarni o‘zgartirib ko‘ring.',
          action: <Button onClick={() => setState('data')}>Filtrni tozalash</Button>,
        }}
        sort={sort}
        onSort={setSort}
        pagination={{ onNext: () => {} }}
      />
    </>
  )
}

function DemoDialog() {
  const toast = useToast()
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  return (
    <>
      <Button onClick={() => setOpen(true)}>Arizani qaytarib olish</Button>
      <Dialog
        open={open}
        title="Ariza qaytarib olinsinmi?"
        onClose={close}
        actions={
          <>
            <Button onClick={close}>Bekor qilish</Button>
            <Button
              variant="danger"
              onClick={() => {
                close()
                toast({ type: 'info', message: 'Ariza qaytarib olindi.' })
              }}
            >
              Qaytarib olish
            </Button>
          </>
        }
      >
        <p>Maktab arizani boshqa ko‘rmaydi. Keyin yangi ariza yuborishingiz mumkin.</p>
      </Dialog>
    </>
  )
}

export function DesignPage() {
  const toast = useToast()

  return (
    <>
      <PageHeader
        title="Dizayn tizimi"
        description="Umumiy komponentlar va ularning holatlari. Sahifa faqat ishlab chiqish muhitida ochiladi."
      />

      <Section title="Hududlar">
        <div className={styles.row}>
          <Button to="/me">Shaxsiy</Button>
          <Button to="/platform">Platforma</Button>
          <Button to="/school/demo">Maktab</Button>
        </div>
      </Section>

      <Section title="Ranglar">
        <ul className={styles.swatches}>
          {COLORS.map((name) => (
            <li key={name}>
              <span className={styles.swatch} style={{ background: `var(--${name})` }} />
              {name}
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Tugmalar">
        <div className={styles.row}>
          <Button variant="primary">Asosiy</Button>
          <Button>Ikkilamchi</Button>
          <Button variant="quiet">Sokin</Button>
          <Button variant="danger">Xavfli</Button>
          <Button variant="primary" loading>
            Saqlanmoqda…
          </Button>
          <Button variant="primary" disabled>
            Faol emas
          </Button>
        </div>
      </Section>

      <Section title="Belgili tugmalar">
        <div className={styles.row}>
          <IconButton icon="show" label="Ko‘rsatish" />
          <IconButton icon="logout" label="Chiqish" variant="outlined" />
          <IconButton icon="menu" label="Yuklanmoqda" variant="outlined" loading />
        </div>
      </Section>

      <Section title="Avatar">
        <Avatar size="large" name="Namuna Shaxs" />
        <Avatar name="Namuna Shaxs" />
      </Section>

      <Section title="Bo‘limlar">
        <TabsDemo />
      </Section>

      <Section title="Tanlagich">
        <SegmentedDemo />
      </Section>

      <Section title="Forma">
        <DemoForm />
      </Section>

      <Section title="Jadval">
        <DemoTable />
      </Section>

      <Section title="Maktabda belgisi">
        <div className={styles.row}>
          <Presence present />
          <Presence present={false} />
        </div>
      </Section>

      <Section title="Diagrammalar">
        <ChartsDemo />
      </Section>

      <Section title="Kartalar">
        <div className={styles.cards}>
          <Card>
            <h3>Oddiy</h3>
            <p>Bir mavzudagi ma’lumot uchun.</p>
          </Card>
          <Card selected>
            <h3>Tanlangan</h3>
            <p>Rangdan tashqari matn bilan ham bildiriladi.</p>
          </Card>
          <Card loading />
        </div>
      </Section>

      <Section title="Dialog va bildirishnoma">
        <div className={styles.row}>
          <DemoDialog />
          <Button onClick={() => toast({ type: 'success', message: 'O‘zgarishlar saqlandi.' })}>
            Muvaffaqiyat
          </Button>
          <Button onClick={() => toast({ type: 'info', message: 'Yangi jadval e’lon qilindi.' })}>
            Ma’lumot
          </Button>
          <Button
            onClick={() => toast({ type: 'warning', message: 'Ariza muddati ertaga tugaydi.' })}
          >
            Diqqat
          </Button>
          <Button onClick={() => toast({ type: 'error', message: 'Fayl yuklanmadi.' })}>
            Xato
          </Button>
        </div>
      </Section>

      <Section title="Server holati">
        <Card>
          <ServerStatus />
        </Card>
      </Section>
    </>
  )
}
