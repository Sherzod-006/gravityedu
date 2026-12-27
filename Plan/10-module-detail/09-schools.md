# Maktab ulanishi — texnik spetsifikatsiya loyihasi

## Ma’lumotlar
School(id, name, region, address, status); SchoolApplication(id, representativeId, schoolId?, status, submittedAt?); SchoolDocument(id, applicationId, fileReference).

## Backend
SchoolOnboardingService, SchoolProfileService. Amallar NestJS modullarida yuritiladi. Ma’lumotlar Prisma orqali saqlanadi.

## API taklifi
POST /school-applications — name, region, address, documentReferences[] → applicationId, status. GET /school-applications/:id → status, decisionReason.

## Frontend
Ariza formasi, tekshiruv navbati, sozlash va ochiq profil oldindan ko‘rish.

Yuklanish, bo‘sh ro‘yxat, saqlash xatosi va muvaffaqiyat holatlari ko‘zda tutiladi. Xatoda forma qiymatlari saqlanadi.

## Qabul sinovi
Tasdiqdan oldin ariza sozlashga o‘tmaydi. Yakuniy faollashtirishni Platform Admin tasdiqlaydi.

## Holat
Texnik loyiha taklifi. Maydonlar, holatlar va bog‘lanishlar yakuniy sxema yozilishida tekshiriladi. Sinovlar sintetik ma’lumot bilan rejalashtirilgan.
