# Postlar, chat va yordam

| Jadval | Maydonlar |
|---|---|
| Post | id UUID, schoolId nullable, authorId, title, body, status, publishedAt nullable |
| PostMedia | id UUID, postId, fileReference, position int |
| PostReview | id UUID, postId, reviewerId, decision, reason |
| Partner | id UUID, name, website, logoReference, status |
| PartnershipApplication | id UUID, partnerId, status, decisionReason nullable |
| Conversation | id UUID, schoolId nullable, type, subject |
| ConversationMember | id UUID, conversationId, personId |
| Message | id UUID, conversationId, senderId, body, sentAt |
| SupportTicket | id UUID, conversationId, category, priority, status, assigneeId nullable |
| Notification | id UUID, personId, eventType, payload jsonb, createdAt, readAt nullable |
| ReportSchedule | id UUID, ownerId, template jsonb, cadence, nextRunAt |

Maktab posti maktab sahifasi va umumiy lentada bir Post yozuviga bog‘lanadi. Chat xabarlari tegishli suhbatga biriktiriladi. Yordam murojaatida holat va mas’ul o‘zgarishi tarixga yoziladi.

Post izohlari, reaksiyalar, taqvim tadbirlari va hisobot natijalari uchun alohida jadvallar yakuniy sxemada aniqlanadi.
