import type { ResumeData } from '../types/resume';

interface ResumeSheetProps {
  data: ResumeData;
  variant?: 'embedded' | 'page';
}

function hasText(value: string): boolean {
  return value.trim().length > 0;
}

export function ResumeSheet({ data, variant = 'embedded' }: ResumeSheetProps) {
  const { personal, summary, education, experience, projects, skills, links } = data;

  const contactParts = [personal.email, personal.phone, personal.location]
    .map((v) => v.trim())
    .filter(Boolean);

  const linkParts = [
    links.github.trim() ? `GitHub: ${links.github.trim()}` : '',
    links.linkedin.trim() ? `LinkedIn: ${links.linkedin.trim()}` : '',
  ].filter(Boolean);

  const filledEducation = education.filter(
    (e) => hasText(e.school) || hasText(e.degree) || hasText(e.field) || hasText(e.dates) || hasText(e.location)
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

  const skillItems = skills
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <article
      className={`resume-sheet ${variant === 'page' ? 'resume-sheet--page' : ''}`}
      aria-label="Resume preview"
    >
      {/* Header */}
      <header className="resume-header">
        <h2 className={`resume-name ${hasText(personal.name) ? '' : 'is-placeholder'}`}>
          {hasText(personal.name) ? personal.name : 'Your Full Name'}
        </h2>

        {contactParts.length > 0 ? (
          <div className="resume-contact">
            {contactParts.map((part, idx) => (
              <span key={`${part}-${idx}`}>
                {idx > 0 && <span className="resume-contact__sep"> · </span>}
                {part}
              </span>
            ))}
          </div>
        ) : (
          <div className="resume-contact">
            <span className="resume-placeholder-text">
              email@example.com · Phone · Location
            </span>
          </div>
        )}

        {linkParts.length > 0 && (
          <div className="resume-links">
            {linkParts.map((part, idx) => (
              <span key={`${part}-${idx}`}>{part}</span>
            ))}
          </div>
        )}
      </header>

      {/* Summary */}
      <section className="resume-section">
        <h3 className="resume-section__heading">Summary</h3>
        {hasText(summary) ? (
          <p className="resume-summary">{summary}</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }} aria-hidden="true">
            <div className="resume-placeholder-line" style={{ width: '96%' }} />
            <div className="resume-placeholder-line" style={{ width: '88%' }} />
            <div className="resume-placeholder-line" style={{ width: '64%' }} />
          </div>
        )}
      </section>

      {/* Experience */}
      <section className="resume-section">
        <h3 className="resume-section__heading">Experience</h3>
        {filledExperience.length > 0 ? (
          filledExperience.map((item) => {
            const bullets = item.highlights
              .split('\n')
              .map((line) => line.replace(/^[-•*]\s*/, '').trim())
              .filter(Boolean);

            return (
              <div key={item.id} className="resume-entry">
                <div className="resume-entry__top">
                  <span className="resume-entry__title">
                    {item.role.trim() || 'Role Title'}
                  </span>
                  {hasText(item.dates) && (
                    <span className="resume-entry__meta">{item.dates}</span>
                  )}
                </div>
                {(hasText(item.company) || hasText(item.location)) && (
                  <div className="resume-entry__sub">
                    <span>{item.company}</span>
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
          })
        ) : (
          <p className="resume-placeholder-text">
            Add experience entries in the builder to populate this section.
          </p>
        )}
      </section>

      {/* Projects */}
      <section className="resume-section">
        <h3 className="resume-section__heading">Projects</h3>
        {filledProjects.length > 0 ? (
          filledProjects.map((proj) => (
            <div key={proj.id} className="resume-entry">
              <div className="resume-entry__top">
                <span className="resume-entry__title">
                  {proj.name.trim() || 'Project Name'}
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
          ))
        ) : (
          <p className="resume-placeholder-text">
            Add project entries in the builder to populate this section.
          </p>
        )}
      </section>

      {/* Education */}
      <section className="resume-section">
        <h3 className="resume-section__heading">Education</h3>
        {filledEducation.length > 0 ? (
          filledEducation.map((edu) => {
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
          })
        ) : (
          <p className="resume-placeholder-text">
            Add education entries in the builder to populate this section.
          </p>
        )}
      </section>

      {/* Skills */}
      <section className="resume-section">
        <h3 className="resume-section__heading">Skills</h3>
        {skillItems.length > 0 ? (
          <p className="resume-skills">{skillItems.join(' · ')}</p>
        ) : (
          <p className="resume-placeholder-text">
            Enter comma-separated skills to display them here.
          </p>
        )}
      </section>
    </article>
  );
}
