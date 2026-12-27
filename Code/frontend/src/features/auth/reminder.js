const STORAGE_KEY = 'gravityedu-profile-reminder'

// Yopilgan eslatma shu oynada qayta chiqmaydi, keyingi kirishda yana eslatadi.
export function isReminderDismissed() {
  try {
    return sessionStorage.getItem(STORAGE_KEY) === 'dismissed'
  } catch {
    return false
  }
}

export function dismissReminder() {
  try {
    sessionStorage.setItem(STORAGE_KEY, 'dismissed')
  } catch {
    // Sahifa yangilanguncha yopiq turadi.
  }
}

export function restoreReminder() {
  try {
    sessionStorage.removeItem(STORAGE_KEY)
  } catch {
    // Xotira yo‘q bo‘lsa saqlangan holat ham yo‘q.
  }
}
