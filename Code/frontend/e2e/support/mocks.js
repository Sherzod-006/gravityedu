export const DETAILS = {
  birthDate: '1990-02-28',
  phone: '+998901234567',
  region: 'SAMARKAND',
  district: '1',
  address: '2',
}
export const USER = {
  personId: '1',
  publicId: '48271935',
  fullName: 'Sinov Shaxs',
  email: 'sinov@example.com',
  photoUrl: null,
  ...DETAILS,
}
/** Endigina ro‘yxatdan o‘tgan: profili to‘lmagan. */
export const NEW_USER = {
  ...USER,
  ...Object.fromEntries(Object.keys(DETAILS).map((field) => [field, null])),
}
export const SCHOOL = { school: { id: 'demo', name: '12-M' }, roles: ['TEACHER', 'DIRECTOR'] }

export const DEVICES = [
  { id: 'd1', createdAt: '2026-12-27T09:30:00.000Z', current: true },
  { id: 'd2', createdAt: '2026-12-20T05:00:00.000Z', current: false },
  { id: 'd3', createdAt: '2026-12-10T05:00:00.000Z', current: false },
]

export const MEMBER = {
  id: USER.personId,
  publicId: USER.publicId,
  fullName: USER.fullName,
  photoUrl: null,
  roles: [
    { id: 'm1', roleCode: 'DIRECTOR', startsOn: '2025-09-01' },
    { id: 'm2', roleCode: 'TEACHER', startsOn: '2024-09-02' },
  ],
}

const MONTHS = Array.from({ length: 12 }, (_, i) => `2026-${String(i + 1).padStart(2, '0')}`)
export const STATISTICS = {
  totals: { students: 128, teachers: 14, staff: 19, parents: 90 },
  joinedThisMonth: { students: 6, teachers: 0, staff: 1, parents: 4 },
  studentsPerTeacher: '9.1',
  trend: MONTHS.map((month, i) => ({ month, students: 73 + i * 5, teachers: 9 + (i >> 1), staff: 13 + (i >> 1), parents: 35 + i * 5 })),
  roleChanges: MONTHS.map((month, i) => ({ month, opened: 4 + ((i * 5) % 9), ended: i % 4 })),
  composition: { students: 128, teachers: 14, otherStaff: 5, parents: 86 },
  studentAges: [
    { band: '0-6', count: 4 },
    { band: '7-10', count: 48 },
    { band: '11-14', count: 41 },
    { band: '15-18', count: 25 },
    { band: '19+', count: 0 },
  ],
  regions: [
    { region: 'TASHKENT_CITY', count: 120 },
    { region: 'KARAKALPAKSTAN', count: 34 },
    { region: 'SAMARKAND', count: 12 },
  ],
  unknown: { studentAges: 10, regions: 67 },
  longestServing: [
    { publicId: USER.publicId, fullName: USER.fullName, photoUrl: null, startsOn: '2024-09-02', days: 846 },
    { publicId: '48271936', fullName: USER.fullName, photoUrl: null, startsOn: '2026-12-15', days: 12 },
  ],
}

/** Kabinet sahifalarida (`/me`, `/school`) foydalanuvchi kirgan, qolganlarida mehmon. */
export async function mockCabinet(page) {
  await page.route('**/api/auth/session', (route) => {
    const { pathname } = new URL(route.request().headers().referer)
    const user = /^\/(me|school)(\/|$)/.test(pathname) ? USER : null
    return route.fulfill({ json: { user } })
  })
  await page.route('**/api/me/schools', (route) =>
    route.fulfill({ json: { items: [SCHOOL], nextCursor: null } }),
  )
  await page.route('**/api/me/sessions', (route) =>
    route.fulfill({ json: { items: DEVICES, nextCursor: null } }),
  )
  await page.route('**/api/schools/*/workspace', (route) => route.fulfill({ json: SCHOOL }))
  await page.route('**/api/schools/*/statistics', (route) => route.fulfill({ json: STATISTICS }))
  await page.route('**/api/schools/*/members?*', (route) =>
    route.fulfill({ json: { items: [MEMBER], nextCursor: null } }),
  )
}
