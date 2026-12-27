# API bo‘yicha umumiy kelishuv taklifi

## Format
Identifikatorlar UUID, vaqtlar ISO 8601 formatida yuboriladi. Pul qiymati valyuta bilan qaytariladi. Credit aniqligi kelishilgan qoida versiyasiga bog‘liq.

## Ro‘yxatlar
Ro‘yxat amallari limit va cursor qabul qiladi. Javobda items va nextCursor bo‘ladi. Filtrlar davr, maktab va sinf kabi modulga tegishli qiymatlardan iborat.

## Xato javobi
Javob code, message va zarur bo‘lsa fieldErrors maydonlarini beradi. Noto‘g‘ri qiymat 400, mavjud bo‘lmagan yozuv 404, holat to‘qnashuvi 409 sifatida rejalashtiriladi.

## Amal natijasi
Yaratish uchun 201, o‘qish uchun 200 ishlatiladi. Uzoq jarayonlarda qabul qilingan ishning identifikatori va holati qaytariladi. Yakuniy natija alohida ko‘riladi.

## Takrorlash
Ariza, to‘lov, imtihon topshirish va credit hisoblashda takroriy amal bitta natijaga olib kelishi uchun amal identifikatori yoki manba yagonaligi ishlatiladi.

## Moslik
Frontend va backend holat nomlarini bir xil shartnomadan oladi. Maydon turi yoki ma’nosi o‘zgarsa, tegishli ekran va test misollari birga yangilanadi.
