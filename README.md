# DeutschLex 🇩🇪

> German Language Lexical Intelligence Platform

DeutschLex is a comprehensive German language learning platform that provides instant grammatical analysis for any German word — articles, genders, declensions, conjugations, compound breakdowns, CEFR levels, and AI-powered grammar explanations in one place.

---

## Features

- 🔍 **Instant Word Lookup** — articles, gender, plurals, base forms
- 📊 **Declension Tables** — full case tables for nouns (Nominativ, Akkusativ, Dativ, Genitiv)
- 🔄 **Verb Conjugation** — all tenses including Konjunktiv and Imperativ
- 🧩 **Compound Word Breakdown** — decompose *Schultasche* → *Schule + Tasche*
- 🎓 **CEFR Classification** — A1 through C2 level tagging
- 🤖 **AI Grammar Tutor** — ask "Warum heißt es dem Haus?" and get an explanation
- 📝 **Quiz Generator** — articles, fill-in-the-blank, multiple choice
- 🔊 **Pronunciation** — IPA notation + audio
- ⭐ **Favorites & Learning Lists** — save and organize vocabulary

---

## Tech Stack

### Frontend
| Technology | Purpose |
|---|---|
| Next.js 14 (App Router) | React framework |
| TypeScript | Type safety |
| Tailwind CSS | Styling |
| shadcn/ui | Component library |
| Zustand | State management |
| React Query | Server state & caching |

### Backend
| Technology | Purpose |
|---|---|
| Spring Boot 3 (Java 21) | REST API |
| PostgreSQL | Primary database |
| Redis | Response caching |
| Elasticsearch | Full-text word search |
| Spring Security + JWT | Authentication |

### Infrastructure
| Technology | Purpose |
|---|---|
| Docker + Docker Compose | Local development |
| GitHub Actions | CI/CD |
| Nginx | Reverse proxy |

---

## Project Structure

```
deutschlex/
├── frontend/                  # Next.js application
│   ├── src/
│   │   ├── app/               # App Router pages
│   │   ├── components/
│   │   │   ├── ui/            # Base UI components
│   │   │   ├── word/          # Word detail components
│   │   │   ├── quiz/          # Quiz components
│   │   │   └── layout/        # Header, Footer, Nav
│   │   ├── hooks/             # Custom React hooks
│   │   ├── lib/               # API client, utils
│   │   ├── types/             # TypeScript interfaces
│   │   └── styles/            # Global styles
│   └── public/
│
├── backend/                   # Spring Boot application
│   └── src/main/java/com/deutschlex/
│       ├── controller/        # REST controllers
│       ├── service/           # Business logic
│       ├── repository/        # JPA repositories
│       ├── model/             # JPA entities
│       ├── dto/               # Request/Response DTOs
│       ├── config/            # Security, Redis, Swagger
│       └── exception/         # Global error handling
│
├── database/                  # SQL migrations & seeds
│   ├── migrations/
│   └── seeds/
│
├── docs/                      # Architecture & API docs
│   ├── api.md
│   ├── architecture.md
│   └── data-model.md
│
├── .github/
│   └── workflows/             # CI/CD pipelines
│
└── docker-compose.yml         # Local dev environment
```

---

## Getting Started

### Prerequisites

- Java 21+
- Node.js 20+
- Docker & Docker Compose
- PostgreSQL 15+
- Redis 7+

### 1. Clone the repository

```bash
git clone https://github.com/ravikirankor/deutschlex.git
cd deutschlex
```

### 2. Start infrastructure (PostgreSQL, Redis, Elasticsearch)

```bash
docker-compose up -d postgres redis elasticsearch
```

### 3. Start the backend

```bash
cd backend
./mvnw spring-boot:run
```

Backend runs at: `http://localhost:8080`

### 4. Start the frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at: `http://localhost:3000`

---

## API Overview

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/word/{word}` | Full lexical info for any word |
| GET | `/api/v1/noun/{word}` | Noun details + declension table |
| GET | `/api/v1/verb/{word}` | Verb conjugation table |
| GET | `/api/v1/adjective/{word}` | Adjective comparison forms |
| GET | `/api/v1/search?q={query}` | Autocomplete search |
| POST | `/api/v1/ai/explain` | AI grammar explanation |
| POST | `/api/v1/ai/quiz` | AI quiz generation |

Full API docs available at `http://localhost:8080/swagger-ui.html` when running locally.

---

## Data Sources

- [German Wiktionary](https://de.wiktionary.org/)
- [DWDS – Digitales Wörterbuch der deutschen Sprache](https://www.dwds.de/)
- [Open Multilingual WordNet](http://compling.hss.ntu.edu.sg/omw/)
- [OpenThesaurus](https://www.openthesaurus.de/)
- [GermaLemma](https://github.com/WZBSocialScienceCenter/germalemma)

---

## Roadmap

### Phase 1 — Core Dictionary *(current)*
- [ ] Word lookup (articles, plurals, gender)
- [ ] Verb conjugation tables
- [ ] Noun declension tables
- [ ] CEFR level tagging
- [ ] User authentication

### Phase 2 — AI & Audio
- [ ] AI Grammar Tutor
- [ ] Pronunciation (IPA + audio)
- [ ] Quiz generator
- [ ] Favorites & lists

### Phase 3 — Learning Platform
- [ ] Spaced repetition system
- [ ] Personalized learning paths
- [ ] Teacher portal & worksheet generator
- [ ] Mobile apps (Flutter)

---

## CEFR Levels

Words are tagged A1–C2 following the Common European Framework of Reference:

| Level | Description |
|-------|-------------|
| A1 | Beginner — basic everyday words |
| A2 | Elementary — common expressions |
| B1 | Intermediate — familiar topics |
| B2 | Upper-intermediate — complex topics |
| C1 | Advanced — nuanced expression |
| C2 | Mastery — full language proficiency |

---

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit your changes: `git commit -m "feat: add your feature"`
4. Push to the branch: `git push origin feature/your-feature`
5. Open a Pull Request

Please follow [Conventional Commits](https://www.conventionalcommits.org/) for commit messages.

---

## License

MIT License — see [LICENSE](LICENSE) for details.

---

## Contact

Built by [@ravikirankor](https://github.com/ravikirankor)
