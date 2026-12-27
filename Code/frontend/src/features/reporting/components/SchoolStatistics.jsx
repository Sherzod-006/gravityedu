import { useParams } from 'react-router'
import { Avatar } from '../../../components/Avatar.jsx'
import { Button } from '../../../components/Button.jsx'
import { Card } from '../../../components/Card.jsx'
import { BarList } from '../../../components/charts/BarList.jsx'
import { ChartCard } from '../../../components/charts/ChartCard.jsx'
import { ColumnChart } from '../../../components/charts/ColumnChart.jsx'
import { DonutChart } from '../../../components/charts/DonutChart.jsx'
import { LineChart } from '../../../components/charts/LineChart.jsx'
import { Sparkline } from '../../../components/charts/Sparkline.jsx'
import { Icon } from '../../../components/Icon.jsx'
import { StateView } from '../../../components/StateView.jsx'
import { formatDate, formatDuration, formatMonth, formatNumber } from '../../../lib/format.js'
import { fileUrl } from '../../../lib/http.js'
import { useLanguage } from '../../../lib/i18n.js'
import { useTexts } from '../../../lib/texts.js'
import { useStatistics } from '../api.js'
import { useReportingTexts } from '../texts.js'
import styles from './SchoolStatistics.module.css'

// Rang guruhga biriktirilgan: hamma diagrammada bir xil.
const COLORS = {
  students: 'var(--chart-1)',
  teachers: 'var(--chart-2)',
  parents: 'var(--chart-3)',
  otherStaff: 'var(--chart-4)',
  staff: 'var(--muted)',
  everyone: 'var(--chart-5)',
}
const TILES = [
  { key: 'students', icon: 'students' },
  { key: 'teachers', icon: 'teacher' },
  { key: 'staff', icon: 'staff' },
  { key: 'parents', icon: 'people' },
]

function Tiles({ totals, joined, trend, ratio }) {
  const t = useReportingTexts()
  const language = useLanguage()
  return (
    <ul className={styles.tiles}>
      {TILES.map(({ key, icon }) => (
        <li key={key}>
          <Card className={styles.tile}>
            <p className={styles.name}>
              <Icon name={icon} />
              {t[key]}
            </p>
            <div className={styles.figure}>
              <strong>{formatNumber(totals[key], language)}</strong>
              <Sparkline className={styles.spark} values={trend.map((month) => month[key])} color={COLORS[key]} />
            </div>
            <p className={styles.delta}>{t.joined(formatNumber(joined[key], language))}</p>
          </Card>
        </li>
      ))}
      {ratio !== null && (
        <li>
          <Card className={styles.tile}>
            <p className={styles.name}>
              <Icon name="appeal" />
              {t.ratio}
            </p>
            <div className={styles.figure}>
              <strong>{formatNumber(ratio, language)}</strong>
            </div>
          </Card>
        </li>
      )}
    </ul>
  )
}

/** Oylar bo‘yicha diagramma va uning jadvali uchun umumiy shakl. */
function useMonthly(rows, series) {
  const t = useReportingTexts()
  const language = useLanguage()
  return {
    points: rows.map(({ month }) => ({
      key: month,
      label: formatMonth(month, language),
      short: formatMonth(month, language, { short: true }),
    })),
    series: series.map((item) => ({ ...item, values: rows.map((row) => row[item.key]) })),
    table: {
      columns: [
        { key: 'month', header: t.month },
        ...series.map(({ key, label }) => ({ key, header: label, numeric: true })),
      ],
      rows: rows.map((row) => ({ ...row, id: row.month, month: formatMonth(row.month, language) })).toReversed(),
    },
  }
}

function Trend({ rows }) {
  const t = useReportingTexts()
  const language = useLanguage()
  const keys = ['students', 'teachers', 'parents']
  const { points, series, table } = useMonthly(
    rows,
    keys.map((key) => ({ key, label: t[key], color: COLORS[key] })),
  )
  const legend = series.map((item) => ({ ...item, value: formatNumber(item.values.at(-1), language) }))
  return (
    <ChartCard title={t.trend} legend={legend} table={table} className={styles.wide}>
      <LineChart label={t.trend} points={points} series={series} />
    </ChartCard>
  )
}

