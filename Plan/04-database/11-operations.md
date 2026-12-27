# Maktab operatsiyalari

| Jadval | Maydonlar |
|---|---|
| AttendanceRecord | id UUID, lessonId, studentId, status, reason nullable, recordedAt |
| Assignment | id UUID, lessonId, title, dueAt, maxScore numeric, rubric jsonb |
| Submission | id UUID, assignmentId, studentId, submittedAt, content jsonb |
| SubmissionResult | id UUID, submissionId, revision int, score numeric, reason |
| SubjectGroup | id UUID, schoolId, academicYearId, subjectId, name |
| GroupMembership | id UUID, groupId, studentId, startsOn, endsOn nullable |
| LeaveRequest | id UUID, membershipId, startsOn, endsOn, status, substituteAssignmentId nullable |
| SchoolContract | id UUID, schoolId, studentId, periodStart, periodEnd, amount numeric, currency |
| ContractPayment | id UUID, contractId, amount numeric, paidAt |

Davomat bir dars va o‘quvchi uchun bitta joriy holatga ega. Tuzatishlar tarixda qayd etiladi. Topshiriq natijasi credit hisobiga faqat yakunlangach uzatiladi. Shartnoma to‘lovlari maktabning GravityEdu obunasidan alohida yuritiladi.
