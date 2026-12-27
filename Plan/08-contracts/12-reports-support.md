# Hisobot va yordam — API taklifi

## POST /reports
Kirish: type, filters, format=PDF.

Javob: reportId, status.

## POST /support-tickets
Kirish: category, subject, description, channel.

Javob: ticketId, status.

## Holatlar
Maydon yetishmasa 400, joriy holat amalga mos kelmasa 409. Mavjud bo‘lmagan yozuv uchun 404.

## Ekran
Ro‘yxat → tafsilot → amal formasi → natija. Yuborish davomida jarayon ko‘rsatiladi. Xatoda forma qiymatlari saqlanadi.

## Qabul mezoni
AI yordamchi yecha olmagan murojaat operatorga o‘tadi.

Maydon turlari va majburiy qiymatlar model xaritasi bilan yakuniy solishtiriladi.
