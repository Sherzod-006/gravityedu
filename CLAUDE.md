# GravityEdu — Claude uchun ko‘rsatma

GravityEdu ko‘p maktabli (multi-school) ta’lim platformasi: ochiq katalog, platforma boshqaruvi va har maktab uchun ish maydoni. Bu fayl texnik stack, arxitektura va dizayn qoidalarini beradi. Biznes tafsilotlari `Plan/` ichida, kerak bo‘lganda o‘sha yerdan o‘qiladi.

**[Taklif]** belgisi — `Plan/` da yo‘q, shu fayl uchun tanlangan standart yechim. Qolgan qoidalar `Plan/` dan olingan.

## 1. Ish tartibi

- `Code/` ichida faqat foydalanuvchi dasturlashni so‘raganda ishla. Mavjud o‘zgarishlarni saqla.
- Ishdan oldin `package.json`, lock fayl va mavjud tuzilmani o‘qi. Mavjud uslub ushbu fayldagi papka misollaridan ustun.
- Modulni to‘liq kesim (vertical slice) qilib qur: sxema → servis → API → ekran → test. Keyingi modulga foydalanuvchi aytganda o‘t.
- `Plan/` da "Ochiq" yoki "demo" deb belgilangan qiymatni kodga qat’iy yozma. Uni versiyalangan sozlama qilib saqla.
- Hujjatlar zid bo‘lsa: foydalanuvchining so‘nggi qarori va `QARORLAR.md` → `01-foundation` (kelishilgan qaror) → `11-technical-spec` → qolganlari. Muhim ziddiyatni foydalanuvchiga ayt.
- Migratsiyani amaliy (production) bazaga faqat alohida tasdiq bilan qo‘lla.
- Bajarilmagan testni "o‘tdi" dema. Yakunda nima bajarilgani, test natijasi va qolgan masalalarni yoz.

### Jonli ishlash rejimi

Avval texnik va dizayn poydevori quriladi. Keyin foydalanuvchi ilovani brauzerda ko‘rib, funksiya va logikani bitta-bitta aytadi, sen qurasan va moslashtirasan.

1. **Faqat aytilganini qur.** Poydevordan keyin navbatdagi modulni o‘zing boshlama. Kerak bo‘lsa bitta keyingi qadamni taklif qil.
2. **Tushunganingni ayt.** Ish boshida 1–3 jumlada nima o‘zgarishini yoz. Kichik va qaytarsa bo‘ladigan ishni darhol boshla. Baza tuzilmasi, mavjud ma’lumot yoki boshqa modul logikasi o‘zgarsa, avval tasdiq ol.
3. **Savol kam bo‘lsin.** Logikani o‘zgartiradigan noaniqlikni so‘ra, mayda tafsilotda oqilona variant tanlab, qaysi ekanini ayt.
4. **Plan bilan solishtir.** Aytilgan narsa `Plan/` ga zid bo‘lsa, farqni bir jumlada ayt. Foydalanuvchi tasdiqlasa, uning so‘nggi qarori ustun.
5. **Bog‘liqlikni tekshir.** So‘ralgan funksiya hali yo‘q modulga tayansa, buni ayt va eng kichik kerakli qismini taklif qil.
6. **Ko‘rsatib tur.** Dev serverlar ishlab tursin, sinov ma’lumoti (seed) tayyor bo‘lsin. Ish tugagach qaysi sahifani ochish va nimani bosib ko‘rishni yoz.
7. **Mavjudini buzma.** Har o‘zgarishdan keyin build va tegishli testlarni yurit. Yangi logikaga test qo‘sh.
8. **Qarorni yoz.** Har yangi yoki o‘zgargan logikani `Plan/QARORLAR.md` ga sana bilan bir-ikki qatorda qo‘sh. Yangi sessiyada avval shu faylni o‘qi.
9. **Saqlab bor.** Foydalanuvchi natijani ma’qullagach, commit qilishni taklif qil.

