/** Hududlar menyusi (Plan/03 va Plan/04 bo‘limlar xaritasi). Rolga moslash 3-bosqichda. */

/** Ochiq sahifalar yo‘llari. Navbarda ko‘rsatilmaydi (Plan/QARORLAR.md). */
export const publicNav = [
  { to: '/schools', label: { uz: 'Maktablar', ru: 'Школы', en: 'Schools' } },
  { to: '/calendar', label: { uz: 'Taqvim', ru: 'Календарь', en: 'Calendar' } },
  { to: '/rankings', label: { uz: 'Reyting', ru: 'Рейтинг', en: 'Rankings' } },
  { to: '/join', label: { uz: 'Maktabni ulash', ru: 'Подключить школу', en: 'Connect a school' } },
]

export const personalNav = [
  {
    items: [
      { path: '', label: { uz: 'Profil', ru: 'Профиль', en: 'Profile' } },
      { path: 'role-requests', label: { uz: 'Rol so‘rovlari', ru: 'Запросы ролей', en: 'Role requests' } },
      { path: 'applications', label: { uz: 'Arizalar', ru: 'Заявления', en: 'Applications' } },
    ],
  },
]

export const platformNav = [
  { items: [{ path: '', label: { uz: 'Boshqaruv paneli', ru: 'Панель управления', en: 'Dashboard' } }] },
  {
    label: { uz: 'Maktablar va odamlar', ru: 'Школы и люди', en: 'Schools and people' },
    items: [
      { path: 'schools', label: { uz: 'Maktablar', ru: 'Школы', en: 'Schools' } },
      { path: 'onboarding', label: { uz: 'Ulanish arizalari', ru: 'Заявки на подключение', en: 'Onboarding requests' } },
      { path: 'role-requests', label: { uz: 'Rol so‘rovlari', ru: 'Запросы ролей', en: 'Role requests' } },
    ],
  },
  {
    label: { uz: 'Akademik', ru: 'Учёба', en: 'Academics' },
    items: [
      { path: 'standards', label: { uz: 'Akademik standartlar', ru: 'Учебные стандарты', en: 'Academic standards' } },
      { path: 'exam-calendar', label: { uz: 'Imtihon taqvimi', ru: 'Календарь экзаменов', en: 'Exam calendar' } },
      { path: 'assessments', label: { uz: 'Baholash', ru: 'Оценивание', en: 'Assessment' } },
      { path: 'credits-rankings', label: { uz: 'Credit va reyting', ru: 'Кредиты и рейтинг', en: 'Credits and rankings' } },
      { path: 'admissions', label: { uz: 'Qabul nazorati', ru: 'Контроль приёма', en: 'Admissions oversight' } },
      { path: 'appeals', label: { uz: 'Apellyatsiyalar', ru: 'Апелляции', en: 'Appeals' } },
    ],
  },
  {
    label: { uz: 'Xizmatlar', ru: 'Сервисы', en: 'Services' },
    items: [
      { path: 'posts', label: { uz: 'Postlar va hamkorlar', ru: 'Публикации и партнёры', en: 'Posts and partners' } },
      { path: 'support', label: { uz: 'Yordam', ru: 'Помощь', en: 'Support' } },
      { path: 'billing', label: { uz: 'Obuna va hisoblar', ru: 'Подписка и счета', en: 'Subscriptions and billing' } },
      { path: 'reports', label: { uz: 'Hisobotlar', ru: 'Отчёты', en: 'Reports' } },
    ],
  },
]

export const schoolNav = [
  { items: [{ path: '', label: { uz: 'Boshqaruv paneli', ru: 'Панель управления', en: 'Dashboard' } }] },
  {
    label: { uz: 'Odamlar', ru: 'Люди', en: 'People' },
    items: [
      { path: 'staff', label: { uz: 'Xodimlar', ru: 'Сотрудники', en: 'Staff' } },
      { path: 'students', label: { uz: 'O‘quvchilar', ru: 'Ученики', en: 'Students' } },
      { path: 'parents', label: { uz: 'Ota-onalar', ru: 'Родители', en: 'Parents' } },
      { path: 'class-groups', label: { uz: 'Sinflar va guruhlar', ru: 'Классы и группы', en: 'Classes and groups' } },
    ],
  },
  {
    label: { uz: 'O‘quv jarayoni', ru: 'Учебный процесс', en: 'Teaching and learning' },
    items: [
      { path: 'academic-plan', label: { uz: 'Akademik reja', ru: 'Учебный план', en: 'Academic plan' } },
      { path: 'timetable', label: { uz: 'Dars jadvali', ru: 'Расписание', en: 'Timetable' } },
      { path: 'attendance', label: { uz: 'Davomat', ru: 'Посещаемость', en: 'Attendance' } },
      { path: 'assignments', label: { uz: 'Topshiriqlar', ru: 'Задания', en: 'Assignments' } },
      { path: 'results', label: { uz: 'Imtihon va natijalar', ru: 'Экзамены и результаты', en: 'Exams and results' } },
      { path: 'progress', label: { uz: 'Credit va rivojlanish', ru: 'Кредиты и прогресс', en: 'Credits and progress' } },
    ],
  },
  {
    label: { uz: 'Maktab', ru: 'Школа', en: 'School' },
    items: [
      { path: 'admissions', label: { uz: 'Qabul', ru: 'Приём', en: 'Admissions' } },
      { path: 'finance', label: { uz: 'Moliya va shartnomalar', ru: 'Финансы и договоры', en: 'Finance and contracts' } },
      { path: 'posts', label: { uz: 'Yangiliklar va tadbirlar', ru: 'Новости и события', en: 'News and events' } },
      { path: 'chat', label: { uz: 'Yozishmalar', ru: 'Сообщения', en: 'Messages' } },
      { path: 'reports', label: { uz: 'Hisobotlar', ru: 'Отчёты', en: 'Reports' } },
      { path: 'profile', label: { uz: 'Ochiq profil', ru: 'Публичный профиль', en: 'Public profile' } },
      { path: 'settings', label: { uz: 'Sozlamalar', ru: 'Настройки', en: 'Settings' } },
    ],
  },
]
