# Post va chat — API taklifi

## POST /posts
Kirish: schoolId, title, body, mediaReferences.

Javob: postId, status.

## POST /conversations/:id/messages
Kirish: body, attachmentReferences.

Javob: messageId, sentAt.

## Holatlar
Maydon yetishmasa 400, joriy holat amalga mos kelmasa 409. Mavjud bo‘lmagan yozuv uchun 404.

## Ekran
Ro‘yxat → tafsilot → amal formasi → natija. Yuborish davomida jarayon ko‘rsatiladi. Xatoda forma qiymatlari saqlanadi.

## Qabul mezoni
Maktab posti umumiy lentada takror yaratilmaydi.

Maydon turlari va majburiy qiymatlar model xaritasi bilan yakuniy solishtiriladi.
