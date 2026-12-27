import { useLanguage } from '../../lib/i18n.js'

export const preferencesDictionary = {
  uz: {
    title: 'Ko‘rinish',
    theme: 'Mavzu',
    themes: { system: 'Qurilmadagidek', light: 'Yorug‘', dark: 'Qorong‘i' },
    language: 'Interfeys tili',
  },
  ru: {
    title: 'Внешний вид',
    theme: 'Тема',
    themes: { system: 'Как на устройстве', light: 'Светлая', dark: 'Тёмная' },
    language: 'Язык интерфейса',
  },
  en: {
    title: 'Appearance',
    theme: 'Theme',
    themes: { system: 'Match device', light: 'Light', dark: 'Dark' },
    language: 'Interface language',
  },
}

export const usePreferencesTexts = () => preferencesDictionary[useLanguage()]
