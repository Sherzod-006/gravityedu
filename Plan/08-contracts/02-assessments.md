# Baholash shartnomasi

## POST /exam-attempts/:id/submit
Kirish
- answers: variantQuestionId va response maydonlaridan iborat ro‘yxat
- response: savol turiga mos qiymat

Javob 200
- attemptId: UUID
- submittedAt: timestamp
- status: Submitted yoki Grading

Bir urinish qayta yuborilsa yangi urinish yaratilmaydi. Savol varianti mos kelmasa 400 qaytariladi. Muddat tugagan holat sessiya qoidasi asosida qayd etiladi.

## GET /assessment-results/:id
Javob
- resultId, attemptId, revision
- score, maxScore
- status: PendingReview yoki Final
- ruleVersionId
- criteria: criterion, score, maxScore, rationale
- appealDeadline: timestamp yoki null

PendingReview holatida yakuniy natija sifatida ko‘rsatilmaydi.

## POST /appeals
Kirish resultId, reason va evidenceReferences. Javob appealId, status va submittedAt. Yetti kunlik muddat tugagan bo‘lsa murojaat holati tushuntiriladi.

## Ekranlar
Taqvim → sessiya ko‘rsatmasi → savollar → yuborish tasdig‘i → baholash holati → natija tafsiloti. Aloqa uzilsa urinishning saqlangan holati ko‘rsatiladi. Qayta topshirish shartlari alohida tasdiqlanadi.
