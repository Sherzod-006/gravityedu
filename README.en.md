<a id="top"></a>

<p align="center"><a href="README.md">O‘zbekcha</a> · <b>English</b> · <a href="README.ru.md">Русский</a></p>

<img src="docs/images/banner.svg" alt="GravityEdu" width="100%">

<p align="center">An education platform that brings schools together around one curriculum, exam and grading system.</p>

<p align="center">
<img alt="NestJS 12" src="https://img.shields.io/badge/NestJS-12-E0234E?logo=nestjs&logoColor=white">
<img alt="React 19" src="https://img.shields.io/badge/React-19-087EA4?logo=react&logoColor=white">
<img alt="PostgreSQL 18" src="https://img.shields.io/badge/PostgreSQL-18-4169E1?logo=postgresql&logoColor=white">
<img alt="Prisma 7" src="https://img.shields.io/badge/Prisma-7-2D3748?logo=prisma&logoColor=white">
<img alt="Vite 8" src="https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white">
</p>

<p align="center"><a href="#features">Features</a> · <a href="#screenshots">Screenshots</a> · <a href="#start">Getting started</a> · <a href="#architecture">Architecture</a> · <a href="#roadmap">Roadmap</a></p>

> [!NOTE]
> **This project is in development.** The technical and design foundation, email sign-in, the protected school workspace, role assignment by ID, each school’s own roles and rights, classes, a QR-card gate, activity history, parent–child linking and the admin dashboard with charts are ready. The modules below are planned and not built yet. Email verification and sign-in rate limiting are still missing, so do not expose the app to the internet.

<a id="features"></a>

## Features

Open a section to see what is planned for each role.

<details open>
<summary><b>Parents and students</b></summary>

- Search and compare schools in the catalogue
- Apply for admission and track the application
- See attendance, grades and academic history

</details>

<details>
<summary><b>Teachers</b></summary>

- Timetable and attendance
- Set and mark assignments
- Leave feedback on results

</details>

<details>
<summary><b>School administration</b></summary>

- Staff, students and classes
- Admission quotas, contracts and payments
- Reports and the school’s public profile

</details>

<details>
<summary><b>Platform team</b></summary>

- One academic standard and exam calendar
- School onboarding and role approval
- Oversight of credits, rankings and appeals

</details>

### How does a grade become a ranking?

```mermaid
flowchart LR
  A["Assignment or exam"] --> B["Grading"] --> C{"Unclear?"}
  C -- "yes" --> D["Specialist review"] --> E["Final result"]
  C -- "no" --> E
  E --> F["Credits"] --> G["Ranking"]
  E -.-> H["Appeal"]
  H -. "new version" .-> E
```

Every result is tied to the version of the rules it was graded under. A correction never erases the old record, it only adds the difference.

<p align="right"><a href="#top">↑ Back to top</a></p>

<a id="screenshots"></a>

## Screenshots

The images follow your GitHub theme, light or dark. The interface is available in Uzbek, Russian and English; the screenshots show Uzbek.

<details open>
<summary><b>School workspace</b></summary>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/school-dark.png">
  <img src="docs/images/school-light.png" alt="School workspace" width="100%">
</picture>

</details>

<details>
<summary><b>Personal profile</b></summary>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/profile-dark.png">
  <img src="docs/images/profile-light.png" alt="Personal profile" width="100%">
</picture>

</details>

<details>
<summary><b>Design system</b></summary>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/design-dark.png">
  <img src="docs/images/design-light.png" alt="Design system" width="100%">
</picture>

</details>

<details>
<summary><b>Home page</b></summary>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/home-dark.png">
  <img src="docs/images/home-light.png" alt="Home page" width="100%">
</picture>

</details>

<p align="right"><a href="#top">↑ Back to top</a></p>

<a id="start"></a>

## Getting started

You need Node.js 24, npm and Docker.

**1. Get the code and start the database**

```bash
git clone https://github.com/Sherzod-006/gravityedu.git
cd gravityedu
docker compose up -d --wait
```

**2. Start the backend**

```bash
cd Code/backend
cp .env.example .env
npm install
npm run db:migrate
npm run start:dev
```

**3. Start the frontend in a new terminal**

```bash
cd gravityedu/Code/frontend
npm install
npm run dev
```

Open <http://localhost:5173> in your browser. Backend status: <http://localhost:3000/health>. Components: <http://localhost:5173/design>.

To see the school workspace, sign up on the site, then add your email to the sample school:

```bash
cd gravityedu/Code/backend
npm run db:seed -- email@example.com
```

<details>
<summary><b>Run the tests</b></summary>

Run these separately in `Code/backend` and `Code/frontend`. The database must be running, and the frontend E2E tests need Google Chrome installed.

```bash
npm run build
npm run lint
npm test
npm run test:e2e
```

</details>

<details>
<summary><b>Something not working?</b></summary>

| Problem | Solution |
|---|---|
| Port 5432, 3000 or 5173 is in use | Close the program using that port, or change the port in the configuration. |
| The backend cannot reach the database | Check that `docker compose ps` shows `db` as `healthy` and that `Code/backend/.env` exists. |

</details>

<p align="right"><a href="#top">↑ Back to top</a></p>

<a id="architecture"></a>

## Architecture

The backend is a modular monolith: one application, split into modules by business area.

```mermaid
flowchart LR
  U["Browser"] --> P["Public pages"] & M["Personal area"] & L["Platform admin"] & S["School workspace"]
  subgraph React
    P
    M
    L
    S
  end
  React --> N["NestJS API"] --> R["Prisma"] --> D[("PostgreSQL")]
```

| Part | Technology |
|---|---|
| Backend | NestJS 12, TypeScript 6 |
| Database | PostgreSQL 18, Prisma 7 |
| Frontend | React 19, Vite 8, React Router, TanStack Query, CSS Modules |
| Tests | Vitest, Supertest, Testing Library, Playwright, axe |

<details>
<summary><b>Folder structure</b></summary>

```text
gravityedu/
├── Code/
│   ├── backend/    # NestJS API and Prisma schema
│   └── frontend/   # React application
├── Plan/           # product and technical plan (in Uzbek)
├── docs/images/    # README images
└── docker-compose.yml
```

</details>

<p align="right"><a href="#top">↑ Back to top</a></p>

<a id="roadmap"></a>

## Roadmap

First a single school works end to end, then the system grows into a multi-school platform.

- [x] Technical and design foundation
- [ ] Teachers
- [ ] Classes
- [ ] Students
- [ ] Whole school: timetable, attendance, assignments, grades
- [ ] Multi-school platform

More, in Uzbek: [project plan](Plan/README.md) · [build guide](Plan/BUILD-GUIDE.md) · [decisions](Plan/QARORLAR.md)

---

No licence has been chosen yet. You are welcome to read the code; ask the author for permission before using it.

<p align="right"><a href="#top">↑ Back to top</a></p>
