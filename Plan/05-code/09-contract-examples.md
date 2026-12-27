# API javoblari namunalari

Quyidagi JSON shakllari kelajakdagi API uchun taklif.

## Ariza yuborish
POST /admission-applications

```json
{
  "studentId": "student-example",
  "quotaId": "quota-example",
  "documentReferences": ["document-example"]
}
```

Javob

```json
{
  "applicationId": "application-example",
  "status": "Submitted"
}
```

## Natijani olish
GET /assessment-results/:id

```json
{
  "resultId": "result-example",
  "score": 16,
  "maxScore": 20,
  "status": "Final",
  "ruleVersion": "demo-v1"
}
```

## Xato shakli
```json
{
  "code": "APPLICATION_WINDOW_CLOSED",
  "message": "Ariza topshirish muddati tugagan."
}
```

Identifikatorlar misol uchun. Amaliy modelda UUID ishlatilishi rejalashtirilgan. Ball va holatlar haqiqiy hisob natijasiga bog‘liq bo‘ladi.
