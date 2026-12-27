# Qarorlar

Suhbatda qabul qilingan qarorlar. Eng yangisi yuqorida.

## 2026-12-27
- **Kirish oynasi** (foydalanuvchi qarori). Navbarda asosiy rangdagi bitta "Kirish" tugmasi, u kirish va ro‘yxatdan o‘tish almashadigan oynani ochadi. Telefon (+998) va parol — vaqtinchalik taklif, kirish usuli va hisob modeli hali tasdiqlanmagan. Forma hozircha hech narsa yubormaydi.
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
