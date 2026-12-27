<a id="top"></a>

<p align="center"><a href="README.md">O‘zbekcha</a> · <a href="README.en.md">English</a> · <b>Русский</b></p>

<img src="docs/images/banner.svg" alt="GravityEdu" width="100%">

<p align="center">Образовательная платформа, которая объединяет школы единой программой, экзаменами и системой оценивания.</p>

<p align="center">
<img alt="NestJS 12" src="https://img.shields.io/badge/NestJS-12-E0234E?logo=nestjs&logoColor=white">
<img alt="React 19" src="https://img.shields.io/badge/React-19-087EA4?logo=react&logoColor=white">
<img alt="PostgreSQL 18" src="https://img.shields.io/badge/PostgreSQL-18-4169E1?logo=postgresql&logoColor=white">
<img alt="Prisma 7" src="https://img.shields.io/badge/Prisma-7-2D3748?logo=prisma&logoColor=white">
<img alt="Vite 8" src="https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white">
</p>

<p align="center"><a href="#features">Возможности</a> · <a href="#screenshots">Скриншоты</a> · <a href="#start">Запуск</a> · <a href="#architecture">Архитектура</a> · <a href="#roadmap">План развития</a></p>

> [!NOTE]
> **Проект в разработке.** Готовы техническая и дизайнерская основа, вход по email, защищённый кабинет школы, выдача ролей по ID, собственные роли и права каждой школы, классы, турникет с QR-картой, история действий, связь родителей с детьми и панель администратора с диаграммами. Модули ниже запланированы, но ещё не созданы. Подтверждения email и ограничения попыток входа пока нет, поэтому не открывайте приложение в интернет.

<a id="features"></a>

## Возможности

Откройте раздел, чтобы увидеть, что запланировано для каждой роли.

<details open>
<summary><b>Родители и ученики</b></summary>

- Поиск и сравнение школ в каталоге
- Подача заявления и отслеживание его статуса
- Посещаемость, оценки и история обучения

</details>

<details>
<summary><b>Учителя</b></summary>

- Расписание и посещаемость
- Выдача и проверка заданий
- Комментарии к результатам

</details>

<details>
<summary><b>Администрация школы</b></summary>

- Сотрудники, ученики и классы
- Квоты приёма, договоры и оплата
- Отчёты и публичный профиль школы

</details>

<details>
<summary><b>Команда платформы</b></summary>

- Единый учебный стандарт и календарь экзаменов
- Подключение школ и подтверждение ролей
- Контроль кредитов, рейтингов и апелляций

</details>

### Как оценка превращается в рейтинг?

```mermaid
flowchart LR
  A["Задание или экзамен"] --> B["Оценивание"] --> C{"Есть сомнения?"}
  C -- "да" --> D["Проверка специалистом"] --> E["Итоговый результат"]
  C -- "нет" --> E
  E --> F["Кредиты"] --> G["Рейтинг"]
  E -.-> H["Апелляция"]
  H -. "новая версия" .-> E
```

Каждый результат привязан к своей версии правил. Исправление не стирает старую запись, а только добавляет разницу.

<p align="right"><a href="#top">↑ Наверх</a></p>

<a id="screenshots"></a>

## Скриншоты

Изображения следуют вашей теме GitHub: светлой или тёмной. Интерфейс доступен на узбекском, русском и английском; на скриншотах узбекский.

<details open>
<summary><b>Кабинет школы</b></summary>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/school-dark.png">
  <img src="docs/images/school-light.png" alt="Кабинет школы" width="100%">
</picture>

</details>

<details>
<summary><b>Личный профиль</b></summary>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/profile-dark.png">
  <img src="docs/images/profile-light.png" alt="Личный профиль" width="100%">
</picture>

</details>

<details>
<summary><b>Дизайн-система</b></summary>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/design-dark.png">
  <img src="docs/images/design-light.png" alt="Дизайн-система" width="100%">
