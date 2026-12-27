# Pilot ekranlari va API amallari

| Ekran | Amal | API taklifi |
|---|---|---|
| Ulanish formasi | Ariza yuborish | POST /school-applications |
| Arizalar navbati | Tafsilotni ko‘rish | GET /school-applications/:id |
| Sinflar | Sinf yaratish | POST /class-groups |
| O‘quvchi ro‘yxati | Biriktirish | POST /student-enrollments |
| Rol so‘rovlari | So‘rov yuborish | POST /role-requests |
| Dars jadvali | Jadvalni ko‘rish | GET /calendar |
| Davomat | Qaydni yuborish | POST /lessons/:id/attendance |
| Ota-ona kabineti | Davomatni ko‘rish | GET /students/:id/attendance |

## Davomat kirishi
records ro‘yxatidagi har element studentId, status va ixtiyoriy reason dan iborat. Javob yozuv identifikatorlari va qayd vaqtini beradi. Sinfga tegishli bo‘lmagan o‘quvchi uchun maydon xatosi ko‘rsatiladi.

## Ekran holatlari
Yuklanish, bo‘sh ro‘yxat, saqlanmagan o‘zgarish, saqlash xatosi va muvaffaqiyat holatlari ko‘zda tutiladi. Saqlash muvaffaqiyatsiz bo‘lsa, forma qiymatlari yo‘qolmaydi.
