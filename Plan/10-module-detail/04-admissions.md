# Qabul — texnik spetsifikatsiya loyihasi

## Ma’lumotlar
AdmissionQuota(id, schoolId, academicYearId, gradeLevelId, capacity, opensAt, closesAt); AdmissionApplication(id, quotaId, studentId, status); AdmissionOffer(id, applicationId, expiresAt, status); ApplicationDocument(id, applicationId, fileReference, status).

Maydonlar konseptual. Identifikatorlar UUID, vaqtlar ISO 8601 formatida. Ball va credit uchun aniqligi belgilangan decimal rejalashtiriladi.

## Backend
ApplicationService.submit; AdmissionRankingService.calculate; OfferService.accept.

## API taklifi
POST /admission-applications — studentId, quotaId, documentReferences[] → applicationId, status. POST /admission-offers/:id/accept → applicationId, enrollmentStatus.

## Frontend
Ota-ona maktab, sinf, hujjat va tekshirish bosqichlarini ko‘radi. Holat sahifasi taklif muddati va kutish ro‘yxatini ko‘rsatadi.

## Qabul sinovi
Oxirgi o‘rin uchun parallel takliflar kvotadan oshmaydi. Taklif tugasa keyingi nomzodga o‘tadi. Teng ball kelishilgan ketma-ket mezon bilan ko‘riladi.

## Ochiq qaror
Taklif muddati va tenglikdagi qo‘shimcha topshiriq mezonlari tasdiqlanadi.

## Tekshiruv
Maydon yetishmasa 400, yozuv topilmasa 404, amal joriy holatga mos kelmasa 409. Saqlash xatosida forma qiymatlari saqlanadi. Sinovlar sintetik ma’lumot bilan rejalashtiriladi.
