import { Button } from '../../../components/Button.jsx'
import { Icon } from '../../../components/Icon.jsx'
import { useAuthTexts } from '../texts.js'
import { useLeave } from '../use-leave.js'

export function LogoutButton() {
  const t = useAuthTexts()
  const { leave, isPending } = useLeave()
  return (
    <Button loading={isPending} onClick={() => leave()}>
      <Icon name="logout" />
      {t.logoutAccount}
    </Button>
  )
}
