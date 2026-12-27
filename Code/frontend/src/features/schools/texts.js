import { useLanguage } from '../../lib/i18n.js'

export const schoolsDictionary = {
  uz: {
    mine: 'Kabinetlarim',
    none: 'Sizda hali maktab kabineti yo‘q',
    noneHint: 'Maktab rolingizni tasdiqlagach, kabinet shu yerda chiqadi.',
    denied: 'Bu kabinetga ruxsatingiz yo‘q',
    deniedHint: 'Kabinet faqat maktab a’zolariga ochiladi. Rol kerak bo‘lsa, maktabingizga murojaat qiling.',
    toMine: 'Kabinetlarimga o‘tish',
    roles: {
      SCHOOL_ADMIN: 'Maktab administratori',
      DIRECTOR: 'Direktor',
      ACADEMIC_MANAGER: 'O‘quv ishlari mudiri',
      TEACHER: 'O‘qituvchi',
      ACCOUNTANT: 'Hisobchi',
      ADMISSION_OFFICER: 'Qabul mas’uli',
      STUDENT: 'O‘quvchi',
      PARENT: 'Ota-ona',
    },
  },
  ru: {
    mine: 'Мои кабинеты',
    none: 'У вас пока нет кабинета школы',
    noneHint: 'Он появится здесь, когда школа подтвердит вашу роль.',
    denied: 'У вас нет доступа к этому кабинету',
    deniedHint: 'Кабинет открыт только участникам школы. Если вам нужна роль, обратитесь в школу.',
    toMine: 'Перейти к моим кабинетам',
    roles: {
      SCHOOL_ADMIN: 'Администратор школы',
      DIRECTOR: 'Директор',
      ACADEMIC_MANAGER: 'Завуч',
      TEACHER: 'Учитель',
      ACCOUNTANT: 'Бухгалтер',
      ADMISSION_OFFICER: 'Ответственный за приём',
      STUDENT: 'Ученик',
      PARENT: 'Родитель',
    },
  },
  en: {
    mine: 'My workspaces',
    none: 'You don’t have a school workspace yet',
    noneHint: 'It will appear here once a school confirms your role.',
    denied: 'You don’t have access to this workspace',
    deniedHint: 'Only members of the school can open it. If you need a role, contact your school.',
    toMine: 'Go to my workspaces',
    roles: {
      SCHOOL_ADMIN: 'School administrator',
      DIRECTOR: 'Director',
      ACADEMIC_MANAGER: 'Academic manager',
      TEACHER: 'Teacher',
      ACCOUNTANT: 'Accountant',
      ADMISSION_OFFICER: 'Admissions officer',
      STUDENT: 'Student',
      PARENT: 'Parent',
    },
  },
}

export const useSchoolsTexts = () => schoolsDictionary[useLanguage()]

export const roleNames = (t, roles) => roles.map((role) => t.roles[role] ?? role).join(', ')
