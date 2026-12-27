# Moliya — API taklifi

## GET /schools/:id/subscription
Kirish: school id.

Javob: periodType, status, pricingVersionId.

## GET /invoices/:id
Kirish: invoice id.

Javob: periodStart, periodEnd, studentCount, total, currency, status.

## Holatlar
Maydon yetishmasa 400, joriy holat amalga mos kelmasa 409. Mavjud bo‘lmagan yozuv uchun 404.

## Ekran
Ro‘yxat → tafsilot → amal formasi → natija. Yuborish davomida jarayon ko‘rsatiladi. Xatoda forma qiymatlari saqlanadi.

## Qabul mezoni
Hisobda ishlatilgan o‘quvchilar soni va tarif saqlanadi.

Maydon turlari va majburiy qiymatlar model xaritasi bilan yakuniy solishtiriladi.
