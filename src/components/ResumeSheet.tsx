import type { ResumeData, ResumeTemplate } from '../types/resume';
import { parseSkills } from '../utils/atsScoring';

interface ResumeSheetProps {
  data: ResumeData;
  template?: ResumeTemplate;
  variant?: 'embedded' | 'page';
}

function hasText(value: string): boolean {
  return value.trim().length > 0;
}

export function ResumeSheet({
  data,
  template = 'classic',
  variant = 'embedded',
}: ResumeSheetProps) {
  const { personal, summary, education, experience, projects, skills, links } = data;

  const hasName = hasText(personal.name);
  const contactParts = [personal.email, personal.phone, personal.location]
    .map((v) => v.trim())
    .filter(Boolean);
  const hasHeader = hasName || contactParts.length > 0;

  const hasSummary = hasText(summary);

  const filledEducation = education.filter(
    (e) =>
      hasText(e.school) ||
      hasText(e.degree) ||
      hasText(e.field) ||
      hasText(e.dates) ||
      hasText(e.location)
  );

  const filledExperience = experience.filter(
    (e) =>
      hasText(e.company) ||
      hasText(e.role) ||
      hasText(e.dates) ||
      hasText(e.location) ||
      hasText(e.highlights)
  );

  const filledProjects = projects.filter(
    (p) => hasText(p.name) || hasText(p.stack) || hasText(p.link) || hasText(p.description)
  );

  const skillItems = parseSkills(skills);

  const linkItems = [
    hasText(links.github) ? { label: 'GitHub', value: links.github.trim() } : null,
    hasText(links.linkedin) ? { label: 'LinkedIn', value: links.linkedin.trim() } : null,
  ].filter((item): item is { label: string; value: string } => item !== null);

  const hasAnyContent =
    hasHeader ||
    hasSummary ||
    filledEducation.length > 0 ||
    filledExperience.length > 0 ||
    filledProjects.length > 0 ||
    skillItems.length > 0 ||
    linkItems.length > 0;

  return (
    <article
      className={`resume-sheet resume-template--${template} ${variant === 'page' ? 'resume-sheet--page' : ''}`}
      data-template={template}
      aria-label={`Resume preview (${template} template)`}
    >
      {!hasAnyContent ? (
        <div className="resume-empty">
          <p className="resume-empty__title">Your resume preview is empty.</p>
          <p className="resume-empty__desc">
            Start typing in any section or click Load Sample Data to see your structured layout.
            Empty sections remain hidden automatically.
          </p>
        </div>
      ) : (
        <>
          {hasHeader && (
            <header className="resume-header">
              {hasName && <h2 className="resume-name">{personal.name}</h2>}
              {contactParts.length > 0 && (
                <div className="resume-contact">
                  {contactParts.map((part, idx) => (
                    <span key={`${part}-${idx}`}>
                      {idx > 0 && <span className="resume-contact__sep"> · </span>}
                      {part}
                    </span>
                  ))}
                </div>
              )}
            </header>
          )}

          {hasSummary && (
            <section className="resume-section">
              <h3 className="resume-section__heading">Summary</h3>
              <p className="resume-summary">{summary}</p>
            </section>
          )}

          {filledEducation.length > 0 && (
            <section className="resume-section">
              <h3 className="resume-section__heading">Education</h3>
              {filledEducation.map((edu) => {
                const degreeLine = [edu.degree.trim(), edu.field.trim()].filter(Boolean).join(', ');
                return (
                  <div key={edu.id} className="resume-entry">
                    <div className="resume-entry__top">
                      <span className="resume-entry__title">
                        {edu.school.trim() || 'Institution'}
                      </span>
                      {hasText(edu.dates) && (
                        <span className="resume-entry__meta">{edu.dates}</span>
                      )}
                    </div>
                    {(degreeLine || hasText(edu.location)) && (
                      <div className="resume-entry__sub">
                        <span>{degreeLine}</span>
                        {hasText(edu.location) && <span>{edu.location}</span>}
                      </div>
                    )}
                  </div>
                );
              })}
            </section>
          )}

          {filledExperience.length > 0 && (
            <section className="resume-section">
              <h3 className="resume-section__heading">Experience</h3>
              {filledExperience.map((item) => {
                const bullets = item.highlights
                  .split('\n')
                  .map((line) => line.replace(/^[-•*]\s*/, '').trim())
                  .filter(Boolean);

                return (
                  <div key={item.id} className="resume-entry">
                    <div className="resume-entry__top">
                      <span className="resume-entry__title">
                        {item.role.trim() || item.company.trim() || 'Experience'}
                      </span>
                      {hasText(item.dates) && (
                        <span className="resume-entry__meta">{item.dates}</span>
                      )}
                    </div>
                    {(hasText(item.company) || hasText(item.location)) && (
                      <div className="resume-entry__sub">
                        <span>{item.role.trim() ? item.company : ''}</span>
                        {hasText(item.location) && <span>{item.location}</span>}
                      </div>
                    )}
                    {bullets.length > 0 && (
                      <ul className="resume-bullets">
                        {bullets.map((line, i) => (
                          <li key={`${item.id}-b-${i}`}>{line}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </section>
          )}

          {filledProjects.length > 0 && (
            <section className="resume-section">
              <h3 className="resume-section__heading">Projects</h3>
              {filledProjects.map((proj) => (
                <div key={proj.id} className="resume-entry">
                  <div className="resume-entry__top">
                    <span className="resume-entry__title">
                      {proj.name.trim() || 'Project'}
                    </span>
                    {hasText(proj.stack) && (
                      <span className="resume-entry__meta">{proj.stack}</span>
                    )}
                  </div>
                  {hasText(proj.link) && (
                    <div className="resume-entry__link">{proj.link}</div>
                  )}
                  {hasText(proj.description) && (
                    <p className="resume-summary">{proj.description}</p>
                  )}
                </div>
              ))}
            </section>
          )}

          {skillItems.length > 0 && (
            <section className="resume-section">
              <h3 className="resume-section__heading">Skills</h3>
              <p className="resume-skills">{skillItems.join(' · ')}</p>
            </section>
          )}

          {linkItems.length > 0 && (
            <section className="resume-section">
              <h3 className="resume-section__heading">Links</h3>
              <div className="resume-link-list">
                {linkItems.map((link) => (
                  <div key={link.label} className="resume-link-row">
                    <span className="resume-link-row__label">{link.label}:</span>
                    <span className="resume-link-row__value">{link.value}</span>
                  </div>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </article>
  );
}
