import { useEffect, useEffectEvent, useRef } from 'react'
import { useAttendanceTexts } from '../texts.js'
import styles from './Scanner.module.css'

const SCAN_MS = 200
// Telefon kamera oldida tursa bir marta sanaladi. Shuncha vaqt ko‘rinmay, qaytsa yangi o‘tish.
const GONE_MS = 3000

/** Kameradan QR o‘qiydi. `onCode(matn)` har yangi ko‘rsatilgan kod uchun bir marta chaqiriladi. */
export function Scanner({ onCode, onError }) {
  const t = useAttendanceTexts()
  const videoRef = useRef(null)
  const emitCode = useEffectEvent(onCode)
  const emitError = useEffectEvent(onError)

  useEffect(() => {
    const video = videoRef.current
    let stream
    let timer
    let stopped = false
    const seen = new Map()

    const scan = async (detector) => {
      const codes = await detector.detect(video).catch(() => [])
      if (stopped) return
      const now = Date.now()
      for (const { rawValue } of codes) {
        const last = seen.get(rawValue)
        seen.set(rawValue, now)
        if (last === undefined || now - last > GONE_MS) emitCode(rawValue)
      }
      timer = setTimeout(scan, SCAN_MS, detector)
    }
    const start = async () => {
      try {
        const opened = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } })
        if (stopped) {
          for (const track of opened.getTracks()) track.stop()
          return
        }
        stream = opened
        video.srcObject = stream
        await video.play()
        scan(new window.BarcodeDetector({ formats: ['qr_code'] }))
      } catch {
        if (!stopped) emitError()
      }
    }
    start()
    return () => {
      stopped = true
      clearTimeout(timer)
      for (const track of stream?.getTracks() ?? []) track.stop()
    }
  }, [])

  return <video ref={videoRef} className={styles.video} aria-label={t.camera} muted playsInline />
}
