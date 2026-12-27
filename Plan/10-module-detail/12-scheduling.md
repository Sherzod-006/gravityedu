# Dars jadvali — texnik spetsifikatsiya loyihasi

## Ma’lumotlar
Lesson(id, assignmentId, startsAt, endsAt, room?); TimetablePlan(id, schoolId, academicYearId, status); Assessment(id, gradeLevelId, startsAt, endsAt).

## Backend
TimetableService, ExamCalendarService. Amallar NestJS modullarida yuritiladi. Ma’lumotlar Prisma orqali saqlanadi.

## API taklifi
POST /timetable-plans — schoolId, academicYearId, lessons[] → planId, conflicts[]. GET /calendar — from, to, gradeLevelId → events[].

## Frontend
Hafta ko‘rinishi, jadval loyihasi, to‘qnashuvlar ro‘yxati va tasdiqlash.

Yuklanish, bo‘sh ro‘yxat, saqlash xatosi va muvaffaqiyat holatlari ko‘zda tutiladi. Xatoda forma qiymatlari saqlanadi.

## Qabul sinovi
O‘qituvchi yoki xona bir vaqtda ikki darsga tushsa, to‘qnashuv ko‘rsatiladi. Markaziy imtihon vaqti saqlanadi.

## Holat
Texnik loyiha taklifi. Maydonlar, holatlar va bog‘lanishlar yakuniy sxema yozilishida tekshiriladi. Sinovlar sintetik ma’lumot bilan rejalashtirilgan.
