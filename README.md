<a id="top"></a>

<p align="center"><b>O‘zbekcha</b> · <a href="README.en.md">English</a> · <a href="README.ru.md">Русский</a></p>

<img src="docs/images/banner.svg" alt="GravityEdu" width="100%">

<p align="center">Maktablarni yagona dastur, imtihon va baholash tizimiga birlashtiradigan ta’lim platformasi.</p>

<p align="center">
<img alt="NestJS 12" src="https://img.shields.io/badge/NestJS-12-E0234E?logo=nestjs&logoColor=white">
<img alt="React 19" src="https://img.shields.io/badge/React-19-087EA4?logo=react&logoColor=white">
<img alt="PostgreSQL 18" src="https://img.shields.io/badge/PostgreSQL-18-4169E1?logo=postgresql&logoColor=white">
<img alt="Prisma 7" src="https://img.shields.io/badge/Prisma-7-2D3748?logo=prisma&logoColor=white">
<img alt="Vite 8" src="https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white">
</p>

<p align="center"><a href="#features">Imkoniyatlar</a> · <a href="#screenshots">Ko‘rinishi</a> · <a href="#start">Ishga tushirish</a> · <a href="#architecture">Arxitektura</a> · <a href="#roadmap">Yo‘l xaritasi</a></p>

> [!NOTE]
> **Loyiha ishlab chiqilmoqda.** Hozir texnik va dizayn poydevori, email orqali kirish, himoyalangan maktab kabineti, ID orqali rol berish, maktabning o‘z rollari va huquqlari, sinflar, QR kartali turniket, faoliyat tarixi, ota-onani farzandi bilan bog‘lash va diagrammali administrator paneli tayyor. Quyidagi modullar rejalashtirilgan, hali qurilmagan. Email tasdig‘i va parol urinishlari cheklovi hali yo‘q, shuning uchun ilovani internetga chiqarmang.

<a id="features"></a>

## Imkoniyatlar

Bo‘limni oching va rejalashtirilgan imkoniyatlarni ko‘ring.

<details open>
<summary><b>Ota-ona va o‘quvchi</b></summary>

- Maktablarni katalogdan qidirish va solishtirish
- Qabul arizasini topshirish va holatini kuzatish
- Davomat, baho va akademik tarixni ko‘rish

</details>

<details>
<summary><b>O‘qituvchi</b></summary>

- Dars jadvali va davomat
- Topshiriq berish va tekshirish
- Natijaga izoh yozish

</details>

<details>
<summary><b>Maktab ma’muriyati</b></summary>

- Xodimlar, o‘quvchilar va sinflar
- Qabul kvotalari, shartnoma va to‘lovlar
- Hisobotlar va maktabning ochiq profili

</details>

<details>
<summary><b>Platforma jamoasi</b></summary>

- Yagona akademik standart va imtihon taqvimi
- Maktablarni ulash va rollarni tasdiqlash
- Credit, reyting va apellyatsiyalar nazorati

</details>

### Baho qanday qilib reytingga aylanadi?

```mermaid
flowchart LR
  A["Topshiriq yoki imtihon"] --> B["Baholash"] --> C{"Noaniqmi?"}
  C -- "ha" --> D["Mutaxassis tekshiruvi"] --> E["Yakuniy natija"]
  C -- "yo‘q" --> E
  E --> F["Credit"] --> G["Reyting"]
  E -.-> H["Apellyatsiya"]
  H -. "yangi versiya" .-> E
```

Har natija o‘z qoida versiyasiga bog‘lanadi. Tuzatish eski yozuvni o‘chirmaydi, faqat farqni qo‘shadi.

<p align="right"><a href="#top">↑ Yuqoriga</a></p>

<a id="screenshots"></a>

## Ko‘rinishi

Rasmlar GitHub mavzuingizga qarab yorug‘ yoki qorong‘i bo‘ladi. Interfeys o‘zbek, rus va ingliz tillarida ishlaydi.

<details open>
<summary><b>Maktab kabineti</b></summary>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/school-dark.png">
  <img src="docs/images/school-light.png" alt="Maktab kabineti" width="100%">
</picture>

</details>

<details>
<summary><b>Shaxsiy profil</b></summary>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/profile-dark.png">
  <img src="docs/images/profile-light.png" alt="Shaxsiy profil" width="100%">
</picture>

</details>