### Qaysi faylni qachon o‘qish

Yo‘llar `Plan/` papkasiga nisbatan.

| Ish | Fayl |
|---|---|
| Model yoki migratsiya | `11-technical-spec/models.json`, `constraints.md`, `04-database/04-schema-conventions.md` |
| Endpoint | `11-technical-spec/api.json`, `08-contracts/13-contract-rules.md` va tegishli kontrakt |
| Ekran | `12-design-system/`, `11-technical-spec/ui-map.md`, `08-contracts/04-screen-states.md` |
| Bitta modul | `10-module-detail/<modul>.md` |
| Suhbatda qabul qilingan qarorlar | `QARORLAR.md` (birinchi qarorda yaratiladi) |
| Ochiq qarorlar | `06-roadmap/09-decision-register.md` |

`models.json` va `api.json` — loyiha tavsifi. Ular tayyor Prisma yoki OpenAPI sxemasi emas.

## 2. Stack

| Qism | Texnologiya |
|---|---|
| Backend | NestJS 12, TypeScript 6, ESM (`nodenext`) |
| Baza | PostgreSQL, Prisma 7 |
| Frontend | React, Vite, **JSX** (TypeScript emas) |
| Backend test | Vitest, Supertest |
| Lint | OXLint |

- **Major versiyani saqla.** npm’dagi `latest` Prisma va TypeScript uchun rejadagidan yangi major beradi, shuning uchun versiyani aniq yoz: `prisma@7 @prisma/client@7 @prisma/adapter-pg@7`, `typescript@6`.
- Prisma 7 PostgreSQL uchun driver adapter talab qiladi. `@prisma/adapter-pg` va `pg` o‘rnatilgan, ulanish faqat `src/prisma/prisma.service.ts` orqali.
- Prisma generatori `prisma-client`, output `../generated/prisma`. Generatsiya qilingan kodni qo‘lda o‘zgartirma.
- Konfiguratsiya `prisma7.config.ts` nomli. Bu standart nom emas, CLI buyruqlariga `--config prisma7.config.ts` ber.
- Backendda nisbiy importlar `.js` bilan tugaydi: `import { SchoolsService } from './schools.service.js'`.

Frontend kutubxonalari (foydalanuvchi tasdiqlagan, o‘rnatilgan). Yangi kutubxona qo‘shishdan oldin tasdiq ol:

| Ehtiyoj | Kutubxona |
|---|---|
| Routing | React Router |
| Server ma’lumoti | TanStack Query |
| Forma va validatsiya | React Hook Form + Zod |
| Stil | CSS Modules + CSS o‘zgaruvchilari |
| Test | Vitest + Testing Library, E2E uchun Playwright (o‘rnatilgan Chrome bilan) va axe |

### Buyruqlar

```bash
# Loyiha ildizi: mahalliy PostgreSQL
docker compose up -d --wait
# Code/backend (.env ni .env.example dan yarating)
npm run start:dev     # http://localhost:3000
npm run db:migrate    # ishchi (mahalliy) bazaga yangi migratsiya
npm run db:seed -- email@example.com [ROL]   # sinov maktabi va unga a’zolik
npm run db:seed -- --demo     # diagrammalar uchun o‘ylab topilgan odamlar, `--clear-demo` o‘chiradi
npm run build && npm run lint && npm test && npm run test:e2e
# Code/frontend
npm run dev           # http://localhost:5173, /api/* backendga uzatiladi
npm run build && npm run lint && npm test && npm run test:e2e
```

`test:e2e` test bazasini (`TEST_DATABASE_URL`, nomi `_test` bilan tugaydi) o‘zi yaratadi va migratsiyalarni qo‘llaydi. PostgreSQL ishlab turishi kerak.

## 3. Backend arxitekturasi

Modulli monolit: bitta NestJS ilova, biznes sohasi bo‘yicha modullar.

