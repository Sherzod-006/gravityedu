# Imtihonlar

## Ma’lumotlar
Question, QuestionVersion, Assessment, ExamVariant, ExamAttempt, Answer, AssessmentResult, Evaluation. Maydonlar va bog‘lanishlar 04-database hujjatlarida berilgan. Yakuniy sxema yozilishidan oldin ularning mosligi tekshiriladi.

## Backend
ExamSessionService, GradingService, ResultService. NestJS controller kiruvchi amalni qabul qiladi. Service jarayonni yuritadi. Prisma orqali tegishli yozuvlar o‘qiladi va saqlanadi.

## Jarayon
Sessiya → javob → baholash → tekshiruv → yakun.

## API taklifi
POST /exam-attempts/:id/submit; GET /assessment-results/:id.

Har amal uchun kiruvchi maydonlar va natija 05-code API hujjatlarida aniqlashtiriladi. Noto‘g‘ri holatda tushunarli sabab qaytariladi.

## Frontend
React sahifasida ro‘yxat, tafsilot va tegishli amal formasi bo‘ladi. Yuklanish, bo‘sh ro‘yxat, xato va muvaffaqiyat holatlari ko‘rsatiladi. Modulga tegishli komponentlar feature papkasida yuritiladi.

## Qabul sinovi
Variant savoli urinishga mos keladi. Noaniq baho qayta ko‘rib chiqiladi.

## Holat
Texnik loyiha taklifi. Kod, sxema va ishlaydigan API hali yaratilmagan.
