// Faqat 8 raqamli kod uchun QR: 1-versiya (21×21), M daraja, raqamli rejim, 0-niqob.
const SIZE = 21
const DATA_CODEWORDS = 16
const EC_CODEWORDS = 10
const FORMAT = '101010000010010' // M daraja va 0-niqob

const EXP = []
const LOG = []
for (let i = 0, x = 1; i < 255; i += 1) {
  EXP[i] = x
  LOG[x] = i
  x = x & 0x80 ? (x << 1) ^ 0x11d : x << 1
}
const multiply = (a, b) => (a && b ? EXP[(LOG[a] + LOG[b]) % 255] : 0)

function errorCodewords(data) {
  let generator = [1]
  for (let i = 0; i < EC_CODEWORDS; i += 1) {
    const next = [...generator, 0]
    generator.forEach((value, j) => {
      next[j + 1] ^= multiply(value, EXP[i])
    })
    generator = next
  }
  const rest = [...data, ...Array(EC_CODEWORDS).fill(0)]
  data.forEach((_, i) => {
    const factor = rest[i]
    generator.forEach((value, j) => {
      rest[i + j] ^= multiply(value, factor)
    })
  })
  return rest.slice(data.length)
}

function codewords(digits) {
  const bits = (value, length) => value.toString(2).padStart(length, '0')
  const body = digits.match(/\d{1,3}/g).map((part) => bits(Number(part), part.length * 3 + 1))
  const stream = `0001${bits(digits.length, 10)}${body.join('')}0000`
  const data = stream.padEnd(Math.ceil(stream.length / 8) * 8, '0').match(/.{8}/g).map((byte) => parseInt(byte, 2))
  for (let i = 0; data.length < DATA_CODEWORDS; i += 1) data.push(i % 2 ? 0x11 : 0xec)
  return [...data, ...errorCodewords(data)]
}

/** 8 raqamdan QR modullari: `[qator][ustun]`, `true` — qora. */
export function qrMatrix(digits) {
  if (!/^\d{8}$/.test(digits)) throw new Error('QR faqat 8 ta raqam uchun.')
  const cells = Array.from({ length: SIZE }, () => Array(SIZE).fill(null))
  const set = (row, column, dark) => {
    if (cells[row]?.[column] !== undefined) cells[row][column] = dark
  }
  for (const [top, left] of [[0, 0], [0, SIZE - 7], [SIZE - 7, 0]]) {
    for (let r = -1; r <= 7; r += 1) {
      for (let c = -1; c <= 7; c += 1) {
        const ring = Math.max(Math.abs(r - 3), Math.abs(c - 3))
        set(top + r, left + c, ring !== 2 && ring !== 4)
      }
    }
  }
  for (let i = 8; i < SIZE - 8; i += 1) {
    set(6, i, i % 2 === 0)
    set(i, 6, i % 2 === 0)
  }
  set(SIZE - 8, 8, true)
  const near = [[8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8], [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8]]
  ;[...FORMAT].forEach((bit, i) => {
    set(...near[i], bit === '1')
    if (i < 7) set(SIZE - 1 - i, 8, bit === '1')
    else set(8, SIZE - 15 + i, bit === '1')
  })

  const bits = codewords(digits).map((byte) => byte.toString(2).padStart(8, '0')).join('')
  let index = 0
  let upward = true
  for (let right = SIZE - 1; right > 0; right -= 2) {
    if (right === 6) right -= 1
    for (let step = 0; step < SIZE; step += 1) {
      const row = upward ? SIZE - 1 - step : step
      for (const column of [right, right - 1]) {
        if (cells[row][column] === null) {
          cells[row][column] = (bits[index] === '1') !== ((row + column) % 2 === 0)
          index += 1
        }
      }
    }
    upward = !upward
  }
  return cells
}
