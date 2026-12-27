import { useRef, useState } from 'react'
import { Avatar } from '../../../components/Avatar.jsx'
import { IconButton } from '../../../components/IconButton.jsx'
import { useToast } from '../../../components/toast-context.js'
import { toSquareJpeg } from '../../../lib/image.js'
import { photoSrc, useRemovePhoto, useSavePhoto } from '../api.js'
import { useAuthTexts } from '../texts.js'
import styles from './PhotoControl.module.css'

/** Rasm atrofidagi halqa: profil to‘lgani sari yopiladi. Foiz yonidagi matnda ham bor. */
function Ring({ percent }) {
  return (
    <svg viewBox="0 0 100 100" className={styles.ring} aria-hidden="true" focusable="false">
      <circle cx="50" cy="50" r="45" className={styles.track} />
      <circle
        cx="50"
        cy="50"
        r="45"
        pathLength="100"
        strokeDasharray={`${percent} 100`}
        className={percent === 100 ? styles.full : styles.arc}
      />
    </svg>
  )
}

/**
 * Profil rasmi: qurilmadan tanlanadi, brauzerda kichraytiriladi va darhol saqlanadi.
 * `save` va `remove` — saqlash amallari (`useMutation`): o‘ziniki yoki farzandniki.
 */
export function PhotoEditor({ user, percent, save, remove, chooseRef }) {
  const t = useAuthTexts()
  const toast = useToast()
  const [reading, setReading] = useState(false)
  const inputRef = useRef(null)
  const saving = reading || save.isPending

  const onChoose = async (event) => {
    const input = event.target
    const [file] = input.files
    if (!file) return
    setReading(true)
    try {
      const photo = await toSquareJpeg(file).catch(() => {
        throw new Error(t.photoUnreadable)
      })
      await save.mutateAsync(photo)
      toast({ type: 'success', message: t.photoSaved })
    } catch ({ message }) {
      toast({ type: 'error', message })
    } finally {
      // Shu faylning o‘zi qayta tanlansa ham `change` ishlasin.
      input.value = ''
      setReading(false)
    }
  }

  const onRemove = async () => {
    try {
      await remove.mutateAsync()
    } catch ({ message }) {
      toast({ type: 'error', message })
      return
    }
    // Bosilgan tugma ketadi, fokus yonidagisiga o‘tadi.
    chooseRef.current?.focus()
    toast({ type: 'success', message: t.photoRemoved })
  }

  return (
    <div className={styles.photo}>
      {percent !== undefined && <Ring percent={percent} />}
      <Avatar size="large" name={user.fullName} src={photoSrc(user)} />
      <input ref={inputRef} type="file" accept="image/*" hidden onChange={onChoose} />
      <IconButton
        ref={chooseRef}
        icon="camera"
        variant="outlined"
        className={styles.choose}
        label={user.photoUrl ? t.changePhoto : t.addPhoto}
        loading={saving}
        onClick={() => inputRef.current.click()}
      />
      {user.photoUrl && (
        <IconButton
          icon="remove"
          variant="outlined"
          className={styles.remove}
          label={t.removePhoto}
          loading={remove.isPending}
          disabled={saving}
          onClick={onRemove}
        />
      )}
    </div>
  )
}

export function PhotoControl(props) {
  return <PhotoEditor {...props} save={useSavePhoto()} remove={useRemovePhoto()} />
}