```text
Code/backend/
├── prisma/schema.prisma
└── src/
    ├── common/        # errors/, validation/, pagination/
    ├── config/        # muhit o‘zgaruvchilarini tekshirish
    ├── health/        # GET /health
    ├── prisma/        # yagona PrismaService
    └── modules/
        ├── schools/  people/  academics/
        ├── scheduling/  attendance/  assignments/
        ├── assessments/  credits/  rankings/
        ├── admissions/  appeals/  billing/
        └── communications/  reporting/
```

**Qatlamlar**
- Controller — so‘rovni qabul qiladi, DTO’ni tekshiradi, javob qaytaradi. Biznes qoida yozilmaydi.
- Service — jarayon, holat o‘tishlari va tranzaksiya chegarasi.
- Repository yoki Prisma — o‘qish va saqlash.
- DTO — kirish va chiqish shakli. Prisma modelini to‘g‘ridan-to‘g‘ri qaytarma.

**Modul chegarasi**
- Modul boshqa modul jadvaliga bevosita yozmaydi, uning eksport qilingan servisini chaqiradi.
- Asosiy zanjir: `assessments/assignments → credits → rankings`. `appeals` yangi natija versiyasini `assessments` yoki `assignments` orqali yaratadi.
- Aylanma bog‘liqlik chiqsa, `forwardRef` o‘rniga chegarani qayta ko‘rib chiq. **[Taklif]**

**Maktab izolyatsiyasi**
- Bir shaxs turli maktablarda turli rolga ega. Ruxsat `person + school + role` va faol `SchoolMembership` bo‘yicha tekshiriladi.
- Maktab endpointi `/schools/:schoolId/...` ko‘rinishida, `@UseGuards(SessionGuard, SchoolMemberGuard)` bilan. Rol va huquqlar `@CurrentMembership()` dan olinadi (`access.can`, `access.classes`, `access.students`).
- Klient yuborgan `schoolId` ga ishonma, har so‘rovda a’zolikni serverda tekshir. **[Taklif]**
- `Lesson`, `AttendanceRecord`, `Submission` kabi modellarda `schoolId` yo‘q. Maktabni bog‘lanish orqali aniqla va filtrla.
- Parent faqat tasdiqlangan `GuardianLink` dagi farzandini, Student faqat o‘zini ko‘radi.

## 4. Ma’lumotlar bazasi

- Model `PascalCase` birlikda, maydon `camelCase`. Har modelda UUID `id`, `createdAt`, `updatedAt`.
- Ball va credit `numeric(12,4)`, pul `numeric(18,2)` + `currency`. Hisobda `Decimal` ishlat, JS `number` emas.
- Vaqt `timestamptz` (UTC), kalendar sana `date`.
- Yagonalik kalitlari `constraints.md` dagi jadvaldan olinadi.
- Prisma ifodalay olmaydigan cheklovlarni migratsiyada SQL bilan yoz. Masalan, `CreditEntry` da ikki manbadan aynan bittasi to‘lgan bo‘lishi — `CHECK (num_nonnulls(...) = 1)`. **[Taklif]**
- Yakuniy baho, credit va davomat tarixini ustidan yozma yoki o‘chirma. Tuzatish yangi versiya yoki farq yozuvi bo‘ladi.
- Yakuniy natija va uning credit yozuvi bitta tranzaksiyada saqlanadi. Reyting alohida, qayta bajariladigan hisob.
- Qabul taklifi kvota qatorini qulflab (`SELECT … FOR UPDATE`) yaratiladi, parallel so‘rov o‘rindan oshmasin. **[Taklif]**

## 5. API

