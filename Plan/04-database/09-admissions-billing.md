# Qabul va hisob-kitob

| Jadval | Asosiy maydonlar |
|---|---|
| AdmissionQuota | id UUID, schoolId, academicYearId, gradeLevelId, capacity int, opensAt, closesAt |
| AdmissionApplication | id UUID, quotaId, studentId, submittedById, status |
| ApplicationDocument | id UUID, applicationId, documentType, fileReference, status |
| AdmissionOffer | id UUID, applicationId, expiresAt, status |
| Subscription | id UUID, schoolId, periodType, startsOn, endsOn, pricingVersionId, status |
| PricingVersion | id UUID, validFrom, tiers jsonb, currency |
| Invoice | id UUID, subscriptionId, periodStart, periodEnd, studentCount int, total numeric, status |
| Payment | id UUID, invoiceId, amount numeric, paidAt, reference text |
| Refund | id UUID, paymentId, amount numeric, reason text, status |

## Qabul
Bir o‘quvchi bir nechta maktabga ariza berishi mumkin. Tegishli sinf uchun bitta umumiy imtihon natijasi qayta ishlatiladi. Taklif muddati tugasa, bo‘sh o‘rin navbatdagi nomzodga taklif qilinadi. Bir vaqtda qabul takliflari kvotadan oshmasligi kerak.

## Obuna
Maktab oylik yoki yillik davrni tanlaydi. Oylik hisob oy boshidagi faol o‘quvchilar soniga asoslanadi. Narx son bo‘yicha tarif bosqichidan olinadi. Hisobda ishlatilgan son va tarif saqlanadi.

## Ochiq
Yillik hisoblash, tariflar, faol o‘quvchi ta’rifi va qaytarish muddatlari belgilanadi.
