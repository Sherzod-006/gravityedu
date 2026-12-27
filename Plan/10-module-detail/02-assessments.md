# Imtihon — texnik spetsifikatsiya loyihasi

## Ma’lumotlar
QuestionVersion(id, questionId, content, rubric, maxScore); Assessment(id, gradeLevelId, subjectId, policyVersionId, startsAt, endsAt); ExamVariant(id, assessmentId); ExamAttempt(id, variantId, studentId, submittedAt?, status); Answer(id, attemptId, variantQuestionId, response); AssessmentResult(id, attemptId, revision, score, status).

Maydonlar konseptual. Identifikatorlar UUID, vaqtlar ISO 8601 formatida. Ball va credit uchun aniqligi belgilangan decimal rejalashtiriladi.

## Backend
ExamSessionService.start; GradingService.evaluate; ResultService.finalize.

## API taklifi
POST /exam-attempts/:id/submit — answers[] → attemptId, submittedAt, status. GET /assessment-results/:id → score, maxScore, criteria, revision, status.

## Frontend
Sessiya boshlanishidan oldin vaqt ko‘rinadi. Jarayonda savollar va saqlanish holati ko‘rinadi. Yakunda baholash holati, so‘ng mezonlar ochiladi.

## Qabul sinovi
Variantga tegishli bo‘lmagan javob rad etiladi. Noaniq AI bahosi qayta tekshiruvga o‘tadi. Natija tuzatilsa yangi revision yaratiladi.

## Ochiq qaror
AI noaniqlik chegarasi va uzilishdan keyingi tartib tasdiqlanadi.

## Tekshiruv
Maydon yetishmasa 400, yozuv topilmasa 404, amal joriy holatga mos kelmasa 409. Saqlash xatosida forma qiymatlari saqlanadi. Sinovlar sintetik ma’lumot bilan rejalashtiriladi.
