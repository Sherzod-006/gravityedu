# Shaxslar va rollar — texnik spetsifikatsiya loyihasi

## Ma’lumotlar
Person(id, fullName); SchoolMembership(id, personId, schoolId, roleCode, startsOn, endsOn?, status); RoleRequest(id, personId, schoolId, roleCode, status); GuardianLink(id, guardianId, studentId, status).

## Backend
RoleRequestService, GuardianLinkService. Amallar NestJS modullarida yuritiladi. Ma’lumotlar Prisma orqali saqlanadi.

## API taklifi
POST /role-requests — schoolId, roleCode, evidenceReferences[] → requestId, status. GET /role-requests/:id → status, reason.

## Frontend
Shaxsiy profil, rol so‘rovi formasi, mas’ulning qaror oynasi, maktab va rol tanlash.

Yuklanish, bo‘sh ro‘yxat, saqlash xatosi va muvaffaqiyat holatlari ko‘zda tutiladi. Xatoda forma qiymatlari saqlanadi.

## Qabul sinovi
Bir kishining ikki roli alohida tasdiqlanadi. Vasiy bog‘lanishi alohida tekshiriladi.

## Holat
Texnik loyiha taklifi. Maydonlar, holatlar va bog‘lanishlar yakuniy sxema yozilishida tekshiriladi. Sinovlar sintetik ma’lumot bilan rejalashtirilgan.