</picture>

</details>

<details>
<summary><b>Главная страница</b></summary>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/home-dark.png">
  <img src="docs/images/home-light.png" alt="Главная страница" width="100%">
</picture>

</details>

<p align="right"><a href="#top">↑ Наверх</a></p>

<a id="start"></a>

## Запуск

Понадобятся Node.js 24, npm и Docker.

**1. Скачайте код и запустите базу данных**

```bash
git clone https://github.com/Sherzod-006/gravityedu.git
cd gravityedu
docker compose up -d --wait
```

**2. Запустите бэкенд**

```bash
cd Code/backend
cp .env.example .env
npm install
npm run db:migrate
npm run start:dev
```

**3. Запустите фронтенд в новом терминале**

```bash
cd gravityedu/Code/frontend
npm install
npm run dev
```

Откройте в браузере <http://localhost:5173>. Состояние бэкенда: <http://localhost:3000/health>. Компоненты: <http://localhost:5173/design>.

Чтобы увидеть кабинет школы, зарегистрируйтесь на сайте и добавьте свой email в тестовую школу:

```bash
cd gravityedu/Code/backend
npm run db:seed -- email@example.com
```

<details>
<summary><b>Запуск тестов</b></summary>

Выполните команды отдельно в `Code/backend` и `Code/frontend`. База данных должна работать, а для E2E-тестов фронтенда нужен установленный Google Chrome.

```bash
npm run build
npm run lint
npm test
npm run test:e2e
```

</details>

<details>
<summary><b>Что-то не работает?</b></summary>

| Проблема | Решение |
|---|---|
| Порт 5432, 3000 или 5173 занят | Закройте программу, которая его использует, или измените порт в настройках. |
| Бэкенд не подключается к базе | Проверьте, что `docker compose ps` показывает для `db` статус `healthy` и что файл `Code/backend/.env` существует. |

</details>

<p align="right"><a href="#top">↑ Наверх</a></p>

<a id="architecture"></a>

## Архитектура

Бэкенд — модульный монолит: одно приложение, разделённое на модули по областям бизнеса.

```mermaid
flowchart LR
  U["Браузер"] --> P["Публичные страницы"] & M["Личный кабинет"] & L["Управление платформой"] & S["Кабинет школы"]
  subgraph React
    P
    M
    L
    S
  end
  React --> N["NestJS API"] --> R["Prisma"] --> D[("PostgreSQL")]
```

| Часть | Технология |
|---|---|
| Бэкенд | NestJS 12, TypeScript 6 |
| База данных | PostgreSQL 18, Prisma 7 |
| Фронтенд | React 19, Vite 8, React Router, TanStack Query, CSS Modules |
| Тесты | Vitest, Supertest, Testing Library, Playwright, axe |

<details>
<summary><b>Структура папок</b></summary>

```text
gravityedu/
├── Code/
│   ├── backend/    # API на NestJS и схема Prisma
│   └── frontend/   # приложение на React
├── Plan/           # продуктовый и технический план (на узбекском)
├── docs/images/    # изображения для README
└── docker-compose.yml
```

</details>

<p align="right"><a href="#top">↑ Наверх</a></p>

<a id="roadmap"></a>

## План развития

Сначала полностью заработает одна школа, затем система вырастет в платформу для многих школ.

- [x] Техническая и дизайнерская основа
- [ ] Учителя
- [ ] Классы
- [ ] Ученики
- [ ] Вся школа: расписание, посещаемость, задания, оценки
- [ ] Платформа для многих школ

Подробнее, на узбекском: [план проекта](Plan/README.md) · [руководство по сборке](Plan/BUILD-GUIDE.md) · [решения](Plan/QARORLAR.md)

---

Лицензия ещё не выбрана. Код можно читать, но для использования нужно разрешение автора.

<p align="right"><a href="#top">↑ Наверх</a></p>
