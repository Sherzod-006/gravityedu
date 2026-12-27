# Akademik tuzilma — API taklifi

## POST /class-groups
Kirish: schoolId, academicYearId, gradeLevelId, name, capacity.

Javob: classGroupId, capacity.

## POST /student-enrollments
Kirish: studentId, classGroupId, startsOn.

Javob: enrollmentId, status.

## Holatlar
Maydon yetishmasa 400, joriy holat amalga mos kelmasa 409. Mavjud bo‘lmagan yozuv uchun 404.

## Ekran
Ro‘yxat → tafsilot → amal formasi → natija. Yuborish davomida jarayon ko‘rsatiladi. Xatoda forma qiymatlari saqlanadi.

## Qabul mezoni
Yil yoki maktab mos kelmasa biriktirish rad etiladi.

Maydon turlari va majburiy qiymatlar model xaritasi bilan yakuniy solishtiriladi.
