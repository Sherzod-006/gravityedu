# Qarorlar

Suhbatda qabul qilingan qarorlar. Eng yangisi yuqorida.

## 2026-12-27
- **Kabinetlar navbarda** (foydalanuvchi qarori). Tizimga kirganlarga hamma sahifada navbardagi "Kabinetlar" tugmasi ro‘yxatni ochadi. Profilda faqat shaxsiy ma’lumot: ism, email, parolni almashtirish (`POST /me/password`, boshqa qurilmalar chiqariladi) va hisobdan chiqish. Bo‘sh turgan "Rol so‘rovlari" va "Arizalar" profildan olindi, o‘z moduli qurilganda joyi tanlanadi.
- **Profil va kabinet interaktiv** (foydalanuvchi qarori). Profilda ism shu yerda tahrirlanadi (`PATCH /me`). Kabinet bosh sahifasida bo‘lim qidiruvi va belgili kartalar, yon menyu belgilargacha yig‘iladi. Qurilmagan bo‘limda "Tez orada" turadi, soxta raqam ko‘rsatilmaydi: modul tayyor bo‘lganda `navigation.js` dagi bandiga `ready: true` qo‘yiladi.
- **Maktab kabineti himoyasi** (foydalanuvchi qarori). `School` va `SchoolMembership` jadvallari. Kabinet faqat amaldagi (holati `ACTIVE`, muddati ichida, Toshkent sanasi bo‘yicha) a’zoga ochiladi, tekshiruv har so‘rovda serverda (`SessionGuard`, `SchoolMemberGuard`). Bir shaxsda bir maktabda bir nechta rol bo‘lishi mumkin. `/me` ham kirishni talab qiladi. Platforma rollari hali belgilanmagan, `/platform` ochiq va bo‘sh. A’zolik hozircha `npm run db:seed -- email ROL` bilan ochiladi. Rolga qarab menyu va amallar cheklovi har modul bilan qo‘shiladi.
- **Uch til** (foydalanuvchi qarori). Interfeys o‘zbek, rus va ingliz tilida. Standart — o‘zbekcha, tanlov brauzerda saqlanadi. Server xatolari `code` bo‘yicha frontendda tarjima qilinadi.
- **Yozuv o‘rniga belgi** (foydalanuvchi qarori). Butun loyihada ma’nosi tushunarli amallarda matn o‘rniga belgi afzal (`IconButton`). Nomi `aria-label` va `title` da doim bo‘ladi. Asosiy amal (masalan, "Kirish") va ma’nosi noaniq amallarda matn qoladi.
- **Kirish: email va parol** (foydalanuvchi qarori). Navbarda asosiy rangdagi "Kirish" tugmasi, kirish va ro‘yxatdan o‘tish bitta oynada. Jadvallar: `Person`, `Account`, `Session`. Parol `scrypt` xeshi, sessiya 30 kunlik `httpOnly` cookie. Yangi hisobda rol yo‘q. Email tasdig‘i, parolni tiklash, urinishlar cheklovi hali yo‘q, internetga chiqarishdan oldin kerak.
- **Bosh sahifa navbari** (foydalanuvchi qarori). Ochiq sahifalar navbarida logotip va "Kirish" tugmasi qoladi, bo‘lim tugmalari va menyu olib tashlandi. Yo‘llar saqlangan.
- **Avval bitta maktab** (foydalanuvchi qarori). Tartib: o‘qituvchilar → sinflar → o‘quvchilar → butun maktab → ko‘p maktabli platforma. `schoolId` boshidan saqlanadi. Bu qaror `Plan/06-roadmap` va BUILD-GUIDE dagi ketma-ketlikdan ustun.
- **Kod noldan quriladi** (foydalanuvchi qarori). Eski `GravityEd` kodi olinmaydi, undan faqat `Plan/` ko‘chirildi.
- **Texnik poydevor.** Prisma sxemasi hozircha modelsiz: har model o‘z moduli bilan qo‘shiladi. Mahalliy baza — Docker’dagi PostgreSQL 18, testlar alohida `gravityedu_test` bazasida.
- **Xato shakli.** `fieldErrors` da har maydon uchun matnlar ro‘yxati turadi. Ro‘yxatlarda `limit` standarti 20, eng ko‘pi 100.
- **Frontend kutubxonalari tasdiqlandi:** React Router, TanStack Query, React Hook Form, Zod, CSS Modules, Vitest, Testing Library, Playwright.
- **Dizayn poydevori.** Tokenlar, umumiy komponentlar, to‘rt hudud layouti. Ranglar vaqtinchalik. Qurilmagan bo‘limlar menyuda bor, ichida "hali qurilmagan" holati chiqadi. Menyuni rolga moslash va kirish himoyasi 3-bosqichda.
- **Bildirishnomalar.** Muvaffaqiyat va ma’lumot 6 soniyada yopiladi, diqqat va xato foydalanuvchi yopguncha turadi.
- **NestJS Observe va Mau** (tashqi kuzatuv va deploy xizmatlari) andozadan olib tashlandi, hosting hali tanlanmagan.
- **GitHub** (foydalanuvchi qarori). Kod ochiq (public) `gravityedu` reposida, README uch tilda (o‘zbek, ingliz, rus): birini o‘zgartirsangiz, qolganini ham yangilang. Har tugagan va testdan o‘tgan o‘zgarish commit qilinib, darhol push qilinadi.
