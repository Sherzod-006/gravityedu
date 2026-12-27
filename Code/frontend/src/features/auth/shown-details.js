import { formatDate } from '../../lib/format.js'
import { useLanguage } from '../../lib/i18n.js'
import { useTexts } from '../../lib/texts.js'

export const DETAIL_ICONS = { birthDate: 'calendar', phone: 'phone', region: 'pin', district: 'school', address: 'home' }

/** +998901234567 → +998 90 123 45 67. Boshqa davlat raqami o‘zicha qoladi. */
const formatPhone = (phone) =>
  phone.replace(/^(\+998)(\d{2})(\d{3})(\d{2})(\d{2})$/, '$1 $2 $3 $4 $5')

/** Shaxsiy ma’lumotlar ekranda ko‘rinadigan shaklda. */
export function useShownDetails(person) {
  const { regions } = useTexts()
  const language = useLanguage()
  return {
    ...person,
    birthDate: person.birthDate && formatDate(person.birthDate, language),
    phone: person.phone && formatPhone(person.phone),
    region: person.region && (regions[person.region] ?? person.region),
  }
}
