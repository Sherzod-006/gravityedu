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
const VIEWER = ['CLASSES_VIEW', 'GUARDIANS_VIEW']
const ALL = ['STAFF_VIEW', 'STAFF_ASSIGN', 'STUDENTS_VIEW', 'STUDENTS_ADD', 'CLASSES_VIEW', 'CLASSES_MANAGE', 'GUARDIANS_VIEW', 'GUARDIANS_MANAGE', 'STATISTICS_VIEW', 'ACTIVITY_VIEW', 'GATE_OPEN', 'ROLES_MANAGE']
const DIRECTOR = ['STAFF_VIEW', 'STUDENTS_VIEW', 'CLASSES_VIEW', 'CLASSES_MANAGE', 'GUARDIANS_VIEW', 'STATISTICS_VIEW', 'ACTIVITY_VIEW']
/** Serverdagi standart huquqlar (backend people/roles.ts). */
const PERMISSIONS_OF = {
  SCHOOL_ADMIN: ALL,
  DIRECTOR,
  ACADEMIC_MANAGER: ['CLASSES_VIEW', 'CLASSES_MANAGE', 'GUARDIANS_VIEW'],
  TEACHER: VIEWER,
}
const schoolAs = (...roles) => ({
  school: { id: 'demo', name: '12-M' },
  roles,
  permissions: ALL.filter((permission) => roles.some((role) => PERMISSIONS_OF[role]?.includes(permission))),
})
export const SCHOOL = schoolAs('TEACHER', 'DIRECTOR')
/** Kabinetga shu rollar bilan kirish. */
export const enterAs = (page, ...roles) =>
  page.route('**/api/schools/*/workspace', (route) => route.fulfill({ json: schoolAs(...roles) }))

