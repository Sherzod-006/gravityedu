# Ma’lumotlar lug‘ati — texnik loyiha

Bu PostgreSQL va Prisma 7 uchun loyiha taklifi. Maydon nomlari implementatsiya oldidan model xaritasi bilan solishtiriladi.

## Belgilar
UUID — identifikator. FK — boshqa modelga bog‘lanish. ? — bo‘sh bo‘lishi mumkin. Sana — date. Vaqt — timestamptz. Ball va credit — numeric(12,4). Pul — numeric(18,2) va currency.

Barcha asosiy yozuvlarda id UUID, createdAt va updatedAt vaqt maydonlari rejalashtiriladi. Tarixiy natijalarda yangi versiya alohida yozuv bo‘ladi.

## Shaxs va maktab
| Model | Maydonlar | Bog‘lanish va yagonalik |
|---|---|---|
| Person | fullName text, birthDate date? | StudentProfile bilan 0..1 |
| StudentProfile | personId FK | personId yagona |
| School | name text, region text, address text, status enum | Ko‘p ClassGroup |
| SchoolApplication | representativeId FK Person, schoolId FK?, status enum, submittedAt vaqt? | Ko‘p SchoolDocument |
| SchoolDocument | applicationId FK, documentType text, fileReference text | Arizaga tegishli |
| SchoolMembership | personId FK, schoolId FK, roleCode enum, startsOn sana, endsOn sana?, status enum | Bir shaxsda bir nechta rol |
| RoleRequest | personId FK, schoolId FK, roleCode enum, status enum, reviewedById FK?, reason text? | Qaror tarixi saqlanadi |
| GuardianLink | guardianId FK Person, studentId FK, status enum, startsOn sana, endsOn sana? | Bir o‘quvchida bir nechta vasiy |

## Akademik tuzilma
| Model | Maydonlar | Bog‘lanish va yagonalik |
|---|---|---|
| AcademicYear | name text, startsOn sana, endsOn sana | Ko‘p Quarter |
| PolicyVersion | academicYearId FK, version text, status enum, publishedAt vaqt? | Yil va version yagona |
| Quarter | academicYearId FK, number int, startsOn sana, endsOn sana | Yil va number yagona |
| GradeLevel | number int | number yagona, 1–11 |
| Subject | name text, schoolId FK?, type enum | Global va qo‘shimcha fan |
| CurriculumUnit | policyVersionId FK, gradeLevelId FK, subjectId FK, quarterId FK, title text, position int | Mavzular ota bo‘limga bog‘lanadi |
| Topic | unitId FK, title text, position int | Ko‘p LearningObjective |
| LearningObjective | topicId FK, description text | Baholash mezoniga bog‘lanadi |
| ClassGroup | schoolId FK, academicYearId FK, gradeLevelId FK, name text, capacity int | Maktab, yil, daraja va nom yagona |
| StudentEnrollment | studentId FK, schoolId FK, academicYearId FK, classGroupId FK?, startsOn sana, endsOn sana?, status enum | Biriktirish davri saqlanadi |
| TeacherAssignment | membershipId FK, classGroupId FK, subjectId FK, startsOn sana, endsOn sana? | O‘qituvchi va sinf davri |
| SubjectGroup | schoolId FK, academicYearId FK, subjectId FK, name text | Ko‘p GroupMembership |
| GroupMembership | groupId FK, studentId FK, startsOn sana, endsOn sana? | Davrlar hisobga olinadi |
| Lesson | assignmentId FK, startsAt vaqt, endsAt vaqt, room text?, topicId FK? | Tugash boshlanishdan keyin |

## Baholash
| Model | Maydonlar | Bog‘lanish va yagonalik |
|---|---|---|
| Question | subjectId FK, gradeLevelId FK, topicId FK | Ko‘p QuestionVersion |
| QuestionVersion | questionId FK, content jsonb, rubric jsonb, maxScore numeric, status enum | Tasdiqlangan versiya saqlanadi |
| Assessment | policyVersionId FK, subjectId FK, gradeLevelId FK, quarterId FK?, type enum, startsAt vaqt, endsAt vaqt | Ko‘p ExamVariant |
| ExamVariant | assessmentId FK, version int | Assessment va version yagona |
| VariantQuestion | variantId FK, questionVersionId FK, position int, maxScore numeric | Variant va position yagona |
| ExamAttempt | studentId FK, variantId FK, startedAt vaqt, submittedAt vaqt?, status enum | Urinish tarixi |
| Answer | attemptId FK, variantQuestionId FK, response jsonb | Juftlik yagona |
| AssessmentResult | attemptId FK, revision int, score numeric, ruleVersionId FK, supersedesId FK?, status enum | Urinish va revision yagona |
| Evaluation | resultId FK, answerId FK, criterion text, score numeric, rationale text, evaluatorType enum | Mezon bo‘yicha izoh |
| Assignment | lessonId FK, title text, dueAt vaqt, maxScore numeric, rubric jsonb | Ko‘p Submission |
| Submission | assignmentId FK, studentId FK, submittedAt vaqt, content jsonb | Urinish tartibi keyin aniqlanadi |
| SubmissionResult | submissionId FK, revision int, score numeric, ruleVersionId FK | Natija versiyasi |

