# Moliya — texnik spetsifikatsiya loyihasi

## Ma’lumotlar
Subscription(id, schoolId, pricingVersionId, periodType, startsOn, endsOn, status); Invoice(id, subscriptionId, periodStart, periodEnd, studentCount, total, currency, status); Payment(id, invoiceId, amount, paidAt, reference); SchoolContract(id, schoolId, studentId, amount, currency).

Maydonlar konseptual. Identifikatorlar UUID, vaqtlar ISO 8601 formatida. Ball va credit uchun aniqligi belgilangan decimal rejalashtiriladi.

## Backend
InvoiceService.calculate; PaymentService.record; SubscriptionService.change.

## API taklifi
GET /invoices/:id → studentCount, total, currency, status, periodStart, periodEnd. GET /schools/:id/subscription → periodType, status, pricingVersionId.

## Frontend
Moliya paneli davr, hisob va to‘lov tarixini ko‘rsatadi. Maktab kontrakti va platforma obunasi alohida ko‘rinadi.

## Qabul sinovi
Oy boshida 500 faol o‘quvchi bo‘lsa, keyingi o‘zgarishlar shu oylik hisobni o‘zgartirmaydi. Takroriy to‘lov yozuvi qayta qo‘shilmaydi.

## Ochiq qaror
Tarif bosqichlari, yillik hisob va qo‘shimcha muddat tasdiqlanadi.

## Tekshiruv
Maydon yetishmasa 400, yozuv topilmasa 404, amal joriy holatga mos kelmasa 409. Saqlash xatosida forma qiymatlari saqlanadi. Sinovlar sintetik ma’lumot bilan rejalashtiriladi.
