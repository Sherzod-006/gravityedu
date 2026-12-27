# Davomat — texnik spetsifikatsiya loyihasi

## Ma’lumotlar
AttendanceRecord(id, lessonId, studentId, status, reason?, recordedAt); AttendanceRevision(id, recordId, previousStatus, newStatus, reason, changedAt).

## Backend
AttendanceService. Amallar NestJS modullarida yuritiladi. Ma’lumotlar Prisma orqali saqlanadi.

## API taklifi
POST /lessons/:id/attendance — records[studentId, status, reason?] → recordIds. GET /students/:id/attendance — from, to → items[].

## Frontend
O‘qituvchi dars ro‘yxatida holatlarni belgilaydi. Ota-ona farzandining davomatini ko‘radi. Tuzatish oynasida sabab kiritiladi.

Yuklanish, bo‘sh ro‘yxat, saqlash xatosi va muvaffaqiyat holatlari ko‘zda tutiladi. Xatoda forma qiymatlari saqlanadi.

## Qabul sinovi
Bir dars va o‘quvchi uchun joriy yozuv yagona. Tuzatish avvalgi holatni tarixda saqlaydi.

## Holat
Texnik loyiha taklifi. Maydonlar, holatlar va bog‘lanishlar yakuniy sxema yozilishida tekshiriladi. Sinovlar sintetik ma’lumot bilan rejalashtirilgan.
