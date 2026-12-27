# Shaxslar va rollar

## Ma’lumotlar
Person, StudentProfile, SchoolMembership, RoleRequest, GuardianLink. Maydonlar va bog‘lanishlar 04-database hujjatlarida berilgan. Yakuniy sxema yozilishidan oldin ularning mosligi tekshiriladi.

## Backend
PeopleService, RoleRequestService, GuardianLinkService. NestJS controller kiruvchi amalni qabul qiladi. Service jarayonni yuritadi. Prisma orqali tegishli yozuvlar o‘qiladi va saqlanadi.

## Jarayon
Rol so‘rovi → tekshiruv → tasdiq → kabinet.

## API taklifi
POST /role-requests; GET /role-requests/:id.

Har amal uchun kiruvchi maydonlar va natija 05-code API hujjatlarida aniqlashtiriladi. Noto‘g‘ri holatda tushunarli sabab qaytariladi.

## Frontend
React sahifasida ro‘yxat, tafsilot va tegishli amal formasi bo‘ladi. Yuklanish, bo‘sh ro‘yxat, xato va muvaffaqiyat holatlari ko‘rsatiladi. Modulga tegishli komponentlar feature papkasida yuritiladi.

## Qabul sinovi
Bitta shaxs ikki maktabda turli rolga ega bo‘la oladi. Rad sababi saqlanadi.

## Holat
Texnik loyiha taklifi. Kod, sxema va ishlaydigan API hali yaratilmagan.
