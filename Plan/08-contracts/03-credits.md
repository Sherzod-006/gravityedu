# Credit va reyting shartnomasi

## GET /students/:id/credit-entries
Filtrlar — academicYearId, cursor, limit. Javob entries ro‘yxati va nextCursor. Har yozuvda id, amount, sourceType, sourceId, ruleVersionId, createdAt va reason bo‘ladi.

## GET /rankings
Filtrlar — scope, periodId, gradeLevelId, subjectId, schoolId. Javob scope, calculatedAt, policyVersionId va natijalar. Shaxsiy ko‘rinish bilan ommaviy maktab ko‘rinishi alohida belgilanadi.

## Hisoblash
Faqat yakuniy natija creditga uzatiladi. Takroriy hisob bir xil yozuvni yaratmaydi. Tuzatish eski yozuv bilan bog‘langan farq sifatida saqlanadi.

Demo — 16/20 ball va maksimal 10 credit bo‘lsa 8 credit. Natija 18/20 ga tuzatilsa, yangi jami 9 va farq +1.

## Ekran
O‘quvchi jami credit, level va tarixini ko‘radi. Keyingi level chegarasi tasdiqlangan qoida bo‘yicha ko‘rsatiladi. Hisoblash qoidasi o‘zgarsa eski yozuv o‘z versiyasini saqlaydi.

## Ochiq
Maksimal creditlar, level chegaralari va teng reyting tartibi.
