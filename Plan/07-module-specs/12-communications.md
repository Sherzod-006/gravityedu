# Post va yozishma

## Ma’lumotlar
Post, PostMedia, PostReview, Partner, Conversation, Message, Notification. Maydonlar va bog‘lanishlar 04-database hujjatlarida berilgan. Yakuniy sxema yozilishidan oldin ularning mosligi tekshiriladi.

## Backend
PostService, ConversationService, NotificationService. NestJS controller kiruvchi amalni qabul qiladi. Service jarayonni yuritadi. Prisma orqali tegishli yozuvlar o‘qiladi va saqlanadi.

## Jarayon
Post qoralamasi → nashr → umumiy lenta; xabar → mas’ul → javob.

## API taklifi
GET /posts; POST /conversations/:id/messages.

Har amal uchun kiruvchi maydonlar va natija 05-code API hujjatlarida aniqlashtiriladi. Noto‘g‘ri holatda tushunarli sabab qaytariladi.

## Frontend
React sahifasida ro‘yxat, tafsilot va tegishli amal formasi bo‘ladi. Yuklanish, bo‘sh ro‘yxat, xato va muvaffaqiyat holatlari ko‘rsatiladi. Modulga tegishli komponentlar feature papkasida yuritiladi.

## Qabul sinovi
Maktab posti umumiy lentada bir marta ko‘rinadi. Rozilik talab qilinadigan media nashrdan oldin tekshiriladi.

## Holat
Texnik loyiha taklifi. Kod, sxema va ishlaydigan API hali yaratilmagan.
