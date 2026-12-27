# Model cheklovlari va amallar

## Yagonalik
| Model | Kalit |
|---|---|
| StudentProfile | personId |
| GradeLevel | number |
| ClassGroup | schoolId, academicYearId, gradeLevelId, name |
| Quarter | academicYearId, number |
| PolicyVersion | academicYearId, version |
| VariantQuestion | variantId, position |
| Answer | attemptId, variantQuestionId |
| AssessmentResult | attemptId, revision |
| SubmissionResult | submissionId, revision |
| AttendanceRecord | lessonId, studentId |
| ConversationMember | conversationId, personId |

## Bog‘lanish tekshiruvi
ClassGroup va StudentEnrollment maktabi hamda yili mos bo‘ladi. TeacherAssignment maktabi sinf maktabiga mos bo‘ladi. Answer savoli aynan urinish variantiga tegishli. Ball 0 va maksimal ball oralig‘ida bo‘ladi.

CreditEntry uchun assessmentResultId yoki submissionResultId dan aynan bittasi beriladi. Tuzatish reversesId orqali oldingi yozuvga bog‘lanadi. Natija versiyasi bo‘yicha credit ikki marta hisoblanmaydi.

Appeal uchun assessmentResultId, submissionResultId yoki admissionApplicationId dan aynan bittasi beriladi. API dagi targetType va targetId tegishli maydonga moslanadi.

## Birgalikda bajarish
Qabul taklifi yaratilganda band joylar va amaldagi takliflar bir hisobda tekshiriladi. Yakuniy natija va credit yozuvi izchil saqlanadi. Reyting yangilanishi qayta bajarilishi mumkin va natijani ikki marta sanamaydi.

## Tarix
Tuzatishlar dastlabki natija va sababga bog‘lanadi. Saqlash muddatlari va o‘chirish oqibatlari mahalliy talablar bilan tasdiqlanadi.
