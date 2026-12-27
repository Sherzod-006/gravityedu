import { useState } from 'react'
import { Button } from '../../../components/Button.jsx'
import { Dialog } from '../../../components/Dialog.jsx'
import { authTexts as t } from '../texts.js'
import { AuthForm } from './AuthForm.jsx'

/** Navbardagi kirish tugmasi va uning oynasi. Yopilganda forma, jumladan parol, tozalanadi. */
export function AuthButton({ className }) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button
        variant="primary"
        className={className}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        {t.open}
      </Button>
      <Dialog open={open} title={t.title} onClose={() => setOpen(false)}>
        {open && <AuthForm />}
      </Dialog>
    </>
  )
}
