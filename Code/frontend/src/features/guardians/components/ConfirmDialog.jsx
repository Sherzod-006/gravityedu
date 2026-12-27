import { Button } from '../../../components/Button.jsx'
import { Dialog } from '../../../components/Dialog.jsx'
import { useGuardiansTexts } from '../texts.js'

/** Qaytarib bo‘lmaydigan amaldan oldin so‘raydi. `text` bo‘lmasa yopiq. */
export function ConfirmDialog({ title, text, action, loading, onConfirm, onClose }) {
  const { cancel } = useGuardiansTexts().children
  return (
    <Dialog
      open={Boolean(text)}
      title={title}
      onClose={onClose}
      actions={
        <>
          <Button data-autofocus onClick={onClose}>
            {cancel}
          </Button>
          <Button variant="danger" loading={loading} onClick={onConfirm}>
            {action}
          </Button>
        </>
      }
    >
      <p>{text}</p>
    </Dialog>
  )
}
