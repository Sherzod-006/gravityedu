# Imtihon va baholash

| Jadval | Asosiy maydonlar |
|---|---|
| Question | id UUID, subjectId, gradeLevelId, topicId |
| QuestionVersion | id UUID, questionId, content jsonb, rubric jsonb, maxScore numeric, status |
| Assessment | id UUID, policyVersionId, subjectId, gradeLevelId, quarterId nullable, type, startsAt, endsAt |
| ExamVariant | id UUID, assessmentId, version int |
| VariantQuestion | id UUID, variantId, questionVersionId, position int, maxScore numeric |
| ExamAttempt | id UUID, studentId, variantId, startedAt, submittedAt nullable, status |
| Answer | id UUID, attemptId, variantQuestionId, response jsonb |
| AssessmentResult | id UUID, attemptId, revision int, score numeric, status, ruleVersionId, supersedesId nullable |
| Evaluation | id UUID, resultId, answerId, criterion text, score numeric, rationale text, evaluatorType |
| Appeal | id UUID, resultId, submittedById, reason text, status, createdAt |
| AppealDecision | id UUID, appealId, decision text, rationale text, decidedAt |

## Qoidalar
Savol varianti tasdiqlanganda ishlatilgan savol versiyasi saqlanadi. Har urinishdagi javob tegishli variant savoliga bog‘lanadi. Natija tuzatilsa yangi revision yaratiladi. AI bahosi mezon va izohga bog‘lanadi. Noaniq baho qayta ko‘rib chiqiladi.

Apellyatsiya muddati 7 kun. Individual imtihon to‘lovi alohida yozuv bilan yuritiladi. Platforma xatosi tasdiqlansa qaytarish qarori qayd etiladi.

## Ochiq
Qayta topshirish soni va natijalar orasida qaysi biri yakuniy bo‘lishi keyin belgilanadi.
