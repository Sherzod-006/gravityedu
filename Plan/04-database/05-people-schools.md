# Shaxslar va maktablar

## Jadvallar
| Jadval | Asosiy maydonlar |
|---|---|
| Person | id UUID, fullName text, birthDate date nullable |
| School | id UUID, name text, region text, address text, status text |
| SchoolApplication | id UUID, schoolId nullable, representativeId, status, submittedAt |
| SchoolMembership | id UUID, schoolId, personId, roleCode, startsOn, endsOn nullable, status |
| RoleRequest | id UUID, personId, schoolId, roleCode, status, reviewedById nullable, decisionReason nullable |
| StudentProfile | id UUID, personId unique, levelId nullable |
| GuardianLink | id UUID, guardianPersonId, studentId, relationship, status, startsOn, endsOn nullable |
| SchoolDocument | id UUID, schoolApplicationId, documentType, fileReference, submittedAt |

## Bog‘lanishlar
Person bir nechta SchoolMembership yozuviga ega bo‘lishi mumkin. Har bir rol maktab va davr bilan bog‘lanadi. StudentProfile yagona shaxsga bog‘lanadi. GuardianLink bir o‘quvchiga bir nechta tasdiqlangan vasiy bog‘lash imkonini beradi.

## Qoidalar
Bir xil shaxsning takroriy profili aniqlansa, mas’ul ko‘rib chiqadi. Rol so‘rovi tasdiqlanganda tegishli a’zolik yaratiladi. Rad sababi va qayta murojaat tarixi saqlanadi. Maktab almashishi Person tarixini o‘zgartirmaydi.
