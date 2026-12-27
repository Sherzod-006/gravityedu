# Akademik tuzilma — texnik spetsifikatsiya loyihasi

## Ma’lumotlar
AcademicYear(id, startsOn, endsOn); ClassGroup(id, schoolId, academicYearId, gradeLevelId, name, capacity); StudentEnrollment(id, studentId, classGroupId, startsOn, endsOn?); TeacherAssignment(id, membershipId, classGroupId, subjectId).

## Backend
ClassGroupService, EnrollmentService, CurriculumService. Amallar NestJS modullarida yuritiladi. Ma’lumotlar Prisma orqali saqlanadi.

## API taklifi
POST /class-groups — schoolId, academicYearId, gradeLevelId, name, capacity → classGroupId. POST /student-enrollments — studentId, classGroupId, startsOn → enrollmentId.

## Frontend
Sinf ro‘yxati, yaratish formasi, taqsimot taklifi va tasdiq oynasi.

Yuklanish, bo‘sh ro‘yxat, saqlash xatosi va muvaffaqiyat holatlari ko‘zda tutiladi. Xatoda forma qiymatlari saqlanadi.

## Qabul sinovi
Sinf va yil mos kelmasa biriktirish bajarilmaydi. Sig‘im to‘lsa alohida ko‘rib chiqish kerak.

## Holat
Texnik loyiha taklifi. Maydonlar, holatlar va bog‘lanishlar yakuniy sxema yozilishida tekshiriladi. Sinovlar sintetik ma’lumot bilan rejalashtirilgan.
