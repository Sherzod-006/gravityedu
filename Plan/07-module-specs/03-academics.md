# Akademik tuzilma

## Ma’lumotlar
AcademicYear, PolicyVersion, Quarter, Subject, CurriculumUnit, ClassGroup, StudentEnrollment, TeacherAssignment. Maydonlar va bog‘lanishlar 04-database hujjatlarida berilgan. Yakuniy sxema yozilishidan oldin ularning mosligi tekshiriladi.

## Backend
CurriculumService, ClassGroupService, EnrollmentService. NestJS controller kiruvchi amalni qabul qiladi. Service jarayonni yuritadi. Prisma orqali tegishli yozuvlar o‘qiladi va saqlanadi.

## Jarayon
Yil → dastur → sinf → biriktirish.

## API taklifi
GET /academic-years; POST /class-groups.

Har amal uchun kiruvchi maydonlar va natija 05-code API hujjatlarida aniqlashtiriladi. Noto‘g‘ri holatda tushunarli sabab qaytariladi.

## Frontend
React sahifasida ro‘yxat, tafsilot va tegishli amal formasi bo‘ladi. Yuklanish, bo‘sh ro‘yxat, xato va muvaffaqiyat holatlari ko‘rsatiladi. Modulga tegishli komponentlar feature papkasida yuritiladi.

## Qabul sinovi
Sinf boshqa maktab yiliga biriktirilmaydi. Ko‘chirish oldingi tarixni saqlaydi.

## Holat
Texnik loyiha taklifi. Kod, sxema va ishlaydigan API hali yaratilmagan.
