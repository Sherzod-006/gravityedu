# Qabul shartnomasi

Barcha yo‘llar texnik taklif. ID qiymatlari UUID bo‘ladi. Sanalar ISO 8601 shaklida qaytariladi.

## POST /admission-applications
Kirish
- studentId: UUID, majburiy
- quotaId: UUID, majburiy
- documentReferences: UUID ro‘yxati, talab qilingan hujjatlar bo‘yicha

Javob 201
- applicationId: UUID
- status: Submitted
- submittedAt: timestamp

Holatlar
- 400 — maydon yoki hujjat formati noto‘g‘ri.
- 409 — shu kvotaga faol ariza mavjud yoki muddat tugagan.

## GET /admission-applications/:id
Javobda applicationId, quotaId, schoolId, gradeLevel, status, submittedAt va nextAction bo‘ladi. Hujjat yetishmasa, missingDocumentTypes ro‘yxati qaytariladi.

## POST /admission-offers/:id/accept
Kirish tanlov identifikatori orqali. Javob offerId, enrollmentStatus va applicationId ni beradi. Taklif muddati tugagan bo‘lsa 409 qaytariladi. Takroriy tasdiq ikkinchi biriktirish yaratmaydi.

## Ekranlar
Katalog → maktab profili → sinf tanlash → hujjatlar → tekshirish → yuborish → holat. Yuborish davomida tugma takror bosilmaydi. Xatoda kiritilgan qoralama saqlanadi.

## Ochiq
Teng ball tartibi, taklifning davomiyligi va hujjat turlari tasdiqlanishi kerak.
