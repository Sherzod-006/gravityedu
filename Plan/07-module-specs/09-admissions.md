# Qabul

## Ma’lumotlar
AdmissionQuota, AdmissionApplication, AdmissionOffer, StudentEnrollment. Maydonlar va bog‘lanishlar 04-database hujjatlarida berilgan. Yakuniy sxema yozilishidan oldin ularning mosligi tekshiriladi.

## Backend
AdmissionService, RankingService, OfferService. NestJS controller kiruvchi amalni qabul qiladi. Service jarayonni yuritadi. Prisma orqali tegishli yozuvlar o‘qiladi va saqlanadi.

## Jarayon
Ariza → hujjat → umumiy natija → reyting → taklif → biriktirish.

## API taklifi
POST /admission-applications; POST /admission-offers/:id/accept.

Har amal uchun kiruvchi maydonlar va natija 05-code API hujjatlarida aniqlashtiriladi. Noto‘g‘ri holatda tushunarli sabab qaytariladi.

## Frontend
React sahifasida ro‘yxat, tafsilot va tegishli amal formasi bo‘ladi. Yuklanish, bo‘sh ro‘yxat, xato va muvaffaqiyat holatlari ko‘rsatiladi. Modulga tegishli komponentlar feature papkasida yuritiladi.

## Qabul sinovi
Oxirgi o‘rin ikki nomzodga bir vaqtda ajratilmaydi. Teng ball qoidasi tasdiqlanishi kerak.

## Holat
Texnik loyiha taklifi. Kod, sxema va ishlaydigan API hali yaratilmagan.
