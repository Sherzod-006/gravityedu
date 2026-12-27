# Topshiriqlar — API taklifi

## POST /assignments
Kirish: lessonId, title, dueAt, maxScore, rubric.

Javob: assignmentId.

## POST /assignments/:id/submissions
Kirish: studentId, content.

Javob: submissionId, status.

## Holatlar
Maydon yetishmasa 400, joriy holat amalga mos kelmasa 409. Mavjud bo‘lmagan yozuv uchun 404.

## Ekran
Ro‘yxat → tafsilot → amal formasi → natija. Yuborish davomida jarayon ko‘rsatiladi. Xatoda forma qiymatlari saqlanadi.

## Qabul mezoni
Ball maksimal qiymatdan oshmaydi. Yakuniy baho creditga uzatiladi.

Maydon turlari va majburiy qiymatlar model xaritasi bilan yakuniy solishtiriladi.
