# API shartnomalari misollari

Quyidagi yo‘llar taklif sifatida keltirilgan.

| Amal | Yo‘l | Natija |
|---|---|---|
| GET | /schools | Filtrlangan katalog va sahifalash |
| GET | /schools/:id | Maktab profili |
| POST | /admission-applications | Yangi ariza raqami |
| GET | /admission-applications/:id | Ariza holati |
| POST | /exam-attempts/:id/submit | Topshirish tasdig‘i |
| GET | /assessment-results/:id | Baho va mezonlar |
| POST | /appeals | Murojaat raqami |

## Ariza misoli
Kiruvchi maydonlar — studentId, quotaId, documentReferences. Natija — applicationId, status va submittedAt.

## Xato holatlari
Muddat tugagan, hujjat yetishmaydi, kvota mavjud emas yoki so‘rov takrorlangan holatlar uchun tushunarli xabar qaytariladi. Har modulda majburiy maydon va holatlar alohida aniqlanadi.
