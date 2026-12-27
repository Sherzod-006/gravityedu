import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { Avatar } from '../../../components/Avatar.jsx'
import { Button } from '../../../components/Button.jsx'
import { Dialog } from '../../../components/Dialog.jsx'
import { IconButton } from '../../../components/IconButton.jsx'
import { useToast } from '../../../components/toast-context.js'
import { photoSrc, useSession } from '../api.js'
import { useAuthTexts } from '../texts.js'
import { useLeave } from '../use-leave.js'
import styles from './AccountControl.module.css'
import { AuthForm } from './AuthForm.jsx'

/** Navbardagi hisob: kirilmagan bo‘lsa kirish tugmasi va oynasi, kirilgan bo‘lsa ism va chiqish. `presence` — rasm yonidagi chiroq. */
export function AccountControl({ presence }) {
  const t = useAuthTexts()
  const toast = useToast()
  const { data, isPending } = useSession()
  const { leave, isPending: leaving } = useLeave()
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
            <Avatar name={user.fullName} src={photoSrc(user)} />
            <span className={styles.text}>
              <span className={styles.name}>{user.fullName}</span>
              <span className={styles.presence}>{presence}</span>
            </span>
          </Link>
          <IconButton
            icon="logout"
            label={t.logout}
            variant="outlined"
            className={styles.logout}
            loading={leaving}
            onClick={() =>
              leave(() => {
                restoreFocus.current = true
              })
            }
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
