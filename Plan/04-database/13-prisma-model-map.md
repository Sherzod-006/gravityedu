# Prisma model xaritasi

Bu implementatsiya uchun model xaritasi. Haqiqiy schema.prisma fayliga o‘zgartirish kiritilmagan.

## Bog‘lanishlar
| Model | Bog‘lanish | Turi |
|---|---|---|
| Person | StudentProfile | 1:0..1 |
| Person | SchoolMembership | 1:N |
| StudentProfile | GuardianLink | 1:N |
| School | ClassGroup | 1:N |
| AcademicYear | Quarter | 1:N |
| ClassGroup | StudentEnrollment | 1:N |
| Assessment | ExamVariant | 1:N |
| ExamVariant | VariantQuestion | 1:N |
| ExamAttempt | Answer | 1:N |
| ExamAttempt | AssessmentResult | 1:N |
| AssessmentResult | CreditEntry | 1:N |
| AssessmentResult | Appeal | 1:N |
| AdmissionQuota | AdmissionApplication | 1:N |
| AdmissionApplication | AdmissionOffer | 1:N |
| Subscription | Invoice | 1:N |
| Invoice | Payment | 1:N |
| Conversation | Message | 1:N |

## Nomi va doirasi
- Model nomlari birlik shaklida PascalCase.
- Maydonlar camelCase.
- Har modelda UUID identifikator.
- Maktabga tegishli yozuvlarda maktab va o‘quv yili bog‘lanishi ko‘rsatiladi.
- Global fan bilan maktabning qo‘shimcha fani type va schoolId orqali ajratiladi.

## Yagonalik takliflari
- StudentProfile.personId yagona.
- GradeLevel.number yagona.
- ClassGroup uchun schoolId + academicYearId + gradeLevelId + name yagona.
- Answer uchun attemptId + variantQuestionId yagona.
- AssessmentResult uchun attemptId + revision yagona.
- CreditEntry uchun manba natija versiyasi va hisoblash turi takrorlanmaydi.

## Tekshirish
Bog‘lanishlarning maktab va yilga mosligi, sig‘im, kvota hamda hisoblash chegaralari xizmat darajasida tekshiriladi. Prisma va PostgreSQL imkoniyatlariga mos aniq cheklovlar sxema yozilganda belgilanadi.
