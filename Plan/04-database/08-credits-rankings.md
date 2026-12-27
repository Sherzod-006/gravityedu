# Credit va reyting ma’lumotlari

| Jadval | Asosiy maydonlar |
|---|---|
| CreditRule | id UUID, policyVersionId, gradeLevelId, parameters jsonb |
| CreditEntry | id UUID, studentId, resultId, ruleId, amount numeric, reason text, reversesId nullable |
| LevelDefinition | id UUID, version text, threshold numeric, label text |
| Achievement | id UUID, studentId, definitionId, awardedAt, sourceId |
| RankingSnapshot | id UUID, scope text, periodId, gradeLevelId nullable, subjectId nullable, calculatedAt |
| RankingEntry | id UUID, snapshotId, studentId nullable, schoolId nullable, score numeric, rank int |

## Hisoblash
Tasdiqlangan natijadan credit yozuvi hosil bo‘ladi. Bir natija va qoida uchun takroriy hisobga yo‘l qo‘yilmaydi. Natija tuzatilsa, avvalgi creditga bog‘langan tuzatish yozuvi yaratiladi. Jami faol yozuvlar yig‘indisidan olinadi.

Level barcha sinflar davomida davom etadi. Reyting har yakuniy bahodan keyin yangilanadi. Chorak va yil yakunidagi rasmiy kesim saqlanadi.

## Ochiq
Credit formulasi, level chegaralari, teng ball va reytingning minimal qatnashchilar soni tasdiqlanishi kerak. Turli yoshlarning xom ballari bevosita taqqoslanmaydi.
