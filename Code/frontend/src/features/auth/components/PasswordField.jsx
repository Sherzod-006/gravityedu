import { useState } from 'react'
import { TextField } from '../../../components/Field.jsx'
import { IconButton } from '../../../components/IconButton.jsx'
import { useAuthTexts } from '../texts.js'

/** Ko‘z belgisi bilan ochib ko‘riladigan parol maydoni. */
export function PasswordField(props) {
  const t = useAuthTexts()
  const [visible, setVisible] = useState(false)
  return (
    <TextField
      {...props}
      type={visible ? 'text' : 'password'}
      autoCapitalize="none"
      spellCheck={false}
      suffix={
        <IconButton
          icon={visible ? 'hide' : 'show'}
          label={visible ? t.hidePassword : t.showPassword}
          onClick={() => setVisible(!visible)}
        />
      }
    />
  )
}
