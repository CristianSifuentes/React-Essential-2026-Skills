import { useEffect, useMemo, useState } from 'react';
import { fetchShowcaseSkills } from '../data/mockApi';
import type { AsyncViewState, DomainSkill } from '../domain/types';
import { SkillCard } from '../components/SkillCard';

const byImpact = (skills: readonly DomainSkill[]): readonly DomainSkill[] =>
  [...skills].sort((a, b) => (a.impact > b.impact ? -1 : 1));

export const SkillFeed = (): JSX.Element => {
  const [state, setState] = useState<AsyncViewState<readonly DomainSkill[]>>({ status: 'idle' });

  useEffect(() => {
    let active = true;
    setState({ status: 'loading' });

    fetchShowcaseSkills()
      .then((skills) => {
        if (active) {
          setState({ status: 'ready', data: skills });
        }
      })
      .catch((error: unknown) => {
        if (active) {
          const message = error instanceof Error ? error.message : 'Unknown error while loading skills.';
          setState({ status: 'error', error: message });
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const sortedSkills = useMemo(() => {
    if (state.status !== 'ready') {
      return [] as readonly DomainSkill[];
    }
    return byImpact(state.data);
  }, [state]);

  if (state.status === 'loading' || state.status === 'idle') {
    return (
      <section className="grid" aria-busy="true" aria-label="Loading skills">
        <div className="card skeleton" />
        <div className="card skeleton" />
      </section>
    );
  }

  if (state.status === 'error') {
    return <p className="error">{state.error}</p>;
  }

  return (
    <section className="grid" aria-label="Skill highlights">
      {sortedSkills.map((skill) => (
        <SkillCard key={skill.id} skill={skill} />
      ))}
    </section>
  );
};
