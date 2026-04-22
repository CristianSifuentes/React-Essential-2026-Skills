import { mapSkillDto, parseSkillResponse } from '../domain/mappers';
import type { DomainSkill } from '../domain/types';

const rawSkillPayload: unknown = [
  {
    id: 'skill-typescript-boundaries',
    title: 'TypeScript Boundary Architecture',
    category: 'typescript',
    summary:
      'Model APIs as DTOs and map into trusted domain types. This removes hidden null/shape bugs at scale.',
    impactScore: 92,
    proofPoints: [
      'strict: true + exactOptionalPropertyTypes',
      'unknown parsing before runtime usage',
      'discriminated unions for async lifecycle'
    ]
  },
  {
    id: 'skill-performance-perception',
    title: 'Perceived Performance Engineering',
    category: 'performance',
    summary:
      'Use suspense boundaries, progressive reveal, and skeleton UIs to deliver instant feedback even under slow networks.',
    impactScore: 89,
    proofPoints: [
      'streaming-like section loading',
      'progressive rendering with Suspense fallback',
      'stable keys + memoized derivations'
    ]
  }
];

const delay = (ms: number): Promise<void> =>
  new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });

export const fetchShowcaseSkills = async (): Promise<readonly DomainSkill[]> => {
  await delay(700);
  const dtos = parseSkillResponse(rawSkillPayload);
  return dtos.map(mapSkillDto);
};