## Credit va apellyatsiya
| Model | Maydonlar | Bog‘lanish va yagonalik |
|---|---|---|
| CreditRule | policyVersionId FK, gradeLevelId FK, parameters jsonb | Sinf va qoida versiyasi |
| CreditEntry | studentId FK, sourceType enum, sourceId UUID, ruleId FK, amount numeric, reason text, reversesId FK? | Manba va qoida bo‘yicha takroriy yozuv yo‘q |
| LevelDefinition | policyVersionId FK, threshold numeric, label text | Versiya va chegara |
| Achievement | studentId FK, definitionId FK, sourceId UUID, awardedAt vaqt | Yutuq manbasi qayd etiladi |
| Appeal | resultId FK, submittedById FK, reason text, status enum, createdAt vaqt | 7 kunlik muddat |
| AppealDecision | appealId FK, decision enum, rationale text, decidedAt vaqt | Qaror tarixi |

## Qabul va moliya
| Model | Maydonlar | Bog‘lanish va yagonalik |
|---|---|---|
| AdmissionQuota | schoolId FK, academicYearId FK, gradeLevelId FK, capacity int, opensAt vaqt, closesAt vaqt | Kvota davrga tegishli |
| AdmissionApplication | quotaId FK, studentId FK, submittedById FK, status enum | Nomzod va kvota bo‘yicha faol ariza yagona |
| ApplicationDocument | applicationId FK, documentType text, fileReference text, status enum | Ariza hujjatlari |
| AdmissionOffer | applicationId FK, expiresAt vaqt, status enum | Taklif holati |
| Subscription | schoolId FK, pricingVersionId FK, periodType enum, startsOn sana, endsOn sana, status enum | Maktab obunasi |
| PricingVersion | validFrom sana, tiers jsonb, currency text | Tarif tarixi |
| Invoice | subscriptionId FK, periodStart sana, periodEnd sana, studentCount int, total numeric, currency text, status enum | Hisob davri |
| Payment | invoiceId FK, amount numeric, paidAt vaqt, reference text | Bir hisobda bir nechta to‘lov |
| Refund | paymentId FK, amount numeric, reason text, status enum | Qaytarish tarixi |
| SchoolContract | schoolId FK, studentId FK, periodStart sana, periodEnd sana, amount numeric, currency text | Maktab kontrakti |
| ContractPayment | contractId FK, amount numeric, paidAt vaqt | Kontrakt to‘lovi |

## Operatsiyalar
| Model | Maydonlar |
|---|---|
| AttendanceRecord | lessonId FK, studentId FK, status enum, reason text?, recordedAt vaqt |
| Post | schoolId FK?, authorId FK, title text, body text, status enum, publishedAt vaqt? |
| PostMedia | postId FK, fileReference text, position int |
| Partner | name text, website text, logoReference text, status enum |
| Conversation | schoolId FK?, type enum, subject text |
| ConversationMember | conversationId FK, personId FK |
| Message | conversationId FK, senderId FK, body text, sentAt vaqt |
| SupportTicket | conversationId FK, category enum, priority enum, status enum, assigneeId FK? |
| Notification | personId FK, eventType text, payload jsonb, readAt vaqt? |
| ReportSchedule | ownerId FK, template jsonb, cadence enum, nextRunAt vaqt |

## Yakuniy sxemada tekshirish
FK o‘chirish oqibatlari, indekslar va holat qiymatlari har model uchun belgilanadi. Credit manbasi imtihon yoki topshiriq natijasini ifodalashi mumkin. Manba yaxlitligi uchun alohida bog‘lanish modeli tanlanishi kerak. Bu hujjat tayyor Prisma sxemasi sifatida tekshirilmagan.
