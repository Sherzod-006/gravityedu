# Maktab ulanishi

## Ma’lumotlar
School, SchoolApplication, SchoolMembership. Maydonlar va bog‘lanishlar 04-database hujjatlarida berilgan. Yakuniy sxema yozilishidan oldin ularning mosligi tekshiriladi.

## Backend
SchoolOnboardingService, SchoolProfileService. NestJS controller kiruvchi amalni qabul qiladi. Service jarayonni yuritadi. Prisma orqali tegishli yozuvlar o‘qiladi va saqlanadi.

## Jarayon
Ariza yuborish → tekshiruv → sozlash → faollashtirish.

## API taklifi
POST /school-applications; GET /school-applications/:id.

Har amal uchun kiruvchi maydonlar va natija 05-code API hujjatlarida aniqlashtiriladi. Noto‘g‘ri holatda tushunarli sabab qaytariladi.

## Frontend
React sahifasida ro‘yxat, tafsilot va tegishli amal formasi bo‘ladi. Yuklanish, bo‘sh ro‘yxat, xato va muvaffaqiyat holatlari ko‘rsatiladi. Modulga tegishli komponentlar feature papkasida yuritiladi.

## Qabul sinovi
Maktab arizasi tasdiqlanganda sozlash boshlanadi. Mavjud o‘quvchilar qayta imtihonsiz biriktiriladi.

## Holat
Texnik loyiha taklifi. Kod, sxema va ishlaydigan API hali yaratilmagan.
