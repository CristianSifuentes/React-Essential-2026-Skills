export type SkillCategory = 'typescript' | 'performance';

export type SkillDto = Readonly<{
  id: string;
  title: string;
  category: SkillCategory;
  summary: string;
  impactScore: number;
  proofPoints: readonly string[];
}>;

export type DomainSkill = Readonly<{
  id: SkillId;
  title: string;
  category: SkillCategory;
  summary: string;
  impact: ImpactBand;
  proofPoints: readonly string[];
}>;

export type SkillId = `skill-${string}`;

export type ImpactBand = 'high' | 'medium';

export type AsyncViewState<TData, TError = string> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'ready'; data: TData }
  | { status: 'error'; error: TError };

export type ContentSection = Readonly<{
  id: string;
  heading: string;
  lead: string;
  points: readonly string[];
}>;
