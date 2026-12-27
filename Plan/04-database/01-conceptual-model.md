# Ma’lumotlar bazasi rejasi

Bu konseptual model. Jadvallarning yakuniy nomlari, turlari va cheklovlari modul qoidalari tasdiqlangach belgilanadi.

## Asosiy obyektlar
| Obyekt | Nima saqlanadi |
|---|---|
| School | Maktab profili va holati |
| SchoolApplication | Platformaga ulanish arizasi |
| Person | Platformadagi shaxsning yagona profili |
| SchoolMembership | Shaxsning maktab bilan bog‘lanishi va roli |
| StudentProfile | O‘quvchining akademik tarixi bilan bog‘liq profil |
| AcademicYear | O‘quv yili |
| PolicyVersion | Shu yilga tegishli akademik qoidalar |
| GradeLevel | 1–11-sinf darajasi |
| ClassGroup | Maktabdagi sinf guruhi |
| Subject | Fan |
| CurriculumTopic | Mavzu va dasturdagi o‘rni |
| AdmissionQuota | Maktab va sinf bo‘yicha qabul o‘rinlari |
| AdmissionApplication | Nomzodning maktabga arizasi |
| Assessment | Nazorat turi va sanasi |
| ExamAttempt | O‘quvchining imtihon topshirishi |
| Answer | Topshiriqqa javob |
| AssessmentResult | Baho va hisoblash asoslari |
| CreditEntry | Credit qo‘shilishi yoki tuzatilishi |
| Appeal | E’tiroz va ko‘rib chiqish natijasi |

## Bog‘lanishlar
- School bir nechta ClassGroup ga ega.
- Person turli davrlarda turli maktablarga bog‘lanishi mumkin.
- StudentProfile maktab almashganda davom etadi.
- AcademicYear tegishli PolicyVersion bilan bog‘lanadi.
- ExamAttempt o‘quvchi va Assessment ga tegishli.
- AssessmentResult topshirish va qoida versiyasiga bog‘lanadi.
- CreditEntry natija yoki tuzatish sababiga bog‘lanadi.

## Keyingi ish
Har obyektning maydonlari, birga-ko‘p bog‘lanishlari, tarix yuritish va takroriy yozuvlarni aniqlash qoidalari alohida ishlab chiqiladi. Reyting natijalar asosida hisoblanishi yoki davriy saqlanishi keyin tanlanadi.
