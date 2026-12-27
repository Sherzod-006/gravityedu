# Davomat — API taklifi

## POST /lessons/:id/attendance
Kirish: records[studentId, status, reason].

Javob: recordIds, recordedAt.

## GET /lessons/:id/attendance
Kirish: lesson id.

Javob: records[studentId, status].

## Holatlar
Maydon yetishmasa 400, joriy holat amalga mos kelmasa 409. Mavjud bo‘lmagan yozuv uchun 404.

## Ekran
Ro‘yxat → tafsilot → amal formasi → natija. Yuborish davomida jarayon ko‘rsatiladi. Xatoda forma qiymatlari saqlanadi.

## Qabul mezoni
Bir darsda bir o‘quvchining joriy yozuvi takrorlanmaydi.

Maydon turlari va majburiy qiymatlar model xaritasi bilan yakuniy solishtiriladi.
