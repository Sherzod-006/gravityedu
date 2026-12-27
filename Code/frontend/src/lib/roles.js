// Turniketdan kartasiz o‘tadigan yoki alohida a’zolik bo‘lmagan rollar.
const WITHOUT_CARD = ['SCHOOL_ADMIN', 'DIRECTOR', 'PARENT', 'HOMEROOM_TEACHER']

/** Turniketdan karta bilan o‘tadimi. Maktab qo‘shgan rolda karta bor, ro‘yxat serverdagi bilan bir xil. */
export const holdsCard = (roles) => roles.some((role) => !WITHOUT_CARD.includes(role))

/** Boshqarish huquqi o‘zi bilan ko‘rish huquqini ham beradi. */
const IMPLIES = {
  STAFF_ASSIGN: 'STAFF_VIEW',
  STUDENTS_ADD: 'STUDENTS_VIEW',
  CLASSES_MANAGE: 'CLASSES_VIEW',
  GUARDIANS_MANAGE: 'GUARDIANS_VIEW',
}

/** Rolga beriladigan huquqlar, interfeysdagi tartibda. */
export const PERMISSIONS = [
  'STAFF_VIEW',
  'STAFF_ASSIGN',
  'STUDENTS_VIEW',
  'STUDENTS_ADD',
  'CLASSES_VIEW',
  'CLASSES_MANAGE',
  'GUARDIANS_VIEW',
  'GUARDIANS_MANAGE',
  'STATISTICS_VIEW',
  'ACTIVITY_VIEW',
  'GATE_OPEN',
  'ROLES_MANAGE',
]

/** Ayrim sinflar bilan cheklanadigan huquqlar, qolgani faqat butun maktab bo‘yicha beriladi. */
export const SCOPED_PERMISSIONS = [
  'STUDENTS_VIEW',
  'CLASSES_VIEW',
  'CLASSES_MANAGE',
  'GUARDIANS_VIEW',
  'GUARDIANS_MANAGE',
  'ACTIVITY_VIEW',
]

export const isImplied = (permission, chosen) => chosen.some((item) => IMPLIES[item] === permission)