- JSON maydonlari `camelCase`, yo‘llar ko‘plikda va kebab-case: `/class-groups`, `/exam-attempts/:id/submit`.
- UUID, ISO 8601 UTC vaqt. Decimal va pul **string** bo‘lib yuriladi: `"16.0000"`.
- Ro‘yxat: `?limit&cursor` → `{ "items": [], "nextCursor": null }`.
- Kodlar: 200 o‘qish yoki amal, 201 yaratish, 202 uzoq ish (masalan, PDF — `reportId` va `status`), 400 noto‘g‘ri kirish, 404 topilmadi, 409 holat to‘qnashuvi.
- Rejada yo‘q, lekin zarur: 401 kirilmagan, 403 ruxsat yo‘q. **[Taklif]**
- Xato shakli:

```json
{ "code": "APPLICATION_WINDOW_CLOSED", "message": "Ariza topshirish muddati tugagan.", "fieldErrors": {} }
```

- Biznes xatosi uchun `AppException(status, code, message, fieldErrors)` tashla. `fieldErrors` qiymati — matnlar ro‘yxati: `{ "name": ["Nomini kiriting."] }`. DTO dekoratorlariga o‘zbekcha `message` yoz.
- Ro‘yxat uchun `ListQueryDto`, `pageArgs`, `toPage` ishlat, `orderBy` oxirida `id` bo‘lsin.
- Ariza, to‘lov, imtihon topshirish va credit hisoblash **idempotent**: takroriy so‘rov mavjud natijani qaytaradi.
- Enum qiymatlari hamma joyda `models.json` dagidek: `UNDER_REVIEW`. Kontrakt misollaridagi `UnderReview` shakli ishlatilmaydi. **[Taklif]**
- Shartnoma o‘zgarsa backend DTO, frontend API funksiyasi, ekran va testni birga yangila.

## 6. Frontend arxitekturasi

```text
Code/frontend/src/
├── app/            # routes.jsx, navigation.js, providers.jsx, layouts/
├── components/     # Button, Field, Table, Card, Dialog, SegmentedControl, Tabs, Avatar, Toast, StateView, Status, PageHeader
├── features/<modul>/
│   ├── pages/  ├── components/  └── api.js
├── lib/            # http.js (api, ApiError), texts.js, theme.js, format.js, cx.js
└── styles/         # tokens.css, base.css
```

- To‘rt hudud, har biri o‘z layoutida: **Public** (katalog, profil, taqvim), **Personal** (profil, rol so‘rovi, arizalar), **Platform** (boshqaruv), **School** (tanlangan maktab va rol kabineti).
- `/design` (faqat dev) umumiy komponentlar va holatlarini ko‘rsatadi. Yangi umumiy komponentni shu yerga ham qo‘sh.
- Diagrammalar `components/charts/` da qo‘lda chizilgan (kutubxonasiz): `ChartCard` ichida `LineChart`, `ColumnChart`, `DonutChart`, `BarList`. Ranglar faqat `--chart-1…5`, har guruhning rangi o‘zgarmas.
- Bo‘limni cheklash rol nomi bilan emas, huquq bilan: `navigation.js` da `permission`, backendda `@Allow(...)`. Yangi huquq `people/permissions.ts`, `lib/roles.js` va `features/schools/texts.js` ga qo‘shiladi, sinflar doirasi `membership.access` orqali tekshiriladi.
- Foydalanuvchi amalini bajargan har yangi endpoint `ActivityService.record(...)` ni chaqiradi, amal nomi `features/activity/texts.js` ga uch tilda qo‘shiladi. "Maktabda" chirog‘i — `Presence`.
- Modul qurilganda `routes.jsx` dagi `PendingPage` haqiqiy sahifaga almashtiriladi. Yangi sahifani `e2e/foundation.spec.js` dagi `PAGES` ga qo‘sh.
- `components/` biznes mantiqni bilmaydi. Feature boshqa feature’ning ichki fayllarini import qilmaydi.
- Tanlangan maktab URL’da tursin (`/school/:schoolId/...`), shunda havola va yangilash to‘g‘ri ishlaydi. **[Taklif]**
- Menyuni rolga qarab yashirish faqat qulaylik. Himoya backendda.
- Rolni `RoleBadges` bilan (belgi va nom), vaqtni `formatDateTime` bilan ko‘rsat.
- Decimal stringni ko‘rsatish uchun formatla, frontendda ball yoki credit hisoblama. **[Taklif]**
- Interfeys uch tilda: o‘zbek (standart), rus, ingliz. Komponentda matn yozma: umumiysi `lib/texts.js` (`useTexts`), modulniki `features/<modul>/texts.js`, menyu `navigation.js` da. Yangi server xato kodini `errors.codes` ga ruscha va inglizcha qo‘sh. `/design` faqat o‘zbekcha.

