# Hisobot va yordam — texnik spetsifikatsiya loyihasi

## Ma’lumotlar
ReportSchedule(id, ownerId, template, cadence, nextRunAt); SupportTicket(id, conversationId, category, priority, status, assigneeId?); Notification(id, personId, eventType, readAt?).

Maydonlar konseptual. Identifikatorlar UUID, vaqtlar ISO 8601 formatida. Ball va credit uchun aniqligi belgilangan decimal rejalashtiriladi.

## Backend
ReportService.generate; SupportService.assign; SupportService.resolve.

## API taklifi
POST /reports — type, filters, format=PDF → reportId, status. POST /support-tickets — category, subject, description → ticketId, status.

## Frontend
Hisobot filtrlari, tayyorlanish holati va PDF havolasi ko‘rinadi. Yordam oynasi AI javobidan operatorga o‘tishni ko‘rsatadi.

## Qabul sinovi
PDF davr va filtrni saqlaydi. AI hal qilmagan murojaat operatorga o‘tadi. Yakunda foydalanuvchi 1–5 yulduz beradi.

## Ochiq qaror
Hisobotni avtomatik tayyorlash jadvali va operator javob muddatlari belgilanadi.

## Tekshiruv
Maydon yetishmasa 400, yozuv topilmasa 404, amal joriy holatga mos kelmasa 409. Saqlash xatosida forma qiymatlari saqlanadi. Sinovlar sintetik ma’lumot bilan rejalashtiriladi.
