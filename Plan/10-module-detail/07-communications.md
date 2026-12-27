# Post va chat — texnik spetsifikatsiya loyihasi

## Ma’lumotlar
Post(id, schoolId?, authorId, title, body, status, publishedAt?); PostMedia(id, postId, fileReference); Conversation(id, schoolId?, type); Message(id, conversationId, senderId, body, sentAt); Partner(id, name, status).

Maydonlar konseptual. Identifikatorlar UUID, vaqtlar ISO 8601 formatida. Ball va credit uchun aniqligi belgilangan decimal rejalashtiriladi.

## Backend
PostService.publish; ConversationService.send; PartnerService.review.

## API taklifi
POST /posts — title, body, mediaReferences[] → postId, status. POST /conversations/:id/messages — body, attachmentReferences[] → messageId, sentAt.

## Frontend
Muharrir qoralama va oldindan ko‘rishni beradi. Chat mavzu, mas’ul va javob holatini ko‘rsatadi. Nashr holati maktab panelida ko‘rinadi.

## Qabul sinovi
Post bitta yozuvdan maktab va umumiy lentada ko‘rinadi. Nashrga rozilik talab etiladigan media tekshiriladi. Takroriy xabar ikki marta ko‘rsatilmaydi.

## Ochiq qaror
Moderatsiya mezonlari va chat javob muddatlari belgilanadi.

## Tekshiruv
Maydon yetishmasa 400, yozuv topilmasa 404, amal joriy holatga mos kelmasa 409. Saqlash xatosida forma qiymatlari saqlanadi. Sinovlar sintetik ma’lumot bilan rejalashtiriladi.
