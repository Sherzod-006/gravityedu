# Apellyatsiya — texnik spetsifikatsiya loyihasi

## Ma’lumotlar
Appeal(id, resultId, submittedById, reason, status, createdAt); AppealDecision(id, appealId, rationale, decision, decidedAt); Refund(id, paymentId, amount, status).

Maydonlar konseptual. Identifikatorlar UUID, vaqtlar ISO 8601 formatida. Ball va credit uchun aniqligi belgilangan decimal rejalashtiriladi.

## Backend
AppealService.submit; ReviewService.decide; ResultService.revise.

## API taklifi
POST /appeals — resultId, reason, evidenceReferences[] → appealId, status. GET /appeals/:id → status, decisions[], nextAction.

## Frontend
Natija sahifasidan savol va sabab tanlanadi. Holat sahifasida tekshiruv va qaror izohi ko‘rinadi.

## Qabul sinovi
7 kun ichidagi murojaat qayd etiladi. Xato topilsa baho versiyasi, credit farqi va reyting yangilanadi. Pullik individual imtihon alohida rozilik talab qiladi.

## Ochiq qaror
Davlat tashkiloti bilan rasmiy tartib va qaytarish muddati ochiq.

## Tekshiruv
Maydon yetishmasa 400, yozuv topilmasa 404, amal joriy holatga mos kelmasa 409. Saqlash xatosida forma qiymatlari saqlanadi. Sinovlar sintetik ma’lumot bilan rejalashtiriladi.
