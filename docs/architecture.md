# DeutschLex — Architecture

## Overview

```
┌─────────────────────────────────────────────────────┐
│                   Users / Clients                    │
│         Browser  •  Mobile App  •  API Consumers     │
└──────────────────────┬──────────────────────────────┘
                       │ HTTPS
┌──────────────────────▼──────────────────────────────┐
│                   Next.js Frontend                   │
│           (App Router • React 18 • TypeScript)       │
│  /search   /word/[lemma]   /learn   /quiz   /profile │
└──────────────────────┬──────────────────────────────┘
                       │ REST / JSON
┌──────────────────────▼──────────────────────────────┐
│              Spring Boot Backend API                  │
│         (Java 21 • Spring Boot 3 • JWT Auth)         │
│                                                      │
│  WordController  NounController  VerbController      │
│  AuthController  AIController    QuizController      │
│                                                      │
│  ┌────────────┐  ┌──────────┐  ┌──────────────────┐ │
│  │  Services  │  │  Redis   │  │  Elasticsearch   │ │
│  │  (Business │  │  Cache   │  │  (word search)   │ │
│  │   Logic)   │  │          │  │                  │ │
│  └─────┬──────┘  └──────────┘  └──────────────────┘ │
│        │                                             │
│  ┌─────▼──────────────────────────────────────────┐ │
│  │         JPA Repositories (Spring Data)          │ │
│  └─────────────────────────────────────────────────┘ │
└──────────────────────┬──────────────────────────────┘
                       │
┌──────────────────────▼──────────────────────────────┐
│                  PostgreSQL 15                       │
│  words • nouns • noun_cases • verbs • verb_forms     │
│  adjectives • definitions • examples • users         │
│  favorites • learning_lists                          │
└─────────────────────────────────────────────────────┘
```

## Request Flow — Word Lookup

```
1. User types "Haus" in the search box
2. Frontend debounces → GET /api/v1/search?q=haus (autocomplete)
3. User selects → GET /api/v1/word/Haus
4. Backend checks Redis cache
   └─ Cache hit  → return cached WordDetailResponse
   └─ Cache miss → query PostgreSQL
                   build response (noun info + case table)
                   cache in Redis (TTL: 1 hour)
                   return response
5. Frontend renders article (das), gender, case table, examples
```

## Caching Strategy

| Data type | Cache TTL | Rationale |
|-----------|-----------|-----------|
| Word detail | 1 hour | Rarely changes |
| Search results | 5 min | More dynamic |
| Verb conjugation | 1 hour | Static linguistic data |
| User favorites | No cache | User-specific |

## Authentication

- JWT access tokens (24h expiry)
- Refresh tokens (7 days, stored in httpOnly cookie)
- OAuth: Google, Apple
- All `/api/v1/user/*` routes require authentication
- Word lookup endpoints are public

## Elasticsearch Usage

Elasticsearch is used exclusively for search/autocomplete, not for storing canonical word data. PostgreSQL remains the source of truth.

Index: `deutschlex_words`
Fields indexed: `lemma`, `normalized_word`, `part_of_speech`, `cefr_level`