## 7. Dizayn tizimi

Yo‘nalish: Apple HIG’dan ilhomlangan aniq iyerarxiya, o‘qiluvchanlik va moslashuv, lekin GravityEdu’ning o‘z ko‘rinishi. Apple interfeysini nusxalama. Maqsad — WCAG 2.2 AA.

### Tokenlar

Tokenlar manbasi — `Code/frontend/src/styles/tokens.css`, quyida asosiylari. Komponentda xom rang yoki o‘lcham yozma, faqat token ishlat. **Brend ranglari hali tasdiqlanmagan**: quyidagi ranglar, radius va harakat qiymatlari vaqtinchalik **[Taklif]**. Matn va fon kontrasti ikkala mavzuda 4.5:1 dan yuqori ekani hisoblab tekshirilgan.

```css
:root {
  color-scheme: light dark;
  --background: #F5F6F8;  --surface: #FFFFFF;
  --text: #16191F;        --muted: #5B6472;
  --primary: #1F5FBF;     --on-primary: #FFFFFF;
  --success: #1B7A43;     --warning: #8F5600;   --danger: #B8302A;
  --border: #D5DAE1;      /* ajratuvchi chiziq */
  --border-control: #7C8696; /* input chegarasi, 3:1 */

  --space-1: 4px;  --space-2: 8px;  --space-3: 12px; --space-4: 16px;
  --space-5: 24px; --space-6: 32px; --space-7: 48px;

  --font: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  --text-caption: 0.875rem;  --text-body: 1rem;
  --text-section: 1.25rem;   --text-heading: 1.75rem;
  --text-display: clamp(2.25rem, 1.8rem + 2vw, 3rem);

  --radius-control: 8px;  --radius-card: 12px;
  --motion: 150ms ease-out;
}
/* Faylda `light-dark()` bilan yozilgan, profilda tanlangan mavzu `data-theme` orqali ustun. */
@media (prefers-color-scheme: dark) {
  :root {
    --background: #101318;  --surface: #1A1E25;
    --text: #ECEFF3;        --muted: #A3ACB9;
    --primary: #7FB0F5;     --on-primary: #0E1A2B;
    --success: #6CCB92;     --warning: #E5B05A;   --danger: #F2938C;
    --border: #2F3641;      --border-control: #7A8494;
  }
}
```

- Ma’nosi tushunarli amalda yozuv o‘rniga belgi afzal: `IconButton`, `label` majburiy. Asosiy va ma’nosi noaniq amalda matn qoladi.
- Shrift o‘lchami `rem` da, matnli blokka qat’iy balandlik berma.
- Maktab rangi faqat banner va aksentda. Tugma, holat ranglari va navigatsiya platformaniki bo‘lib qoladi.

### Layout

| Kenglik | Ko‘rinish |
|---|---|
| 320–599 | Bir ustun, yig‘iladigan menyu, jadval o‘rniga kartalar |
| 600–1023 | 1–2 ustun, ixcham navigatsiya |
| 1024–1439 | Sidebar + asosiy mazmun |
| 1440+ | Keng jadval, matn kengligi cheklangan |

Mobil ko‘rinishdan boshlab yoz **[Taklif]**. 320 px da sahifa gorizontal aylanmaydi, faqat keng jadval o‘z ichida aylanishi mumkin.

