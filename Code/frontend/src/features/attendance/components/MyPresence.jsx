import { Presence } from '../../../components/Presence.jsx'
import { useWhereabouts } from '../api.js'

/** Kirgan shaxsning chirog‘i: ochiq sahifalar navbarida va profilda, kabinetda emas. Karta berilmagan odamda hech narsa chiqmaydi. */
export function MyPresence() {
  const presence = useWhereabouts().data?.presence
  return presence ? <Presence present={presence.present} /> : null
}
