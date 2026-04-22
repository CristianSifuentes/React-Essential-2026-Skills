import type { ContentSection } from '../domain/types';

type TableOfContentsProps = Readonly<{
  sections: readonly ContentSection[];
}>;

export const TableOfContents = ({ sections }: TableOfContentsProps): JSX.Element => {
  return (
    <aside className="toc card">
      <h2>Table of Contents</h2>
      <ol>
        {sections.map((section) => (
          <li key={section.id}>
            <a href={`#${section.id}`}>{section.heading}</a>
          </li>
        ))}
      </ol>
    </aside>
  );
};
