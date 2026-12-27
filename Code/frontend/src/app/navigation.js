/** Hududlar menyusi (Plan/03 va Plan/04 bo‘limlar xaritasi). Rolga moslash 3-bosqichda. */

/** Ochiq sahifalar yo‘llari. Navbarda ko‘rsatilmaydi (Plan/QARORLAR.md). */
export const publicNav = [
  { to: '/schools', label: 'Maktablar' },
  { to: '/calendar', label: 'Taqvim' },
  { to: '/rankings', label: 'Reyting' },
  { to: '/join', label: 'Maktabni ulash' },
]

export const personalNav = [
  {
    items: [
      { path: '', label: 'Profil' },
      { path: 'role-requests', label: 'Rol so‘rovlari' },
      { path: 'applications', label: 'Arizalar' },
    ],
  },
]

export const platformNav = [
  { items: [{ path: '', label: 'Boshqaruv paneli' }] },
  {
    label: 'Maktablar va odamlar',
    items: [
      { path: 'schools', label: 'Maktablar' },
      { path: 'onboarding', label: 'Ulanish arizalari' },
      { path: 'role-requests', label: 'Rol so‘rovlari' },
    ],
  },
  {
    label: 'Akademik',
    items: [
      { path: 'standards', label: 'Akademik standartlar' },
      { path: 'exam-calendar', label: 'Imtihon taqvimi' },
      { path: 'assessments', label: 'Baholash' },
      { path: 'credits-rankings', label: 'Credit va reyting' },
      { path: 'admissions', label: 'Qabul nazorati' },
      { path: 'appeals', label: 'Apellyatsiyalar' },
    ],
  },
  {
    label: 'Xizmatlar',
    items: [
      { path: 'posts', label: 'Postlar va hamkorlar' },
      { path: 'support', label: 'Yordam' },
      { path: 'billing', label: 'Obuna va hisoblar' },
      { path: 'reports', label: 'Hisobotlar' },
    ],
  },
]

export const schoolNav = [
  { items: [{ path: '', label: 'Boshqaruv paneli' }] },
  {
    label: 'Odamlar',
    items: [
      { path: 'staff', label: 'Xodimlar' },
      { path: 'students', label: 'O‘quvchilar' },
      { path: 'parents', label: 'Ota-onalar' },
      { path: 'class-groups', label: 'Sinflar va guruhlar' },
    ],
  },
  {
    label: 'O‘quv jarayoni',
    items: [
      { path: 'academic-plan', label: 'Akademik reja' },
      { path: 'timetable', label: 'Dars jadvali' },
      { path: 'attendance', label: 'Davomat' },
      { path: 'assignments', label: 'Topshiriqlar' },
      { path: 'results', label: 'Imtihon va natijalar' },
      { path: 'progress', label: 'Credit va rivojlanish' },
    ],
  },
  {
    label: 'Maktab',
    items: [
      { path: 'admissions', label: 'Qabul' },
      { path: 'finance', label: 'Moliya va shartnomalar' },
      { path: 'posts', label: 'Yangiliklar va tadbirlar' },
      { path: 'chat', label: 'Yozishmalar' },
      { path: 'reports', label: 'Hisobotlar' },
      { path: 'profile', label: 'Ochiq profil' },
      { path: 'settings', label: 'Sozlamalar' },
    ],
  },
]
