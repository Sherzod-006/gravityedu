import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { Button } from '../../../components/Button.jsx'
import { Dialog } from '../../../components/Dialog.jsx'
import { Icon } from '../../../components/Icon.jsx'
import { IconButton } from '../../../components/IconButton.jsx'
import { useToast } from '../../../components/toast-context.js'
import { useLogout, useSession } from '../api.js'
import { useAuthTexts } from '../texts.js'
import styles from './AccountControl.module.css'
import { AuthForm } from './AuthForm.jsx'

/** Navbardagi hisob: kirilmagan bo‘lsa kirish tugmasi va oynasi, kirilgan bo‘lsa ism va chiqish. */
export function AccountControl() {
  const t = useAuthTexts()
  const toast = useToast()
  const { data, isPending } = useSession()
  const logout = useLogout()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const restoreFocus = useRef(false)
  const user = data?.user

  useEffect(() => {
    // Bosilgan tugma almashib ketadi: fokus sahifa boshiga tushib qolmasin.
    if (!restoreFocus.current) return
    restoreFocus.current = false
    ref.current.focus()
  }, [user])

  const onEntered = ({ fullName }) => {
    restoreFocus.current = true
    setOpen(false)
    toast({ type: 'success', message: t.welcome(fullName) })
  }

  const leave = () =>
    logout.mutate(undefined, {
      onSuccess: () => {
        restoreFocus.current = true
        toast({ type: 'info', message: t.loggedOut })
      },
      onError: (error) => toast({ type: 'error', message: error.message }),
    })

  return (
    <div
      ref={ref}
      role="group"
      aria-label={t.account}
      tabIndex={-1}
      className={styles.account}
    >
      {user ? (
        <>
          <Link to="/me" className={styles.profile} title={user.fullName}>
            <Icon name="user" />
            <span className={styles.name}>{user.fullName}</span>
          </Link>
          <IconButton
            icon="logout"
            label={t.logout}
            variant="outlined"
            loading={logout.isPending}
            onClick={leave}
          />
        </>
      ) : (
        !isPending && (
          <Button variant="primary" aria-haspopup="dialog" onClick={() => setOpen(true)}>
            {t.open}
          </Button>
        )
      )}
      {/* Yopilganda forma, jumladan parol, tozalanadi. */}
      <Dialog open={open} title={t.title} onClose={() => setOpen(false)}>
        {open && <AuthForm onEntered={onEntered} />}
      </Dialog>
    </div>
  )
}
