# React Essential 2026 Skills Showcase

An expert-level React + TypeScript project focused on two core 2026 skills:

- **TypeScript Mastery** with strict safety and architectural boundaries.
- **Performance Perception** through progressive rendering and fast-feeling UI.

## Table of Contents

1. [Why this project](#why-this-project)
2. [Tech stack](#tech-stack)
3. [TypeScript mastery highlights](#typescript-mastery-highlights)
4. [Performance perception highlights](#performance-perception-highlights)
5. [Run locally](#run-locally)

## Why this project

This app demonstrates how a modern React codebase should be built in 2026: strict type safety from API edge to domain logic, and UX patterns that make the app feel fast from first paint.

## Tech stack

- React 19 + Vite
- TypeScript strict mode
- Suspense + lazy loading
- DTO-to-domain mapping and unknown parsing

## TypeScript mastery highlights

- `strict: true` and additional safety flags enabled in `tsconfig.json`.
- No `any`; untrusted payloads are parsed from `unknown`.
- DTO ↔ domain mapper boundary pattern in `src/domain/mappers.ts`.
- Discriminated union async state model in `src/domain/types.ts`.

## Performance perception highlights

- `React.lazy` + `Suspense` for progressive delivery.
- Skeleton fallback cards to keep layout stable during loading.
- Fast initial meaningful paint with staged content reveal.

## Run locally

```bash
npm install
npm run dev
```
