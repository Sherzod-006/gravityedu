/** Hududlar menyusi (Plan/03 va Plan/04 bo‘limlar xaritasi). */

/** Ochiq sahifalar yo‘llari. Navbarda ko‘rsatilmaydi (Plan/QARORLAR.md). */
export const publicNav = [
  { to: '/schools', label: { uz: 'Maktablar', ru: 'Школы', en: 'Schools' } },
  { to: '/calendar', label: { uz: 'Taqvim', ru: 'Календарь', en: 'Calendar' } },
  { to: '/rankings', label: { uz: 'Reyting', ru: 'Рейтинг', en: 'Rankings' } },
  { to: '/join', label: { uz: 'Maktabni ulash', ru: 'Подключить школу', en: 'Connect a school' } },
]

/** Nomli guruh yon menyuda yopiladi, holati `id` bo‘yicha saqlanadi: `id` takrorlanmasin. */
export const platformNav = [
  { items: [{ path: '', icon: 'dashboard', label: { uz: 'Boshqaruv paneli', ru: 'Панель управления', en: 'Dashboard' } }] },
  {
    id: 'schools',
    label: { uz: 'Maktablar va odamlar', ru: 'Школы и люди', en: 'Schools and people' },
    items: [
      { path: 'schools', icon: 'school', label: { uz: 'Maktablar', ru: 'Школы', en: 'Schools' } },
      { path: 'onboarding', icon: 'checklist', label: { uz: 'Ulanish arizalari', ru: 'Заявки на подключение', en: 'Onboarding requests' } },
      { path: 'role-requests', icon: 'invite', label: { uz: 'Rol so‘rovlari', ru: 'Запросы ролей', en: 'Role requests' } },
    ],
  },
  {
    id: 'academics',
    label: { uz: 'Akademik', ru: 'Учёба', en: 'Academics' },
    items: [
      { path: 'standards', icon: 'book', label: { uz: 'Akademik standartlar', ru: 'Учебные стандарты', en: 'Academic standards' } },
      { path: 'exam-calendar', icon: 'calendar', label: { uz: 'Imtihon taqvimi', ru: 'Календарь экзаменов', en: 'Exam calendar' } },
      { path: 'assessments', icon: 'award', label: { uz: 'Baholash', ru: 'Оценивание', en: 'Assessment' } },
      { path: 'credits-rankings', icon: 'progress', label: { uz: 'Credit va reyting', ru: 'Кредиты и рейтинг', en: 'Credits and rankings' } },
      { path: 'admissions', icon: 'students', label: { uz: 'Qabul nazorati', ru: 'Контроль приёма', en: 'Admissions oversight' } },
      { path: 'appeals', icon: 'appeal', label: { uz: 'Apellyatsiyalar', ru: 'Апелляции', en: 'Appeals' } },
    ],
  },
  {
    id: 'services',
    label: { uz: 'Xizmatlar', ru: 'Сервисы', en: 'Services' },
    items: [
      { path: 'posts', icon: 'news', label: { uz: 'Postlar va hamkorlar', ru: 'Публикации и партнёры', en: 'Posts and partners' } },
      { path: 'support', icon: 'help', label: { uz: 'Yordam', ru: 'Помощь', en: 'Support' } },
      { path: 'billing', icon: 'finance', label: { uz: 'Obuna va hisoblar', ru: 'Подписка и счета', en: 'Subscriptions and billing' } },
      { path: 'reports', icon: 'reports', label: { uz: 'Hisobotlar', ru: 'Отчёты', en: 'Reports' } },
    ],
  },
]

/** `permission` — bo‘lim faqat shu huquqi borga ko‘rinadi. Bu qulaylik, himoya serverda. */
export const schoolNav = [
  { items: [{ path: '', icon: 'dashboard', label: { uz: 'Boshqaruv paneli', ru: 'Панель управления', en: 'Dashboard' } }] },
  {
    id: 'people',
    label: { uz: 'Odamlar', ru: 'Люди', en: 'People' },
    items: [
      { path: 'staff', icon: 'staff', label: { uz: 'Xodimlar', ru: 'Сотрудники', en: 'Staff' }, permission: 'STAFF_VIEW' },
      { path: 'students', icon: 'students', label: { uz: 'O‘quvchilar', ru: 'Ученики', en: 'Students' }, permission: 'STUDENTS_VIEW' },
      { path: 'parents', icon: 'people', label: { uz: 'Ota-onalar', ru: 'Родители', en: 'Parents' }, permission: 'GUARDIANS_VIEW' },
      { path: 'class-groups', icon: 'school', label: { uz: 'Sinflar', ru: 'Классы', en: 'Classes' }, permission: 'CLASSES_VIEW' },
    ],
  },
  {
    id: 'learning',
    label: { uz: 'O‘quv jarayoni', ru: 'Учебный процесс', en: 'Teaching and learning' },
    items: [
      { path: 'academic-plan', icon: 'book', label: { uz: 'Akademik reja', ru: 'Учебный план', en: 'Academic plan' } },
      { path: 'timetable', icon: 'calendar', label: { uz: 'Dars jadvali', ru: 'Расписание', en: 'Timetable' } },
      { path: 'gate', icon: 'gate', label: { uz: 'Turniket', ru: 'Турникет', en: 'Gate' }, permission: 'GATE_OPEN' },
      { path: 'attendance', icon: 'checklist', label: { uz: 'Davomat', ru: 'Посещаемость', en: 'Attendance' } },
      { path: 'assignments', icon: 'document', label: { uz: 'Topshiriqlar', ru: 'Задания', en: 'Assignments' } },
      { path: 'results', icon: 'award', label: { uz: 'Imtihon va natijalar', ru: 'Экзамены и результаты', en: 'Exams and results' } },
      { path: 'progress', icon: 'progress', label: { uz: 'Credit va rivojlanish', ru: 'Кредиты и прогресс', en: 'Credits and progress' } },
    ],
  },
  {
    id: 'school',
    label: { uz: 'Maktab', ru: 'Школа', en: 'School' },
    items: [
      { path: 'admissions', icon: 'invite', label: { uz: 'Qabul', ru: 'Приём', en: 'Admissions' } },
      { path: 'finance', icon: 'finance', label: { uz: 'Moliya va shartnomalar', ru: 'Финансы и договоры', en: 'Finance and contracts' } },
      { path: 'posts', icon: 'news', label: { uz: 'Yangiliklar va tadbirlar', ru: 'Новости и события', en: 'News and events' } },
      { path: 'chat', icon: 'chat', label: { uz: 'Yozishmalar', ru: 'Сообщения', en: 'Messages' } },
      { path: 'reports', icon: 'reports', label: { uz: 'Hisobotlar', ru: 'Отчёты', en: 'Reports' } },
      { path: 'profile', icon: 'language', label: { uz: 'Ochiq profil', ru: 'Публичный профиль', en: 'Public profile' } },
      { path: 'roles', icon: 'shield', label: { uz: 'Rollar', ru: 'Роли', en: 'Roles' }, permission: 'ROLES_MANAGE' },
      { path: 'settings', icon: 'settings', label: { uz: 'Sozlamalar', ru: 'Настройки', en: 'Settings' } },
    ],
  },
]

/** Shu huquqlarga ochiq bo‘limlar. */
export const visibleTo = (permissions, groups) =>
  groups.map((group) => ({
    ...group,
    items: group.items.filter((item) => !item.permission || permissions.includes(item.permission)),
  }))
