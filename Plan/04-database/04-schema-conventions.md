# Sxema qoidalari

Bu PostgreSQL uchun loyihalash taklifi. Hali Prisma sxemasi yaratilmagan.

## Maydonlar
- id — UUID, birlamchi kalit.
- createdAt va updatedAt — vaqt mintaqasini hisobga oladigan timestamp.
- Pul — numeric(18,2) va alohida currency kodi.
- Ball va credit — numeric(12,4), yaxlitlash qoidasi alohida belgilanadi.
- Mahalliy sanalar — date. Imtihon vaqti — timestamp va taqvimning vaqt mintaqasi.
- Bog‘lanishlar — tegishli obyekt id siga murojaat qiladi.

## Tarix
Yakunlangan baho va credit yozuvlari tuzatish tarixiga bog‘lanadi. Tarixiy natijalar yangi qoida bilan avtomatik almashtirilmaydi.

## Maktab doirasi
Maktabga tegishli sinf, dars, ariza va yozuvlarda schoolId bog‘lanishi ko‘rsatiladi. Bog‘langan obyektlar bir maktab va o‘quv yiliga tegishli ekanligi tekshiriladi. Umumiy shaxs va markaziy dastur yozuvlari alohida yuritiladi.
