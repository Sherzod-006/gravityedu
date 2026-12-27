/** Ko‘rinishni rolga moslash uchun. Himoya serverda, ro‘yxatlar undagi bilan bir xil. */
export const MANAGER_ROLES = ['SCHOOL_ADMIN', 'DIRECTOR']

/** Maktab xodimlari: o‘quvchi va ota-onadan tashqari hamma. */
export const STAFF_ROLES = ['SCHOOL_ADMIN', 'DIRECTOR', 'ACADEMIC_MANAGER', 'TEACHER', 'ACCOUNTANT', 'ADMISSION_OFFICER']

/** Turniketdan karta bilan o‘tadiganlar. */
export const CARD_ROLES = ['ACADEMIC_MANAGER', 'TEACHER', 'ACCOUNTANT', 'ADMISSION_OFFICER', 'STUDENT']

export const hasRole = (roles, allowed) => roles.some((role) => allowed.includes(role))