const role = (id, extra = {}) => ({
  id,
  code: id,
  name: null,
  superiorIds: ['DIRECTOR'],
  gradeFrom: null,
  gradeTo: null,
  permissions: VIEWER,
  memberCount: 1,
  editable: true,
  assignable: true,
  ...extra,
})
export const ROLES = [
  role('SCHOOL_ADMIN', { superiorIds: [], permissions: ALL, editable: false, assignable: false }),
  role('DIRECTOR', { superiorIds: ['SCHOOL_ADMIN'], permissions: DIRECTOR }),
  role('PRIMARY_HEAD', { gradeFrom: 1, gradeTo: 4, memberCount: 0 }),
  role('SENIOR_HEAD', { gradeFrom: 5, gradeTo: 11 }),
  role('TEACHER', { superiorIds: ['PRIMARY_HEAD', 'SENIOR_HEAD'], memberCount: 14 }),
  role('HOMEROOM_TEACHER', { superiorIds: ['PRIMARY_HEAD', 'SENIOR_HEAD'], memberCount: 0, assignable: false }),
  role('STUDENT', { superiorIds: [], permissions: [], memberCount: 128, editable: false }),
  role('PARENT', { superiorIds: [], permissions: [], memberCount: 90, editable: false, assignable: false }),
  role('r1', { code: 'CUSTOM', name: 'Psixolog', memberCount: 0 }),
]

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
  present: true,
  roles: [
    { id: 'm1', roleId: 'DIRECTOR', roleCode: 'DIRECTOR', name: null, startsOn: '2025-09-01', canEnd: false },
    { id: 'm2', roleId: 'TEACHER', roleCode: 'TEACHER', name: null, startsOn: '2024-09-02', canEnd: false },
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

export const PRESENT = {
  students: { present: 96, total: 128 },
  teachers: { present: 12, total: 14 },
  otherStaff: { present: 0, total: 5 },
}

export const ACTIVITY = [
  { id: 'a1', occurredAt: '2026-12-27T05:10:00.000Z', action: 'DETAILS_CHANGED', details: ['phone', 'region'], subjectName: null, atSchool: true },
  { id: 'a2', occurredAt: '2026-12-26T15:00:00.000Z', action: 'ROLE_ASSIGNED', details: ['TEACHER'], subjectName: USER.fullName, atSchool: false },
  { id: 'a3', occurredAt: '2026-12-20T05:00:00.000Z', action: 'SIGNED_UP', details: [], subjectName: null, atSchool: null },
]

const NAMED = { publicId: '12345678', fullName: 'Aziza Karimova' }
export const CHILD_LINKS = [
  {
    id: 'l1',
    status: 'ACTIVE',
    relationship: 'MOTHER',
    createdAt: '2026-12-20T05:00:00.000Z',
    publicId: USER.publicId,
    child: {
      fullName: USER.fullName,
      photoUrl: null,
      hasAccount: false,
      pendingGuardians: 0,
      schools: ['12-M'],
      presence: { present: true, changedAt: '2026-12-27T03:05:00.000Z', school: SCHOOL.school },
      passages: [
        { direction: 'IN', occurredAt: '2026-12-27T03:05:00.000Z' },
        { direction: 'OUT', occurredAt: '2026-12-27T08:10:00.000Z' },
      ],
    },
  },
  { id: 'l2', status: 'PENDING', relationship: 'MOTHER', createdAt: '2026-12-27T05:00:00.000Z', publicId: '11112222', child: null },
  { id: 'l3', status: 'REJECTED', relationship: 'GUARDIAN', createdAt: '2026-12-27T05:00:00.000Z', publicId: '33334444', child: null },
]
export const CHILD = {
  id: 'l1',
  relationship: 'MOTHER',
  publicId: USER.publicId,
  fullName: USER.fullName,
  photoUrl: null,
  hasAccount: false,
  editable: true,
  ...DETAILS,
  birthDate: '2018-03-04',
  schools: ['12-M'],
  presence: CHILD_LINKS[0].child.presence,
  days: [
    { date: '2026-12-27', arrivedAt: '2026-12-27T03:05:00.000Z', leftAt: null },
    { date: '2026-12-25', arrivedAt: '2026-12-25T03:01:00.000Z', leftAt: '2026-12-25T08:10:00.000Z' },
  ],
}
export const GUARDIAN_LINKS = [
  { id: 'g1', status: 'PENDING', relationship: 'MOTHER', createdAt: '2026-12-27T05:00:00.000Z', ...NAMED },
  { id: 'g2', status: 'ACTIVE', relationship: 'FATHER', createdAt: '2026-12-20T05:00:00.000Z', ...NAMED, publicId: '22223333', fullName: 'Botir Karimov' },
]
const SCHOOL_LINK = {
  relationship: 'MOTHER',
  createdAt: '2026-12-27T05:00:00.000Z',
  addedByStudent: false,
  student: { publicId: USER.publicId, fullName: USER.fullName },
  guardian: NAMED,
  rejectionReason: null,
  reasonHidden: false,
}
export const SCHOOL_LINKS = [
  { ...SCHOOL_LINK, id: 's1', status: 'REJECTED', rejectionReason: 'Bu odamni tanimayman' },
  { ...SCHOOL_LINK, id: 's2', status: 'REJECTED', reasonHidden: true },
  { ...SCHOOL_LINK, id: 's3', status: 'ACTIVE', addedByStudent: true },
]

export const GRADES = Array.from({ length: 11 }, (_, i) => i + 1)
export const CLASS_GROUP = {
  id: 'c1',
  grade: 7,
  name: 'A',
  capacity: 30,
  studentCount: 2,
  canManage: true,
  canOpenStudents: true,
  homeroom: { membershipId: 'm2', publicId: '22223333', fullName: 'Botir Karimov' },
}
export const CLASS_GROUPS = [
  CLASS_GROUP,
  { ...CLASS_GROUP, id: 'c2', name: 'B', capacity: 2, homeroom: null },
  { ...CLASS_GROUP, id: 'c3', grade: 10, capacity: 1 },
]
export const CLASS_STUDENTS = [
  { ...NAMED, id: 'e1', photoUrl: null, startsOn: '2026-09-01' },
  { id: 'e2', publicId: USER.publicId, fullName: USER.fullName, photoUrl: null, startsOn: '2026-12-27' },
]

/** Kabinet sahifalarida (`/me`, `/school`) foydalanuvchi kirgan, qolganlarida mehmon. */
export async function mockCabinet(page) {
  await page.route('**/api/auth/session', (route) => {
    const { pathname } = new URL(route.request().headers().referer)
    const user = /^\/(me|school|children|guardians|help\/services\/.+)(\/|$)/.test(pathname) ? USER : null
    return route.fulfill({ json: { user } })
  })
  // Boshqa sahifalarda ro‘yxat bo‘sh: navbardagi kabinetlar soni o‘zgarmaydi.
  const listOn = (path, items) => (route) => {
    const { pathname } = new URL(route.request().headers().referer)
    return route.fulfill({ json: { items: path.test(pathname) ? items : [], nextCursor: null } })
  }
  await page.route('**/api/me/children', listOn(/^\/(children|help\/services\/handover)$/, CHILD_LINKS))
  await page.route(/\/api\/me\/children\/l1$/, (route) => route.fulfill({ json: CHILD }))
  await page.route('**/api/me/children/l1/guardians', (route) =>
    route.fulfill({ json: { items: GUARDIAN_LINKS, nextCursor: null } }),
  )
  await page.route('**/api/me/guardians', listOn(/^\/guardians$/, GUARDIAN_LINKS))
  await page.route('**/api/schools/*/guardian-links?*', (route) =>
    route.fulfill({ json: { items: SCHOOL_LINKS, nextCursor: null } }),
  )
  await page.route('**/api/me/schools', (route) =>
    route.fulfill({ json: { items: [SCHOOL], nextCursor: null } }),
  )
  await page.route('**/api/me/sessions', (route) =>
    route.fulfill({ json: { items: DEVICES, nextCursor: null } }),
  )
  await page.route('**/api/schools/*/workspace', (route) => route.fulfill({ json: SCHOOL }))
  await page.route('**/api/schools/*/statistics', (route) => route.fulfill({ json: STATISTICS }))
  await page.route('**/api/me/presence', (route) =>
    route.fulfill({
      json: { presence: { present: true, changedAt: '2026-12-27T04:05:00.000Z', school: SCHOOL.school } },
    }),
  )
  await page.route('**/api/{me,schools/*/members/*}/activity*', (route) =>
    route.fulfill({ json: { items: ACTIVITY, nextCursor: null } }),
  )
  await page.route(/\/api\/schools\/[^/]+\/members\/\d+$/, (route) =>
    route.fulfill({ json: { ...MEMBER, presence: { present: true, changedAt: null }, canSeeActivity: true } }),
  )
  await page.route('**/api/schools/*/class-groups', (route) =>
    route.fulfill({ json: { academicYear: '2026/2027', unassignedCount: 5, manageableGrades: GRADES, items: CLASS_GROUPS, nextCursor: null } }),
  )
  await page.route('**/api/schools/*/class-groups/c1', (route) =>
    route.fulfill({ json: { ...CLASS_GROUP, manageableGrades: GRADES, students: CLASS_STUDENTS } }),
  )
  await page.route('**/api/schools/*/roles', (route) => route.fulfill({ json: { items: ROLES, nextCursor: null } }))
  await page.route('**/api/schools/*/presence', (route) => route.fulfill({ json: PRESENT }))
  await page.route('**/api/schools/*/members?*', (route) =>
    route.fulfill({ json: { items: [MEMBER], nextCursor: null } }),
  )
}
