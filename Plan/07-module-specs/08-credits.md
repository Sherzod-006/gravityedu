# Credit va reyting

## Ma’lumotlar
CreditRule, CreditEntry, LevelDefinition, RankingSnapshot, RankingEntry. Maydonlar va bog‘lanishlar 04-database hujjatlarida berilgan. Yakuniy sxema yozilishidan oldin ularning mosligi tekshiriladi.

## Backend
CreditService, LevelService, RankingService. NestJS controller kiruvchi amalni qabul qiladi. Service jarayonni yuritadi. Prisma orqali tegishli yozuvlar o‘qiladi va saqlanadi.

## Jarayon
Yakuniy natija → credit → level → reyting.

## API taklifi
GET /students/:id/credit-entries; GET /rankings.

Har amal uchun kiruvchi maydonlar va natija 05-code API hujjatlarida aniqlashtiriladi. Noto‘g‘ri holatda tushunarli sabab qaytariladi.

## Frontend
React sahifasida ro‘yxat, tafsilot va tegishli amal formasi bo‘ladi. Yuklanish, bo‘sh ro‘yxat, xato va muvaffaqiyat holatlari ko‘rsatiladi. Modulga tegishli komponentlar feature papkasida yuritiladi.

## Qabul sinovi
16/20 ball va maksimal 10 credit bo‘lsa demo 8 credit. 18 ga tuzatish +1 farq beradi.

## Holat
Texnik loyiha taklifi. Kod, sxema va ishlaydigan API hali yaratilmagan.
