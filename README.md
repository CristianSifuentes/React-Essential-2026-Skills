# React Essential 2026 Skills Showcase

A senior-grade React 19 + TypeScript showcase built around two disciplines that define production-ready 2026 React codebases: **strict, boundary-driven TypeScript** and **perceived-performance engineering** through progressive, Suspense-based rendering.

![TypeScript](https://img.shields.io/badge/TypeScript-5.8%20strict-3178C6?logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-19.1-61DAFB?logo=react&logoColor=061620)
![Vite](https://img.shields.io/badge/Vite-7.0-646CFF?logo=vite&logoColor=white)
![License](https://img.shields.io/badge/License-Apache%202.0-blue)

## Table of Contents

- [Overview](#overview)
- [Mental Model](#mental-model)
- [Repository Structure](#repository-structure)
- [Core Concepts / Deep Dive](#core-concepts--deep-dive)
  - [Unknown-first parsing at the trust boundary](#1-unknown-first-parsing-at-the-trust-boundary)
  - [DTO to domain mapping](#2-dto-to-domain-mapping)
  - [Discriminated-union async state](#3-discriminated-union-async-state)
  - [Progressive rendering with `React.lazy` + `Suspense`](#4-progressive-rendering-with-reactlazy--suspense)
  - [Strict compiler configuration](#5-strict-compiler-configuration)
- [Getting Started](#getting-started)
- [Further Reading / Related Repos](#further-reading--related-repos)

## Overview

This is a small, single-page Vite application, but every file in it is written to demonstrate a specific, real-world skill rather than to ship a feature. The app itself is self-describing: `App.tsx` renders a "2026 Vision" section, then a "TypeScript Mastery in Practice" section, then a "Performance Perception Playbook" section, and finally a live `SkillFeed` that fetches, validates, maps, sorts, and renders two `DomainSkill` records — exercising the exact patterns the surrounding prose describes.

| Discipline | What it means here | Where |
|---|---|---|
| Strict TypeScript | `strict: true` plus `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noPropertyAccessFromIndexSignature` | `tsconfig.json` |
| Unknown-first parsing | Runtime payloads start as `unknown` and are validated field-by-field before use | `src/domain/mappers.ts` (`parseSkillResponse`) |
| DTO to domain boundary | Wire-shaped `SkillDto` is never rendered directly; it is mapped into `DomainSkill` | `src/domain/mappers.ts` (`mapSkillDto`) |
| Branded / nominal typing | `SkillId` is a template-literal branded type, not a bare `string` | `src/domain/types.ts` |
| Discriminated async state | No boolean soup (`isLoading && !isError && ...`) — one tagged union instead | `src/domain/types.ts` (`AsyncViewState`) |
| Progressive rendering | Route shell paints instantly; the live feed streams in behind `Suspense` | `src/App.tsx`, `src/ui/SkillFeed.tsx` |

## Mental Model

```mermaid
mindmap
  root((React Essential<br/>2026 Skills))
    Rendering
      React.lazy dynamic import
        src/App.tsx SkillFeed
      Suspense fallback
        skeleton cards, stable layout
      Staged content reveal
        hero → sections → live showcase
    State
      AsyncViewState union
        idle
        loading
        ready data
        error error
      Local component state
        useState in SkillFeed
      Derived state
        useMemo byImpact sort
    Architecture
      Domain boundary
        src/domain/types.ts
        src/domain/mappers.ts
      DTO to Domain mapping
        SkillDto → DomainSkill
        toSkillId branding
        toImpactBand derivation
      Unknown-first parsing
        parseSkillResponse
        field-level runtime checks
    Tooling
      TypeScript strict mode
        noUncheckedIndexedAccess
        exactOptionalPropertyTypes
        noPropertyAccessFromIndexSignature
      Vite build pipeline
        tsc -b then vite build
      Typecheck script
        tsc --noEmit
```

**Reading the diagram:** each branch corresponds to a real concern the code addresses — not a generic React syllabus. "Architecture" and "Tooling" are where the TypeScript-mastery half of the project lives; "Rendering" and "State" are where the performance-perception half lives; `SkillFeed` is the single component that exercises all four branches at once.

## Repository Structure

```text
src/
├── domain/
│   ├── types.ts          # SkillDto, DomainSkill, SkillId (branded), ImpactBand, AsyncViewState, ContentSection
│   └── mappers.ts         # toSkillId, toImpactBand, mapSkillDto, parseSkillResponse (unknown-first)
├── data/
│   └── mockApi.ts         # Simulated wire payload (unknown) + fetchShowcaseSkills()
├── ui/
│   └── SkillFeed.tsx      # useState<AsyncViewState<...>> + useMemo sort + lazy-loaded target
├── components/
│   ├── SkillCard.tsx      # Renders one DomainSkill (category label, proof points, impact)
│   └── TableOfContents.tsx# Renders ContentSection[] as an anchored nav list
├── App.tsx                 # Composition root: hero, sections, React.lazy(SkillFeed) + Suspense
├── main.tsx                 # StrictMode + createRoot bootstrap
└── styles.css
```

## Core Concepts / Deep Dive

### 1. Unknown-first parsing at the trust boundary

`src/data/mockApi.ts` deliberately types its raw payload as `unknown`, simulating an API response that hasn't been trusted yet:

```ts
const rawSkillPayload: unknown = [ /* ...skill records... */ ];

export const fetchShowcaseSkills = async (): Promise<readonly DomainSkill[]> => {
  await delay(700);
  const dtos = parseSkillResponse(rawSkillPayload);
  return dtos.map(mapSkillDto);
};
```

`parseSkillResponse` in `src/domain/mappers.ts` then walks the payload field by field — checking `Array.isArray`, `typeof item === 'object'`, and every required key — and throws a descriptive error the moment something doesn't match, rather than trusting a type assertion:

```ts
export const parseSkillResponse = (input: unknown): readonly SkillDto[] => {
  if (!Array.isArray(input)) {
    throw new Error('Expected an array response.');
  }
  return input.map((item): SkillDto => {
    if (typeof item !== 'object' || item === null) {
      throw new Error('Skill entry must be an object.');
    }
    const record = item as Record<string, unknown>;
    const { id, title, category, summary, impactScore, proofPoints } = record;
    if (
      typeof id !== 'string' ||
      typeof title !== 'string' ||
      (category !== 'typescript' && category !== 'performance') ||
      typeof summary !== 'string' ||
      typeof impactScore !== 'number' ||
      !Array.isArray(proofPoints) ||
      !proofPoints.every((point) => typeof point === 'string')
    ) {
      throw new Error(`Invalid skill record: ${JSON.stringify(record)}`);
    }
    return { id, title, category, summary, impactScore, proofPoints };
  });
};
```

This is the same discipline a Zod schema would give you, hand-rolled with plain TypeScript narrowing — useful when you want zero runtime dependencies for validation.

### 2. DTO to domain mapping

The project never renders a `SkillDto` directly. `mapSkillDto` translates the wire shape into a `DomainSkill`, and in the process **derives** a field that doesn't exist on the wire at all:

```ts
const toImpactBand = (impactScore: number): DomainSkill['impact'] =>
  impactScore >= 80 ? 'high' : 'medium';

export const mapSkillDto = (dto: SkillDto): DomainSkill => ({
  id: toSkillId(dto.id),
  title: dto.title,
  category: dto.category,
  summary: dto.summary,
  impact: toImpactBand(dto.impactScore),
  proofPoints: dto.proofPoints,
});
```

`toSkillId` additionally converts a plain `string` into the branded `SkillId` type (`\`skill-${string}\``) after asserting the `skill-` prefix — so anywhere `SkillId` is required in the codebase, a raw, unvalidated string cannot be passed by accident. If the upstream API ever changes its field names or shapes, only `mapSkillDto`/`parseSkillResponse` need to change — every component downstream (`SkillCard`, `SkillFeed`) keeps compiling against the stable `DomainSkill` contract.

### 3. Discriminated-union async state

`src/domain/types.ts` models loading state as a single tagged union instead of independent booleans:

```ts
export type AsyncViewState<TData, TError = string> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'ready'; data: TData }
  | { status: 'error'; error: TError };
```

`SkillFeed.tsx` switches on `state.status`, and TypeScript narrows `state.data` / `state.error` to be available only in the branch where they're valid:

```tsx
const [state, setState] = useState<AsyncViewState<readonly DomainSkill[]>>({ status: 'idle' });
...
if (state.status === 'loading' || state.status === 'idle') { /* skeleton */ }
if (state.status === 'error') { return <p className="error">{state.error}</p>; }
// here, TypeScript knows state.status === 'ready' and state.data exists
```

This makes illegal states — e.g. "loading and errored at the same time" — unrepresentable at the type level, which is the core payoff of discriminated unions over ad hoc boolean flags.

### 4. Progressive rendering with `React.lazy` + `Suspense`

`App.tsx` code-splits the live showcase out of the initial bundle and reveals it behind a stable-layout fallback:

```tsx
const SkillFeed = lazy(async () => {
  const module = await import('./ui/SkillFeed');
  return { default: module.SkillFeed };
});
...
<Suspense
  fallback={
    <div className="grid">
      <div className="card skeleton" />
      <div className="card skeleton" />
    </div>
  }
>
  <SkillFeed />
</Suspense>
```

The hero, the "2026 Vision" copy, and the `TableOfContents` all render synchronously and immediately, so the page has a meaningful first paint before `SkillFeed`'s chunk has even been requested. Inside `SkillFeed`, a second layer of perceived-performance work happens: `useMemo(() => byImpact(state.data), [state])` sorts skills by impact only when the data actually changes, keeping the render itself cheap once data arrives.

### 5. Strict compiler configuration

`tsconfig.json` goes beyond `strict: true`:

```json
{
  "strict": true,
  "noUncheckedIndexedAccess": true,
  "noFallthroughCasesInSwitch": true,
  "noImplicitOverride": true,
  "noPropertyAccessFromIndexSignature": true,
  "exactOptionalPropertyTypes": true
}
```

`noUncheckedIndexedAccess` forces every indexed/array access to be treated as possibly `undefined`; `exactOptionalPropertyTypes` prevents `{ prop?: string }` from silently accepting `{ prop: undefined }`; `noPropertyAccessFromIndexSignature` forces bracket notation for dynamic keys so typed and dynamic property access are never visually ambiguous. Together they close the exact gaps that let `any`-adjacent bugs hide in "strict" codebases that only set `strict: true`.

## Getting Started

```bash
npm install
npm run dev        # vite dev server
```

```bash
npm run typecheck  # tsc --noEmit
npm run build       # tsc -b && vite build
npm run preview     # preview the production build
```

## Further Reading / Related Repos

Part of a series of focused React 19 / TypeScript reference repositories by [Cristian Sifuentes](https://github.com/CristianSifuentes):

- [React-State-Data-Management](https://github.com/CristianSifuentes/React-State-Data-Management) — server-state vs. client-state, TanStack Query, Signals
- [Architectural-Server-Side-Paradigms](https://github.com/CristianSifuentes/Architectural-Server-Side-Paradigms) — React Server Components, streaming, edge, SSE
- [React-Advanced-Patterns-Performance](https://github.com/CristianSifuentes/React-Advanced-Patterns-Performance)
- [ACHooks](https://github.com/CristianSifuentes/ACHooks)
- [CRUP](https://github.com/CristianSifuentes/CRUP)
- [POptimizationCodeSplitting-](https://github.com/CristianSifuentes/POptimizationCodeSplitting-)
- [RCP](https://github.com/CristianSifuentes/RCP)
- [ILGState-](https://github.com/CristianSifuentes/ILGState-)
- [ATypeScript](https://github.com/CristianSifuentes/ATypeScript)
- [SAPatterns](https://github.com/CristianSifuentes/SAPatterns)
- [tsconfig_](https://github.com/CristianSifuentes/tsconfig_)
- [rxt-mastery_](https://github.com/CristianSifuentes/rxt-mastery_)
- [agentReact-](https://github.com/CristianSifuentes/agentReact-)
- [_ReactHooks](https://github.com/CristianSifuentes/_ReactHooks)
- [_PropDrillingReact](https://github.com/CristianSifuentes/_PropDrillingReact)
- [ReactAdvancedConceptsStudio_](https://github.com/CristianSifuentes/ReactAdvancedConceptsStudio_)

## License

Apache License 2.0 — see [LICENSE](./LICENSE).
