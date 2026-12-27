# Kod arxitekturasi rejasi

## Mavjud texnologiyalar
Loyihada frontend uchun React va Vite, backend uchun NestJS va TypeScript, ma’lumotlar bazasi uchun PostgreSQL va Prisma rejalashtirilgan.

## Frontend
Ilova umumiy sahifalar, rolga mos kabinetlar va biznes modullariga ajratiladi. Har modul o‘z sahifalari, komponentlari, ma’lumot olish funksiyalari va turlarini yuritadi.

Misol tuzilma

```text
src/
├── app/
├── features/
│   ├── school-catalog/
│   ├── admissions/
│   ├── academics/
│   └── assessments/
└── components/
```

## Backend
NestJS modullari biznes vazifalari bo‘yicha ajratiladi. Controller so‘rovni qabul qiladi. Service jarayon qoidalarini bajaradi. Ma’lumotlar bilan ishlash qismi saqlash va o‘qish amallarini yuritadi.

```text
src/modules/
├── schools/
├── admissions/
├── academics/
├── assessments/
├── credits/
└── appeals/
```

## Modullar o‘rtasidagi misol
Imtihon natijasi yakunlanganda baholash moduli natijani qayd etadi. Credit moduli tasdiqlangan qoida bo‘yicha hisoblaydi. Reyting uchun tegishli natijalar yangilanadi.

## Ochiq masalalar
API shartnomalari, ekranlar, ma’lumot turlari, xatolarni ko‘rsatish va testlar har modul bo‘yicha keyin ishlab chiqiladi. Ushbu tuzilma taklif hisoblanadi.
