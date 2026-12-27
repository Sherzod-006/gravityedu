import { useToast } from '../../components/toast-context.js'
import { useLogout } from './api.js'
import { useAuthTexts } from './texts.js'

/** Hisobdan chiqish va natijasini bildirish. */
export function useLeave() {
  const t = useAuthTexts()
  const toast = useToast()
  const { mutate, isPending } = useLogout()
  const leave = (onLeft) =>
    mutate(undefined, {
      onSuccess: () => {
        onLeft?.()
        toast({ type: 'info', message: t.loggedOut })
      },
      onError: (error) => toast({ type: 'error', message: error.message }),
    })
  return { leave, isPending }
}
