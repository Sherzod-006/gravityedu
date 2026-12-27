# Mavjud vositalarga moslik

## Backend
Code/backend/package.json NestJS 12, TypeScript 6, Prisma 7, Vitest va OXLint versiya diapazonlarini ko‘rsatadi. ESM va nodenext ishlatiladi. Nisbiy TypeScript importlarida loyiha arxitekturasiga mos .js kengaytmasi qo‘llanadi.

Prisma sxemasi Code/backend/prisma/schema.prisma ichida. Hozirgi generator prisma-client, output ../generated/prisma. Konfiguratsiya Code/backend/prisma7.config.ts ichida DATABASE_URL ni o‘qiydi.

Prisma 7 PostgreSQL bilan ishlaganda driver adapter talab qiladi. Mavjud package.json da @prisma/adapter-pg va pg ko‘rsatilmagan. Amalga oshirishda ular uchun mos versiyalarni tanlash va yagona PrismaService bilan bog‘lash kerak.

## Frontend
Code/frontend/package.json React, React DOM, Vite va OXLint ni ko‘rsatadi. Mavjud sahifalar JSX formatida. Feature asosidagi reja shu tuzilishga mos yuritiladi. Router, server ma’lumotlari va forma kutubxonalari hozirgi dependencies ro‘yxatida ko‘rsatilmagan. Ularni tanlash keyingi texnik bosqichga qoldiriladi.

## Testlash
Backendda Vitest va Supertest rejalashtirilgan. Frontendda alohida test vositasi package.json da ko‘rsatilmagan. Tanlov loyiha ehtiyojiga qarab qilinadi.

## Tekshirish tartibi
1. O‘rnatilgan Node va paket versiyalarini lock fayllari bilan solishtirish.
2. Prisma modelini yozgach sxemani tekshirish va client yaratish.
3. Backend build va Vitest sinovlarini bajarish.
4. Frontend build va lint tekshiruvi.
5. API shartnomalarini frontend sahifalari bilan sinash.

Bu hujjat package.json va konfiguratsiya asosida yozildi. Paketlar o‘rnatilishi, build va testlar hali bajarilmadi.

## Manba
[Prisma 7 PostgreSQL qo‘llanmasi](https://www.prisma.io/docs/v7/prisma-orm/quickstart/postgresql)
