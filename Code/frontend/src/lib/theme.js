import { createPreference } from './preference.js'

export const THEMES = ['system', 'light', 'dark']

// Kalit index.html da ham bor: u yerda mavzu sahifa chizilishidan oldin qo‘yiladi.
const theme = createPreference({
  key: 'gravityedu-theme',
  values: THEMES,
  fallback: 'system',
  apply: (value) => {
    if (value === 'system') delete document.documentElement.dataset.theme
    else document.documentElement.dataset.theme = value
  },
})

export const setTheme = theme.set
export const useTheme = theme.use
