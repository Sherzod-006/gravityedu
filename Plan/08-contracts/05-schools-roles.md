# Maktab va rollar — API taklifi

## POST /school-applications
Kirish: name, region, address, representativeId, documentReferences.

Javob: applicationId, status.

## POST /role-requests
Kirish: schoolId, roleCode, evidenceReferences.

Javob: requestId, status.

## Holatlar
Maydon yetishmasa 400, joriy holat amalga mos kelmasa 409. Mavjud bo‘lmagan yozuv uchun 404.

## Ekran
Ro‘yxat → tafsilot → amal formasi → natija. Yuborish davomida jarayon ko‘rsatiladi. Xatoda forma qiymatlari saqlanadi.

## Qabul mezoni
Maktab tasdiqlanmaguncha profil sozlash holatida qoladi.

Maydon turlari va majburiy qiymatlar model xaritasi bilan yakuniy solishtiriladi.
