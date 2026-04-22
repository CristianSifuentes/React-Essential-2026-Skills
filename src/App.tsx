import { Suspense, lazy } from 'react';
import type { ContentSection } from './domain/types';
import { TableOfContents } from './components/TableOfContents';

const SkillFeed = lazy(async () => {
  const module = await import('./ui/SkillFeed');
  return { default: module.SkillFeed };
});

const sections: readonly ContentSection[] = [
  {
    id: 'vision',
    heading: '2026 Vision',
    lead: 'A production React strategy focused on robust type systems and instant-feeling UX.',
    points: [
      'Strict TypeScript enables fearless refactoring.',
      'Perceived performance builds trust before full data arrives.',
      'Architectural boundaries keep large teams aligned.'
    ]
  },
  {
    id: 'typescript',
    heading: 'TypeScript Mastery in Practice',
    lead: 'Strict mode, unknown-first parsing, and resilient domain modeling eliminate fragile assumptions.',
    points: [
      'Use DTO -> domain mappers to isolate API drift.',
      'Prefer discriminated unions over boolean flag soup.',
      'Leverage utility types for reusable component contracts.'
    ]
  },
  {
    id: 'performance',
    heading: 'Performance Perception Playbook',
    lead: 'Deliver meaningful UI immediately with progressive loading and lightweight fallbacks.',
    points: [
      'Suspense boundaries reveal core content first.',
      'Skeleton placeholders preserve visual stability.',
      'Deferred sections reduce cognitive waiting.'
    ]
  }
];

export const App = (): JSX.Element => {
  return (
    <main className="layout">
      <header className="hero card">
        <p className="chip">React Essential 2026 Skills</p>
        <h1>Type-Safe Architecture + Perceived Speed Showcase</h1>
        <p>
          This project demonstrates senior-grade TypeScript boundaries and performance perception patterns
          for modern React applications.
        </p>
      </header>

      <TableOfContents sections={sections} />

      {sections.map((section) => (
        <section key={section.id} id={section.id} className="card section">
          <h2>{section.heading}</h2>
          <p>{section.lead}</p>
          <ul>
            {section.points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </section>
      ))}

      <section id="showcase">
        <h2>Live Skill Showcase</h2>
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
      </section>
    </main>
  );
};
