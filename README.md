<div align="center">

# 🎬 MediaRate

**A full-stack app for rating movies, TV shows, manga, light novels and books**

### [🌐 mediarate.co](https://mediarate.co)

![Next.js](https://img.shields.io/badge/Next_js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![NestJS](https://img.shields.io/badge/Nest_JS-E0234E?style=for-the-badge&logo=nestjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-2D3748?style=for-the-badge&logo=prisma&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![Caddy](https://img.shields.io/badge/Caddy-1F88C0?style=for-the-badge&logo=caddy&logoColor=white)
![GitHub Actions](https://img.shields.io/badge/GitHub_Actions-2088FF?style=for-the-badge&logo=githubactions&logoColor=white)

[![Status](https://img.shields.io/badge/status-live-brightgreen?style=flat-square)](https://mediarate.co)
![License](https://img.shields.io/badge/license-MIT-green?style=flat-square)

</div>

---

> [!NOTE]
> This repository is a public, trimmed-down version of MediaRate kept for my portfolio.
> The live site at [mediarate.co](https://mediarate.co) runs from a private repository
> with additional features and infrastructure that are not published here.

## Screenshots

| Home | Discover |
| --- | --- |
| ![Home page](docs/screenshots/home.png) | ![Discover page](docs/screenshots/discover.png) |
| **Media page** | **Profile** |
| ![Media page](docs/screenshots/media.png) | ![Profile page](docs/screenshots/profile.png) |

## About

MediaRate lets users discover movies and TV shows (powered by the [TMDB API](https://developer.themoviedb.org/docs/getting-started)) manga and light novels (powered by the [AniList API](https://docs.anilist.co)), rate them from 1 to 10, write reviews and see what other people think.

Built with the help of [Claude Code](https://claude.com/claude-code).

## Features

**Media & reviews**

- **Discover** - movies, TV shows, manga, light novels and books with title search, filters (release year, minimum rating) and sorting (top rated, source rating, recently added, release date)
- **Fast search** - title search backed by a PostgreSQL trigram index
- **Suggest media** - search TMDB (movies, TV shows) or AniList (manga, light novels) or Open Library (books) for titles that aren't in the catalog yet and add them
- **Ratings & reviews** - a 1-10 rating with an optional written review, one per user per title
- **Fair ranking** - ratings are aggregated by database triggers, and "Top rated" uses a Bayesian average, so a single 10/10 can't beat a hundred 9/10s
- **Review feeds** - latest reviews on the home page and every user's reviews on their profile

**Users**

- **Authentication** - JWT (access + refresh tokens in httpOnly cookies), refresh token rotation, immediate revocation on logout
- **SSR-aware auth** - tokens are refreshed in the Next.js proxy, so authenticated requests work both on the client and in server components
- **User profiles** - avatar and banner uploads (converted to WebP), profile editing
- **Rate limiting** - per client IP, with stricter limits on writes and external searches

**Engineering**

- **Media providers** - every media type is backed by a provider behind one interface (TMDB for movies and TV shows, AniList for manga and light novels, Open Library for books), so a new source is one provider class. AniList and Open Library searches are cached in Redis to stay within its rate limit
- **Tests** - unit tests and integration tests against a real PostgreSQL database, run in CI
- **API docs** - OpenAPI (Swagger), with frontend types generated from the schema
- **Continuous deployment** - every push to `main` is checked, built into Docker images and deployed with migrations, health checks and automatic rollback

## Architecture

```
Browser ──HTTPS──► Caddy ─┬─ /api/v1, /uploads ──► NestJS API ──► PostgreSQL
                          └─ everything else ────► Next.js (SSR) ──► NestJS API
```

**Frontend** - Next.js (App Router), React, TanStack Query, Zustand, Zod, Tailwind CSS. Structured with Feature-Sliced Design

**Backend** - NestJS with a layered architecture (controllers, services, repositories), Prisma, PostgreSQL

**Infrastructure** - Docker Compose, Caddy (automatic HTTPS, HTTP/3), GitHub Actions, GitHub Container Registry

## Deployment

The site runs on a single VPS:

- `docker-compose.prod.yml` - PostgreSQL, a one-off migration container, the API, the Next.js server and Caddy. Only Caddy is open to the internet
- `.github/workflows/ci.yml` - lint, typecheck, build and tests for both apps
- `.github/workflows/deploy.yml` - after CI passes on `main`, builds the images, pushes them to GHCR and runs `deploy.sh` on the server over SSH, with a key that can run nothing else
- `deploy.sh` - pulls the new images and runs the migrations while the old version is still serving, then switches the containers once their health checks pass, and returns to the previous version if the new one doesn't start

## Getting started

### Prerequisites

- Node.js and pnpm
- Docker (with docker-compose)
- A free TMDB api key (manga, light novels and books need no key, the AniList and Open Library APIs are public)

### 1. Clone the repository

```bash
git clone https://github.com/execute-e/mediarate.git
cd mediarate
```

### 2. Backend

```bash
cd mediarate-backend
pnpm install
pnpm prisma:generate
docker compose up -d
pnpm prisma:migrate:dev
docker compose stop
cp .env.development.local.example .env.development.local # add your tmdb api key here
pnpm dev
```

### 3. Frontend

```bash
cd ../mediarate-frontend
pnpm install
pnpm gen:api-types # with running backend
pnpm dev
```

Default development settings are already in `.env.development` - no extra setup needed.

### Tests

```bash
cd mediarate-backend
pnpm test          # unit tests
pnpm test:db:up    # starts the test database
pnpm test:int      # integration tests
```

## Roadmap

- [x] Project setup & architecture
- [x] Authentication (JWT + refresh tokens, SSR support)
- [x] User profiles
- [x] Media
- [x] Ratings & reviews
- [x] Search & filters
- [x] Tests
- [x] Deployment
- [ ] Other types of media (books, comics)

## License

MIT
