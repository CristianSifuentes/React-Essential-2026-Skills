import type { DomainSkill } from '../domain/types';

type SkillCardProps = Readonly<{
  skill: DomainSkill;
}>;

const categoryLabel: Record<DomainSkill['category'], string> = {
  performance: 'Performance Perception',
  typescript: 'TypeScript Mastery',
};

export const SkillCard = ({ skill }: SkillCardProps): JSX.Element => {
  return (
    <article className="card skill-card" aria-live="polite">
      <header>
        <p className="chip">{categoryLabel[skill.category]}</p>
        <h3>{skill.title}</h3>
      </header>
      <p>{skill.summary}</p>
      <ul>
        {skill.proofPoints.map((point) => (
          <li key={point}>{point}</li>
        ))}
      </ul>
      <footer>
        <strong>Impact: {skill.impact}</strong>
      </footer>
    </article>
  );
};