### Komponent holatlari

- Button: default, hover, focus, pressed, disabled, loading.
- Input: empty, focused, filled, error, disabled. Select: closed, open, selected, empty.
- Table: loading, data, empty, error, pagination.
- Dialog: ochilganda fokus ichiga o‘tadi, yopilganda boshlang‘ich elementga qaytadi.
- Toast: success, info, warning, error. Forma xatosini faqat toast bilan bildirma, maydon yonida ham yoz.

### Ekran andozalari

- **Har ekran:** yuklanish, bo‘sh, xato, muvaffaqiyat holati. Bo‘sh holat keyingi amalni aytadi ("Filtrni tozalash").
- **Dashboard:** sarlavhada maktab nomi va rol, so‘ng ko‘rsatkichlar, kutilayotgan ishlar, taqvim. Har rolning mazmuni boshqa.
- **Forma:** doimiy ko‘rinadigan yorliq, izoh, xato matni. Uzun ariza bosqichlarga bo‘linadi, qoralama holati ko‘rinadi. Saqlash xatosida qiymatlar yo‘qolmaydi, yuborish paytida tugma qayta bosilmaydi.
- **Jadval:** qidirish, filtr, saralash, sahifalash. Mobilda muhim ustunlar kartada, qolgani tafsilotda.
- **Imtihon:** qolgan vaqt, savol raqami, saqlanish holati. Yuborishdan oldin javobsiz savollar ko‘rsatiladi. Aloqa uzilsa saqlangan holat tiklanadi.
- **Bosh sahifa:** mobilda maktab qidiruvi va asosiy tugma birinchi ekranda.

### Accessibility

- Har amal klaviatura bilan ishlaydi, fokus ko‘rinadi. Avval semantik HTML, keyin ARIA.
- Holat faqat rang bilan berilmaydi, yonida matn yoki belgi bo‘ladi.
- Bosish maydoni kamida 24×24 px, sensorli ekranda 44×44 px. **[Taklif]**
- `prefers-reduced-motion` hurmat qilinadi. Muhim ma’lumot animatsiyani kutmaydi.
- Tekshirish: 320, 375, 768, 1024, 1440, 1920 px, 200% zoom, klaviatura, light va dark.

## 8. Biznes asoslari

Kodni noto‘g‘ri yo‘lga burmaslik uchun kerakli minimum:

1. **Yagona profil.** Shaxs platformada bitta. Maktab almashsa yangi enrollment ochiladi, akademik tarix davom etadi.
2. **Rol tasdiqlanadi.** Foydalanuvchi maktab va rol so‘raydi, mas’ul tasdiqlaydi, keyin kabinet ochiladi.
3. **Yagona standart.** Dastur, imtihon vaqti va savollar banki platformaniki. Maktab ularni o‘zgartirmaydi.
4. **Qoidalar versiyalanadi.** Natija o‘z `PolicyVersion` iga bog‘lanadi, yangi qoida eski natijani o‘zgartirmaydi.
5. **Credit faqat yakuniy natijadan** hisoblanadi, bir natija uchun bir marta. Tuzatishda faqat farq yoziladi.
6. **Qabul** kvota va reyting asosida, taklif soni o‘rindan oshmaydi.
7. **AI baholash** yordamchi: ball sababi saqlanadi, noaniq javob mutaxassisga boradi. Yuz ifodasi, hissiyot yoki ovoz ohangidan xulosa chiqarilmaydi.
8. **Shaxsiy baholar** ochiq sahifada ko‘rsatilmaydi.

## 9. Build ketma-ketligi

**Joriy yo‘nalish (foydalanuvchi qarori, 2026-12-27): avval bitta maktab.** Tizim daraxt bo‘ylab o‘sadi, har bo‘g‘in ishlab, foydalanuvchi ma’qullagach keyingisiga o‘tiladi:

