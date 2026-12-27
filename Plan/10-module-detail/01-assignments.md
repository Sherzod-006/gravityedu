# Topshiriqlar — texnik spetsifikatsiya loyihasi

## Ma’lumotlar
Assignment(id, lessonId, title, dueAt, maxScore, rubricVersion); Submission(id, assignmentId, studentId, submittedAt, content); SubmissionResult(id, submissionId, revision, score, status, ruleVersionId).

Maydonlar konseptual. Identifikatorlar UUID, vaqtlar ISO 8601 formatida. Ball va credit uchun aniqligi belgilangan decimal rejalashtiriladi.

## Backend
AssignmentService.create; SubmissionService.submit; GradingService.finalize.

## API taklifi
POST /assignments — lessonId, title, dueAt, maxScore, rubric → assignmentId, status. POST /assignments/:id/submissions — content → submissionId, submittedAt, status.

## Frontend
O‘qituvchi forma orqali topshiriq beradi. O‘quvchi javobni yuboradi va tasdiqni ko‘radi. Tekshiruvdan keyin natija va izoh chiqadi.

## Qabul sinovi
20 dan 16 ball natija tegishli credit qoidasiga uzatiladi. Takroriy yuborish yangi yakuniy credit yaratmaydi.

## Ochiq qaror
Kech topshirish va qayta topshirish muddati tasdiqlanadi.

## Tekshiruv
Maydon yetishmasa 400, yozuv topilmasa 404, amal joriy holatga mos kelmasa 409. Saqlash xatosida forma qiymatlari saqlanadi. Sinovlar sintetik ma’lumot bilan rejalashtiriladi.
