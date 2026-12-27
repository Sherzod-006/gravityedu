# Baholash API shartnomalari

## Topshirish
POST /exam-attempts/:id/submit

Kiruvchi ma’lumot — variant savollari identifikatori va javoblar. Natija — attemptId, submittedAt va baholash holati. Tugash vaqti o‘tgan holat alohida ko‘rib chiqiladi.

## Natija
GET /assessment-results/:id

Natija — ball, maksimal ball, mezonlar, qoida versiyasi, holat va qayta ko‘rib chiqish mavjudligi. Baholash yakunlanmagan bo‘lsa yakuniy ball ko‘rsatilmaydi.

## Apellyatsiya
POST /appeals

Kiruvchi ma’lumot — resultId, sabab va dalil havolalari. Natija — appealId, status va yuborilgan vaqt. Kelishilgan murojaat muddati 7 kun.

## Credit tarixi
GET /students/:id/credit-entries

Natija — davr, manba natija, miqdor, qoida va tuzatish yozuvlari. Jami credit tarixdan hisoblanadi.
