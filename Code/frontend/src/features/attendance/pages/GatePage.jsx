import { useRef, useState } from 'react'
import { useParams } from 'react-router'
import { Avatar } from '../../../components/Avatar.jsx'
import { Button } from '../../../components/Button.jsx'
import { Card } from '../../../components/Card.jsx'
import { TextField } from '../../../components/Field.jsx'
import { Icon } from '../../../components/Icon.jsx'
import { PageHeader } from '../../../components/PageHeader.jsx'
import { StateView } from '../../../components/StateView.jsx'
import { cx } from '../../../lib/cx.js'
import { formatTime } from '../../../lib/format.js'
import { fileUrl } from '../../../lib/http.js'
import { usePass } from '../api.js'
import { Scanner } from '../components/Scanner.jsx'
import { useAttendanceTexts } from '../texts.js'
import styles from './GatePage.module.css'

const RECENT = 6
const canScan = () => 'BarcodeDetector' in window

function Result({ passage: { person, direction, occurredAt } }) {
  const t = useAttendanceTexts()
  const entered = direction === 'IN'
  return (
    <div className={cx(styles.result, entered && styles.entered)}>
      <Avatar size="large" name={person.fullName} src={fileUrl(person.photoUrl)} />
      <p className={styles.name}>{person.fullName}</p>
      <p className={styles.direction}>
        <Icon name={entered ? 'success' : 'logout'} />
        {entered ? t.in : t.out} {formatTime(occurredAt)}
      </p>
    </div>
  )
}

/**
 * Eshikdagi ekran. Kod kameradan, qo‘lda yoki karta o‘qigichdan keladi:
 * oddiy USB o‘qigich klaviatura kabi raqam yozib, Enter bosadi.
 */
export function GatePage() {
  const t = useAttendanceTexts()
  const { mutateAsync } = usePass(useParams().schoolId)
  const inputRef = useRef(null)
  const [outcome, setOutcome] = useState(null)
  const [recent, setRecent] = useState([])
  const [camera, setCamera] = useState(false)
  const [cameraFailed, setCameraFailed] = useState(false)

  const pass = async (text) => {
    const code = text.replace(/\s/g, '')
    if (!/^\d{8}$/.test(code)) {
      setOutcome({ error: t.invalid })
      return
    }
    try {
      const passage = await mutateAsync(code)
      setOutcome({ passage })
      const key = `${passage.person.id}-${passage.occurredAt}`
      setRecent((items) =>
        items.some((item) => item.key === key) ? items : [{ key, ...passage }, ...items].slice(0, RECENT),
      )
    } catch ({ message }) {
      setOutcome({ error: message })
    }
  }
  const onSubmit = (event) => {
    event.preventDefault()
    const input = inputRef.current
    const { value } = input
    // Keyingi karta kutib qolmasin: maydon javobdan oldin bo‘shaydi.
    input.value = ''
    input.focus()
    pass(value)
  }

  return (
    <>
      <PageHeader title={t.gate} description={t.gateHint} />
      <div className={styles.gate}>
        <div role="status" className={styles.screen}>
          {!outcome && <StateView type="info" title={t.waiting} />}
          {outcome?.error && <StateView type="error" title={outcome.error} />}
          {outcome?.passage && <Result passage={outcome.passage} />}
        </div>
        <Card>
          <form className={styles.form} noValidate onSubmit={onSubmit}>
            <TextField
              ref={inputRef}
              label={t.code}
              hint={t.codeHint}
              inputMode="numeric"
              autoComplete="off"
              // oxlint-disable-next-line jsx-a11y/no-autofocus -- karta o‘qigich shu maydonga yozadi
              autoFocus
            />
            <Button type="submit" variant="primary">
              {t.pass}
            </Button>
          </form>
          {canScan() ? (
            <Button
              onClick={() => {
                setCameraFailed(false)
                setCamera(!camera)
              }}
            >
              <Icon name="camera" />
              {camera ? t.stopCamera : t.startCamera}
            </Button>
          ) : (
            <p className={styles.hint}>{t.noScanner}</p>
          )}
          {cameraFailed && (
            <p role="alert" className={styles.hint}>
              {t.noCamera}
            </p>
          )}
          {camera && (
            <Scanner
              onCode={pass}
              onError={() => {
                setCamera(false)
                setCameraFailed(true)
              }}
            />
          )}
        </Card>
      </div>
      {recent.length > 0 && (
        <section className={styles.recent}>
          <h2>{t.recent}</h2>
          <ul>
            {recent.map(({ key, person, direction, occurredAt }) => (
              <li key={key}>
                <span>{person.fullName}</span>
                <span className={styles.hint}>
                  {direction === 'IN' ? t.in : t.out} {formatTime(occurredAt)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}
