const SIZE = 256
// Server 90 000 belgigacha qabul qiladi.
const MAX_LENGTH = 90_000

/**
 * Rasmni o‘rtasidan kvadrat qilib kesadi va 256×256 JPEG (base64) qaytaradi.
 * Qayta chizilgani uchun fayldagi joylashuv kabi yashirin ma’lumot serverga bormaydi.
 * Brauzer ocholmaydigan faylda xato tashlaydi.
 */
export async function toSquareJpeg(file) {
  const image = await createImageBitmap(file)
  const canvas = document.createElement('canvas')
  canvas.width = SIZE
  canvas.height = SIZE
  const context = canvas.getContext('2d')
  // JPEG shaffoflikni bilmaydi: foni oq bo‘lsin.
  context.fillStyle = 'white'
  context.fillRect(0, 0, SIZE, SIZE)
  context.imageSmoothingQuality = 'high'
  const side = Math.min(image.width, image.height)
  context.drawImage(
    image,
    (image.width - side) / 2,
    (image.height - side) / 2,
    side,
    side,
    0,
    0,
    SIZE,
    SIZE,
  )
  image.close()
  const encode = (quality) => canvas.toDataURL('image/jpeg', quality).split(',')[1]
  const photo = encode(0.85)
  return photo.length <= MAX_LENGTH ? photo : encode(0.5)
}
