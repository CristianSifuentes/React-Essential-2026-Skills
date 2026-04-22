import type { DomainSkill, SkillDto, SkillId } from './types';

const toSkillId = (id: string): SkillId => {
  if (!id.startsWith('skill-')) {
    throw new Error(`Invalid id: ${id}`);
  }
  return id as SkillId;
};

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

    return {
      id,
      title,
      category,
      summary,
      impactScore,
      proofPoints,
    };
  });
};
