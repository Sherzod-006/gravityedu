import { useSession } from '../../features/auth/api.js'
import { IncomingRequestNotice } from '../../features/guardians/components/Notices.jsx'
import { useMySchools } from '../../features/schools/api.js'

function ForStudent() {
  return useMySchools().some(({ roles }) => roles.includes('STUDENT')) ? <IncomingRequestNotice /> : null
}

/** Ota-onalik so‘rovi faqat o‘quvchiga keladi, boshqalar uchun so‘rov yuborilmaydi. */
export function StudentNotice() {
  return useSession().data?.user ? <ForStudent /> : null
}
