# Model xaritasini to‘ldirish

## Qo‘shimcha obyektlar
| Model | Muhim maydonlar va bog‘lanish |
|---|---|
| Assignment | lessonId, title, dueAt, maxScore, rubric |
| Submission | assignmentId, studentId, submittedAt, content |
| SubmissionResult | submissionId, revision, score, ruleVersionId |
| AttendanceRecord | lessonId, studentId, status, recordedAt |
| SubjectGroup | schoolId, academicYearId, subjectId, name |
| GroupMembership | groupId, studentId, startsOn, endsOn |
| PostMedia | postId, fileReference, position |
| PostReview | postId, reviewerId, decision, reason |
| Message | conversationId, senderId, body, sentAt |
| SupportTicket | conversationId, priority, assigneeId, status |
| ReportSchedule | ownerId, template, cadence, nextRunAt |
| SchoolContract | schoolId, studentId, periodStart, periodEnd, amount, currency |
| ContractPayment | contractId, amount, paidAt |

## Muhim bog‘lanishlar
SubmissionResult ham CreditEntry manbasi bo‘lishi mumkin. Shu sabab CreditEntry manbasi turini va tegishli natija identifikatorini ifodalash kerak. Bitta manba uchun bir xil qoida ikki marta qo‘llanmaydi.

Davomatda lessonId + studentId juftligi joriy yozuv uchun yagona. Tuzatishlar tarixda saqlanadi. Baholash yozuvlari versiyalanadi.

## Yakuniy sxemadan oldin
Maydonlarning nullable holati, munosabatlar va o‘chirish oqibatlari har model uchun belgilanadi. Ma’lumotni saqlash muddatlari mahalliy talablar asosida tasdiqlanadi.
