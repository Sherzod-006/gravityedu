# Qabul API shartnomalari

Taklif etilgan yo‘llar. Format yakuniy implementatsiyada tasdiqlanadi.

## Ariza yaratish
POST /admission-applications

Maydonlar
- studentId — yagona o‘quvchi profili.
- quotaId — maktab, sinf va yilga tegishli kvota.
- documentReferences — yuborilgan hujjatlar ro‘yxati.

Natija applicationId, status va submittedAt maydonlarini qaytaradi. Hujjat yetishmasa qaysi hujjat kerakligi ko‘rsatiladi. Muddat yopilgan bo‘lsa ariza qabul qilinmaydi.

## Holatni ko‘rish
GET /admission-applications/:id

Natija holat, keyingi amal, muddat va mavjud taklifni ko‘rsatadi.

## Taklifni tasdiqlash
POST /admission-offers/:id/accept

Taklif amalda ekanligi va bo‘sh o‘rin tasdiqlanadi. Natija o‘quvchini maktabga biriktirish holatini qaytaradi. Takroriy yuborish ikkinchi biriktirish yaratmaydi.
