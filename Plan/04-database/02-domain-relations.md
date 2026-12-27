# Domenlar va bog‘lanishlar

## Asosiy model
School — maktab. Person — yagona shaxs profili. SchoolMembership shaxsning maktab bilan davrga bog‘liq aloqasini ifodalaydi. StudentEnrollment o‘quvchining qaysi maktab va o‘quv yilida o‘qishini saqlaydi.

## Akademik bog‘lanishlar
- School → ClassGroup: bitta maktabda ko‘p sinf guruhi.
- AcademicYear → Quarter: o‘quv yilida choraklar.
- Subject + GradeLevel + PolicyVersion → CurriculumUnit → Topic → LearningObjective.
- ClassGroup → Enrollment: sinf guruhiga biriktirishlar.
- TeacherAssignment → Teacher + Subject + ClassGroup: o‘qituvchi taqsimoti.
- Lesson → ClassGroup yoki SubjectGroup + TeacherAssignment + vaqt.

## Baholash bog‘lanishlari
- Assessment → fan, sinf, chorak va qoida versiyasi.
- ExamAttempt → o‘quvchi va Assessment.
- Answer → ExamAttempt va savol versiyasi.
- AssessmentResult → topshirish, mezon versiyasi va ball.
- CreditEntry → natija, hisoblash qoidasi va o‘zgarish miqdori.
- Appeal → natija va ko‘rib chiqish qarorlari.

## Qabul
AdmissionQuota maktab, sinf va yilga bog‘lanadi. AdmissionApplication nomzod va kvotaga tegishli. Bitta nomzod bir nechta maktabga ariza yuborishi mumkin. AdmissionOffer ariza va taklif muddatiga bog‘lanadi.

## Tekshiriladigan qoidalar
Bir natija uchun credit ikki marta yozilmasligi kerak. O‘quvchi ko‘chirilganda oldingi o‘qish davri saqlanadi. Bahoni tuzatish eski va yangi natijaga bog‘lanadi. Yakuniy jadval nomlari va maydon turlari hali tasdiqlanmagan.