function RoleChanges({ rows }) {
  const t = useReportingTexts()
  const { points, series, table } = useMonthly(rows, [
    { key: 'opened', label: t.opened, color: COLORS.everyone },
    { key: 'ended', label: t.ended, color: 'var(--border-control)' },
  ])
  return (
    <ChartCard title={t.changes} legend={series} table={table} className={styles.half}>
      <ColumnChart label={t.changes} points={points} series={series} />
    </ChartCard>
  )
}

function Composition({ composition }) {
  const t = useReportingTexts()
  const parts = ['students', 'teachers', 'parents', 'otherStaff'].map((key) => ({
    key,
    label: t[key],
    value: composition[key],
    color: COLORS[key],
  }))
  return (
    <ChartCard title={t.composition} note={t.compositionNote} className={styles.narrow}>
      <DonutChart parts={parts} />
    </ChartCard>
  )
}

function Ages({ ages, unknown }) {
  const t = useReportingTexts()
  const language = useLanguage()
  const label = (band) => band.replace('-', '–')
  return (
    <ChartCard
      title={t.ages}
      note={unknown > 0 && t.unknownAges(formatNumber(unknown, language))}
      empty={ages.every(({ count }) => count === 0) && { title: t.noAges, description: t.noAgesHint }}
      table={{
        columns: [
          { key: 'band', header: t.age, render: ({ band }) => label(band) },
          { key: 'count', header: t.students, numeric: true },
        ],
        rows: ages.map((row) => ({ ...row, id: row.band })),
      }}
      className={styles.half}
    >
      <ColumnChart
        showValues
        label={t.ages}
        points={ages.map(({ band }) => ({ key: band, label: label(band), short: label(band) }))}
        series={[
          { key: 'count', label: t.students, color: COLORS.students, values: ages.map(({ count }) => count) },
        ]}
      />
    </ChartCard>
  )
}

function Regions({ regions, unknown }) {
  const t = useReportingTexts()
  const texts = useTexts()
  const language = useLanguage()
  return (
    <ChartCard
      title={t.regions}
      note={unknown > 0 && t.unknownRegions(formatNumber(unknown, language))}
      empty={regions.length === 0 && { title: t.noRegions, description: t.noRegionsHint }}
      className={styles.half}
    >
      <BarList
        color={COLORS.everyone}
        items={regions.map(({ region, count }) => ({
          key: region,
          label: texts.regions[region] ?? region,
          value: count,
        }))}
      />
    </ChartCard>
  )
}

function LongestServing({ people }) {
  const t = useReportingTexts()
  const language = useLanguage()
  return (
    <ChartCard title={t.longest} className={styles.half}>
      <ol className={styles.people}>
        {people.map(({ publicId, fullName, photoUrl, startsOn, days }, index) => (
          <li key={publicId}>
            <span className={styles.rank}>{index + 1}</span>
            <Avatar size="large" name={fullName} src={fileUrl(photoUrl)} />
            <div>
              <p>{fullName}</p>
              <p className={styles.since}>{t.since(formatDate(startsOn, language))}</p>
            </div>
            <strong>{formatDuration(days, language)}</strong>
          </li>
        ))}
      </ol>
    </ChartCard>
  )
}

/** Administrator va direktor panelidagi ko‘rsatkichlar. Hammasi bazadagi a’zoliklardan, namuna raqam yo‘q. */
export function SchoolStatistics() {
  const t = useReportingTexts()
  const { common } = useTexts()
  const { data, error, refetch } = useStatistics(useParams().schoolId)

  return (
    <section className={styles.statistics} aria-labelledby="statistics-title">
      <h2 id="statistics-title">{t.title}</h2>
      {!data && !error && <StateView type="loading" />}
      {!data && error && (
        <StateView
          type="error"
          title={error.message}
          action={<Button onClick={() => refetch()}>{common.retry}</Button>}
        />
      )}
      {data && (
        <>
          <Tiles
            totals={data.totals}
            joined={data.joinedThisMonth}
            trend={data.trend}
            ratio={data.studentsPerTeacher}
          />
          <div className={styles.charts}>
            <Trend rows={data.trend} />
            <Composition composition={data.composition} />
            <RoleChanges rows={data.roleChanges} />
            <Ages ages={data.studentAges} unknown={data.unknown.studentAges} />
            <Regions regions={data.regions} unknown={data.unknown.regions} />
            <LongestServing people={data.longestServing} />
          </div>
        </>
      )}
    </section>
  )
}
