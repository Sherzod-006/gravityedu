import { qrMatrix } from '../../../lib/qr.js'

const QUIET = 4

export function QrCode({ value, label, className }) {
  const matrix = qrMatrix(value)
  const size = matrix.length + QUIET * 2
  const path = matrix
    .flatMap((row, y) => row.map((dark, x) => dark && `M${x + QUIET} ${y + QUIET}h1v1h-1z`))
    .filter(Boolean)
    .join('')
  return (
    <svg className={className} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={label} shapeRendering="crispEdges">
      <rect width={size} height={size} style={{ fill: 'var(--scan-light)' }} />
      <path d={path} style={{ fill: 'var(--scan-dark)' }} />
    </svg>
  )
}
