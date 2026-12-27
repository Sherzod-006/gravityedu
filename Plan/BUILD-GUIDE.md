# GravityEdu — Build Guide

## Ushbu fayl nima uchun
GravityEdu ustida ishlayotgan dasturchi yoki AI agent avval shu faylni o‘qiydi. U rejalarning xaritasi va ishlab chiqish ketma-ketligini beradi. Batafsil qarorlar tegishli Plan hujjatlaridan olinadi.

## Ishni boshlash
1. Foydalanuvchining joriy topshirig‘i va loyiha ichidagi tegishli ko‘rsatmalarni o‘qish.
2. Plan/01-foundation/ ichidan kelishilgan akademik qarorlarni o‘qish.
3. Plan/06-roadmap/09-decision-register.md va 06-readiness.md dan ochiq qarorlarni aniqlash.
4. Quyidagi bosqich bo‘yicha tegishli mahsulot, baza, API va dizayn hujjatlarini o‘qish.
5. Code/ ichidagi mavjud tuzilma va package.json fayllarini tekshirish. Mavjud o‘zgarishlarni saqlash.
6. Faqat foydalanuvchi dasturlashga ruxsat bergan bo‘lsa Code/ ichida ish boshlash.

## Loyiha tuzilishi
| Joy | Vazifa |
|---|---|
| Code/backend | NestJS, TypeScript, PostgreSQL, Prisma 7 |
| Code/frontend | React, JSX, Vite |
| Plan/01-foundation | Mahsulot va akademik qarorlar |
| Plan/02-product | Ochiq platforma va qabul |
| Plan/03-platform-administration | Platforma boshqaruvi |
| Plan/04-school-workspace | Maktab ichki jarayonlari |
| Plan/04-database | Model va bog‘lanishlar izohi |
| Plan/05-code | Backend, frontend va API |
| Plan/06-roadmap | Bosqichlar va qabul mezonlari |
| Plan/07-module-specs | Modul xaritasi |
| Plan/08-contracts | API va ekran misollari |
| Plan/09-pilot-spec | Birinchi pilot doirasi |
| Plan/10-module-detail | 13 modulning texnik loyihalari |
| Plan/11-technical-spec | models.json, api.json, cheklovlar, UI va tekshiruv |
| Plan/12-design-system | Apple HIG dan ilhomlangan responsive web dizayn |

## Hujjatlarni talqin qilish
- Kelishilgan biznes qarorlari 01-foundation ichida.
- Texnik model va API uchun 11-technical-spec asosiy ishchi loyiha. 04-database va 05-code izoh va misollarni beradi.
- Ekranlar uchun 12-design-system va 11-technical-spec/ui-map.md birga o‘qiladi.
- Raqamli demo qiymatlar tasdiqlangan akademik me’yor hisoblanmaydi.
- Hujjatlar orasida zidlik chiqsa, tasdiqlangan qarorni saqlash, tafovutni qayd etish va ta’sir qiluvchi muhim masalani foydalanuvchi bilan kelishish.
- models.json va api.json ishlaydigan Prisma yoki OpenAPI sxemasi sifatida tekshirilmagan.

## Build ketma-ketligi

### 1. Texnik poydevor
O‘qish: 05-code/10-stack-compatibility.md, 04-database/04-schema-conventions.md, 11-technical-spec/models.json.
Mavjud NestJS, React/Vite va Prisma sozlamalariga mos dastur poydevorini tayyorlash. Prisma 7 PostgreSQL adapteri va client yaratish tartibini tekshirish.
Natija: backend va frontend yig‘iladi, sinov bazasi bilan asosiy ulanish ishlaydi.

### 2. Dizayn poydevori
O‘qish: 12-design-system/ va 11-technical-spec/ui-map.md.
Rang, shrift, layout, navigatsiya, forma, jadval va holat komponentlarini yaratish. Telefon, planshet, desktop, klaviatura va zoom ko‘rinishlarini tekshirish.
Natija: qayta ishlatiladigan komponentlar mavjud.

### 3. Maktab va shaxslar
O‘qish: 02-product/07-school-registration.md, 03-platform-administration/04-school-onboarding-review.md, 03-platform-administration/05-user-role-requests.md.
Maktab arizasi, tasdiq, shaxs profili, rol so‘rovi va kabinet tanlashni qurish.
Natija: bitta xususiy maktab ulanadi va mas’ul rollar tasdiqlanadi.

### 4. Public Platform
O‘qish: 02-product/02-homepage-and-onboarding.md, 03-school-catalog.md, 04-school-profile.md.
Bosh sahifa, katalog, profil, qabul e’lonlari va taqvimni API bilan bog‘lash.
Natija: mehmon maktabni topib profil va qabul shartlarini ko‘ra oladi.