1. O‘qituvchilar
2. Sinflar
3. O‘quvchilar
4. Butun maktab (jadval, davomat, topshiriq, baho va boshqalar)
5. Ko‘p maktabli platforma

Baza va API’da `schoolId` boshidan saqlanadi, shunda kengayishda ma’lumot ko‘chirilmaydi. Katalog, ulanish arizasi, platforma boshqaruvi va maktablararo reyting 5-bo‘g‘ingacha qurilmaydi. Quyidagi ro‘yxat to‘liq platformaning bog‘liqlik xaritasi bo‘lib qoladi.

Maqsad — to‘liq platforma. **Alohida pilot bosqichi yo‘q** (foydalanuvchi qarori). `Plan/` dagi pilot doirasi (`09-pilot-spec/`, `06-roadmap/08-pilot-acceptance.md`, BUILD-GUIDE 11-bosqich) ko‘lamni cheklamaydi. U yerdagi ekran, API va sinov misollaridan foydalanish mumkin.

1. Texnik poydevor: Prisma adapter, `PrismaService`, xato formati, test bazasi.
2. Dizayn poydevori: tokenlar, umumiy komponentlar, to‘rt layout.
3. Maktab va shaxslar: kirish, ulanish arizasi, rol so‘rovi, kabinet tanlash.
4. Public: bosh sahifa, katalog, maktab profili, taqvim.
5. School Workspace: xodim, o‘quvchi, vasiy, sinf, guruh, jadval, davomat.
6. Akademik reja va topshiriqlar.
7. Imtihon va baholash.
8. Credit, level va reyting.
9. Qabul va apellyatsiya.
10. Moliya, post, chat, yordam va hisobotlar.
11. Yakuniy tekshiruv: barcha asosiy oqimlar E2E, xavfsizlik, zaxiradan tiklash sinovi, ishga tushirish.

1 va 2-bosqich shu tartibda quriladi. 3-bosqichdan boshlab ro‘yxat bog‘liqlik xaritasi: navbatni foydalanuvchi belgilaydi, sen yetishmagan bog‘liqlikni aytasan. Boshlangan ishni 10-bo‘limdagi ro‘yxat bo‘yicha yakunla.

## 10. Modul tayyor deganda

- [ ] Migratsiya sinov bazasida o‘tdi, yagonalik cheklovlari bor
- [ ] Unit: formula va holat o‘tishlari. Integration: haqiqiy PostgreSQL bilan. E2E: asosiy oqim
- [ ] Takroriy yuborish, noto‘g‘ri kirish va begona maktab ma’lumotiga kirish urinishlari sinalgan
- [ ] Ekranning to‘rt holati, mobil ko‘rinish va klaviatura tekshirilgan
- [ ] Build va lint xatosiz
- [ ] Testlarda faqat sintetik ma’lumot

## 11. Rejadagi bo‘shliqlar — avval so‘ra

Bularni o‘zing hal qilib yuborma. Ish shu joyga yetganda variant taklif qilib, foydalanuvchidan so‘ra.

| Bo‘shliq | Nega muhim |
|---|---|
| Platforma rollari qayerda saqlanadi: `SchoolMembership.schoolId` majburiy, Super Admin yoki Platform Admin maktabga bog‘lanmaydi | Ruxsat tizimi |
| Rol so‘rovi hujjatlarida `WITHDRAWN` va `REVOKED` bor, `ReviewStatus` enumida yo‘q | Migratsiya |
| Fayl modeli, yuklash API’si va saqlash joyi yo‘q, lekin `documentReferences` UUID kutadi | Maktab arizasi |
| Fon ishlari vositasi tanlanmagan | PDF, eslatma, reyting |
| Super Agent uchun AI modeli va xizmati tanlanmagan | Baholash |
| Brend ranglari, hosting, ma’lumot saqlash muddati | Dizayn va ishga tushirish |
