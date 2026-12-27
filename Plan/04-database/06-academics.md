# Akademik tuzilma

| Jadval | Asosiy maydonlar |
|---|---|
| AcademicYear | id UUID, name text, startsOn date, endsOn date |
| PolicyVersion | id UUID, academicYearId, version text, status, publishedAt nullable |
| Quarter | id UUID, academicYearId, number int, startsOn, endsOn |
| GradeLevel | id UUID, number int |
| Subject | id UUID, name text, type text, schoolId nullable |
| CurriculumUnit | id UUID, policyVersionId, gradeLevelId, subjectId, quarterId, title, position int |
| Topic | id UUID, unitId, title, position int |
| LearningObjective | id UUID, topicId, description text |
| ClassGroup | id UUID, schoolId, academicYearId, gradeLevelId, name, capacity int |
| StudentEnrollment | id UUID, studentId, schoolId, academicYearId, classGroupId nullable, startsOn, endsOn nullable, status |
| TeacherAssignment | id UUID, membershipId, classGroupId, subjectId, startsOn, endsOn nullable |
| Lesson | id UUID, assignmentId, startsAt, endsAt, room text nullable, topicId nullable |

## Qoidalar
GradeLevel 1–11 darajani bildiradi. ClassGroup maktab va o‘quv yiliga tegishli. Enrollment davrlari sinf tarixini saqlaydi. O‘quvchi boshqa maktabga o‘tganda yangi davr yaratiladi. ClassGroup sig‘imi va yil mosligi tekshiriladi.

Qo‘shimcha fanlar maktabga bog‘lanadi. Majburiy fanlar markaziy dasturga tegishli. Fan guruhlari uchun SubjectGroup va GroupMembership jadvallari qo‘shiladi.