### 5. School Workspace
O‘qish: 04-school-workspace/01-overview.md va 02–07 hujjatlar, 09-pilot-spec/.
Xodim, o‘quvchi, vasiy, sinf, guruh, jadval va davomatni amalga oshirish.
Natija: o‘qituvchi davomatni qayd etadi, ota-ona farzandining holatini ko‘radi.

### 6. Akademik reja va topshiriqlar
O‘qish: 04-school-workspace/08-academic-planning.md, 11-assignments-homework.md, 01-foundation/04-assessment-and-ties.md.
Dastur, chorak, mavzu, dars rejasi va topshiriqlarni bog‘lash.
Natija: topshiriq javobi va bahosi tarixda saqlanadi.

### 7. Imtihon va baholash
O‘qish: 03-platform-administration/07-exam-calendar-management.md, 08-assessment-super-agent-management.md, 08-contracts/02-assessments.md.
Markaziy savollar banki, variantlar, sessiya, kompyuter va Super Agent baholashi hamda qayta tekshiruvni qurish.
Natija: yakuniy natija mezonlar va qoida versiyasiga bog‘langan.

### 8. Credit, level va reyting
O‘qish: 01-foundation/08-level-rules.md, 09-credit-level-parameters.md, 04-database/11-credit-calculation.md.
Yakuniy bahodan credit hisoblash, tuzatish farqi, majburiy bosqichlar va reytingni bog‘lash.
Natija: takroriy amal creditni ko‘paytirmaydi. Tasdiqlanmagan chegaralar demo sifatida qoladi.

### 9. Qabul va apellyatsiya
O‘qish: 02-product/06-student-admission.md, 03-platform-administration/10-admissions-oversight.md, 11-appeals-management.md.
Ariza, kvota, umumiy imtihon natijasi, reyting, taklif, kutish va e’tirozni qurish.
Natija: kvota oshmaydi, apellyatsiya qarori tarixda saqlanadi.

### 10. Moliya va aloqa
O‘qish: 03-platform-administration/14-billing-subscriptions.md, 12-posts-partners-management.md, 13-support-management.md, 15-platform-reports.md.
Obuna, hisob, maktab kontrakti, post, chat, yordam va PDF hisobotlarni bog‘lash.
Natija: hisob-kitob, xabar va hisobotlar tegishli davrga bog‘lanadi.

### 11. Pilot
O‘qish: 06-roadmap/08-pilot-acceptance.md, 10-verification-matrix.md, 11-technical-spec/deployment.md.
Sintetik ma’lumot bilan sinov, keyin bitta xususiy maktabda kelishilgan pilot. Natijaga qarab kengaytirish.

## Har modul uchun ish tartibi
1. Tegishli mahsulot qarori va ochiq masalalarni aniqlash.
2. Database maydonlari va bog‘lanishlarini tekshirish, sxema o‘zgarishini rejalash.
3. NestJS servis va API shartnomasini ishlab chiqish.
4. React ekranlari, forma va holatlarni ulash.
5. Unit, integration va end-to-end sinovlarini qo‘shish.
6. Backend build, frontend build va tegishli testlarni bajarish.
7. Natija, qolgan muammo va o‘zgargan hujjatlarni qayd etish.

## Tekshirish buyruqlari
Mavjud package.json skriptlarini tekshirib, tegishli papkada bajarish:
- Code/backend — npm run build, npm test, npm run test:e2e, npm run lint
- Code/frontend — npm run build, npm run lint

Buyruqlarni bajarishdan oldin loyiha muhiti va test ma’lumotlar bazasi tayyorligini tekshirish. Migratsiyalarni amaliy bazaga qo‘llash alohida tasdiq talab qiladi.

## Muhim ochiq qarorlar
- Akademik minimal ball va credit/level chegaralari ekspert tasdig‘ini kutadi.
- Obuna narxlari va chegirma bosqichlarini mahsulot egasi belgilaydi.
- Davlat test tashkiloti bilan hamkorlik rasmiy kelishuvga bog‘liq.
- O‘zbekiston ta’lim talablariga yakuniy muvofiqlik mahalliy mutaxassis bilan tekshiriladi.
- AI bahosi noaniq bo‘lsa qayta tekshiriladi. Demo qiymatlar real o‘quvchi qarorlariga qo‘llanmaydi.

## Yakunlash hisobi
Har bosqich uchun bajarilgan fayllar, test natijalari va qolgan masalalarni qayd etish. Test bajarilmagan bo‘lsa, uni o‘tdi deb belgilamaslik. Keyingi bosqichga o‘tishda bog‘liqliklarni tekshirish.
