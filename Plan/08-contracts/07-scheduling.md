# Jadval — API taklifi

## POST /timetable-plans
Kirish: schoolId, academicYearId, lessons[assignmentId, startsAt, endsAt, room].

Javob: planId, conflicts.

## GET /calendar
Kirish: gradeLevelId, subjectId, from, to.

Javob: events[startAt, endAt, type].

## Holatlar
Maydon yetishmasa 400, joriy holat amalga mos kelmasa 409. Mavjud bo‘lmagan yozuv uchun 404.

## Ekran
Ro‘yxat → tafsilot → amal formasi → natija. Yuborish davomida jarayon ko‘rsatiladi. Xatoda forma qiymatlari saqlanadi.

## Qabul mezoni
Vaqt to‘qnashuvi bo‘lsa reja tasdiqlanmaydi.

Maydon turlari va majburiy qiymatlar model xaritasi bilan yakuniy solishtiriladi.