<details>
<summary><b>Dizayn tizimi</b></summary>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/design-dark.png">
  <img src="docs/images/design-light.png" alt="Dizayn tizimi" width="100%">
</picture>

</details>

<details>
<summary><b>Bosh sahifa</b></summary>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/home-dark.png">
  <img src="docs/images/home-light.png" alt="Bosh sahifa" width="100%">
</picture>

</details>

<p align="right"><a href="#top">↑ Yuqoriga</a></p>

<a id="start"></a>

## Ishga tushirish

Kerak bo‘ladi: Node.js 24, npm va Docker.

**1. Kodni yuklab, bazani yoqing**

```bash
git clone https://github.com/Sherzod-006/gravityedu.git
cd gravityedu
docker compose up -d --wait
```

**2. Backendni ishga tushiring**

```bash
cd Code/backend
cp .env.example .env
npm install
npm run db:migrate
npm run start:dev
```

**3. Yangi terminalda frontendni ishga tushiring**

```bash
cd gravityedu/Code/frontend
npm install
npm run dev
```

Brauzerda <http://localhost:5173> ni oching. Backend holati: <http://localhost:3000/health>. Komponentlar: <http://localhost:5173/design>.

Maktab kabinetini ko‘rish uchun saytda ro‘yxatdan o‘ting, so‘ng o‘z emailingizni sinov maktabiga qo‘shing:

```bash
cd gravityedu/Code/backend
npm run db:seed -- email@example.com
```

<details>
<summary><b>Testlarni ishga tushirish</b></summary>

Buyruqlarni `Code/backend` va `Code/frontend` ichida alohida bajaring. Baza ishlab turishi, frontend E2E testlari uchun esa Google Chrome o‘rnatilgan bo‘lishi kerak.

```bash
npm run build
npm run lint
npm test
npm run test:e2e
```

</details>

<details>
<summary><b>Biror narsa ishlamadimi?</b></summary>

| Muammo | Yechim |
|---|---|
| 5432, 3000 yoki 5173-port band | Shu portdagi dasturni yoping yoki portni sozlamada o‘zgartiring. |
| Backend bazaga ulana olmayapti | `docker compose ps` da `db` holati `healthy` ekanini va `Code/backend/.env` borligini tekshiring. |

</details>

<p align="right"><a href="#top">↑ Yuqoriga</a></p>

<a id="architecture"></a>

## Arxitektura

Backend modulli monolit: bitta ilova, biznes sohasi bo‘yicha ajratilgan modullar.

```mermaid
flowchart LR
  U["Brauzer"] --> P["Ochiq sahifalar"] & M["Shaxsiy kabinet"] & L["Platforma boshqaruvi"] & S["Maktab kabineti"]
  subgraph React
    P
    M
    L
    S
  end
  React --> N["NestJS API"] --> R["Prisma"] --> D[("PostgreSQL")]
```

| Qism | Texnologiya |
|---|---|
| Backend | NestJS 12, TypeScript 6 |
| Baza | PostgreSQL 18, Prisma 7 |
| Frontend | React 19, Vite 8, React Router, TanStack Query, CSS Modules |
| Test | Vitest, Supertest, Testing Library, Playwright, axe |

<details>
<summary><b>Papkalar tuzilmasi</b></summary>

```text
gravityedu/
├── Code/
│   ├── backend/    # NestJS API va Prisma sxemasi
│   └── frontend/   # React ilovasi
├── Plan/           # mahsulot va texnik reja (o‘zbekcha)
├── docs/images/    # README rasmlari
└── docker-compose.yml
```

</details>

<p align="right"><a href="#top">↑ Yuqoriga</a></p>

<a id="roadmap"></a>

## Yo‘l xaritasi

Avval bitta maktab to‘liq ishlaydi, keyin tizim ko‘p maktabli platformaga kengayadi.

- [x] Texnik va dizayn poydevori
- [ ] O‘qituvchilar
- [ ] Sinflar
- [ ] O‘quvchilar
- [ ] Butun maktab: jadval, davomat, topshiriq, baho
- [ ] Ko‘p maktabli platforma

Batafsil: [loyiha rejasi](Plan/README.md) · [qurish qo‘llanmasi](Plan/BUILD-GUIDE.md) · [qarorlar](Plan/QARORLAR.md)

---

Litsenziya hali tanlanmagan. Kodni ko‘rishingiz mumkin, undan foydalanish uchun muallifdan ruxsat oling.

<p align="right"><a href="#top">↑ Yuqoriga</a></p>
