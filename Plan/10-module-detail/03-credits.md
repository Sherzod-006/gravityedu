# Credit va level — texnik spetsifikatsiya loyihasi

## Ma’lumotlar
CreditRule(id, policyVersionId, gradeLevelId, parameters); CreditEntry(id, studentId, sourceType, sourceId, ruleId, amount, reversesId?); LevelDefinition(id, version, threshold, requiredMilestones); Achievement(id, studentId, definitionId, awardedAt).

Maydonlar konseptual. Identifikatorlar UUID, vaqtlar ISO 8601 formatida. Ball va credit uchun aniqligi belgilangan decimal rejalashtiriladi.

## Backend
CreditService.calculate; LevelService.evaluate; RankingService.refresh.

## API taklifi
GET /students/:id/credit-entries — cursor, limit → items[], nextCursor. GET /students/:id/level → level, totalCredits, unmetMilestones[].

## Frontend
Profil jami credit, level, bajarilgan va qolgan bosqichlarni ko‘rsatadi. Tuzatish tarixda farq sifatida chiqadi.

## Qabul sinovi
16/20 va maksimal 10 credit → 8. Baho 18 ga o‘zgarsa +1 farq. Level uchun credit va majburiy bosqich birgalikda tekshiriladi.

## Ochiq qaror
Maksimal credit, level chegaralari va tuzatishda level holati ekspert tasdig‘ini kutadi.

## Tekshiruv
Maydon yetishmasa 400, yozuv topilmasa 404, amal joriy holatga mos kelmasa 409. Saqlash xatosida forma qiymatlari saqlanadi. Sinovlar sintetik ma’lumot bilan rejalashtiriladi.
