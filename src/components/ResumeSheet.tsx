import type { CSSProperties } from 'react';
import { ExternalLink, Github } from 'lucide-react';
import {
  DEFAULT_RESUME_COLOR,
  SKILL_CATEGORY_META,
  getAllSkills,
  getResumeColorHsl,
  type ResumeColorThemeId,
  type ResumeData,
  type ResumeTemplate,
} from '../types/resume';

interface ResumeSheetProps {
  data: ResumeData;
  template?: ResumeTemplate;
  colorTheme?: ResumeColorThemeId;
  variant?: 'embedded' | 'page';
}

function hasText(value: string): boolean {
  return value.trim().length > 0;
}

export function ResumeSheet({
  data,
  template = 'classic',
  colorTheme = DEFAULT_RESUME_COLOR,
  variant = 'embedded',
}: ResumeSheetProps) {
  const { personal, summary, education, experience, projects, skills, links } = data;
  const accentHsl = getResumeColorHsl(colorTheme);
  const sheetStyle = { '--resume-accent': accentHsl } as CSSProperties;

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
    (p) =>
      hasText(p.title) ||
      p.techStack.length > 0 ||
      hasText(p.liveUrl) ||
      hasText(p.githubUrl) ||
      hasText(p.description)
  );

  const skillItems = getAllSkills(skills);
  const filledSkillGroups = SKILL_CATEGORY_META.filter(
    (cat) => skills[cat.key].length > 0
  );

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

  const summarySection = hasSummary ? (
    <section className="resume-section">
      <h3 className="resume-section__heading">Summary</h3>
      <p className="resume-summary">{summary}</p>
    </section>
  ) : null;

  const educationSection =
    filledEducation.length > 0 ? (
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
    ) : null;

  const experienceSection =
    filledExperience.length > 0 ? (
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
    ) : null;

  const projectsSection =
    filledProjects.length > 0 ? (
      <section className="resume-section">
        <h3 className="resume-section__heading">Projects</h3>
        <div className="preview-project-grid">
          {filledProjects.map((proj) => (
            <div key={proj.id} className="preview-project-card resume-entry">
              <div className="preview-project-card__top">
                <span className="resume-entry__title">
                  {proj.title.trim() || 'Untitled Project'}
                </span>

                {(hasText(proj.liveUrl) || hasText(proj.githubUrl)) && (
                  <div className="preview-project-links">
                    {hasText(proj.liveUrl) && (
                      <a
                        href={proj.liveUrl.trim()}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="preview-project-icon-link"
                        aria-label={`${proj.title.trim() || 'Project'} Live URL`}
                        title={proj.liveUrl.trim()}
                      >
                        <ExternalLink size={13} aria-hidden="true" />
                      </a>
                    )}
                    {hasText(proj.githubUrl) && (
                      <a
                        href={proj.githubUrl.trim()}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="preview-project-icon-link"
                        aria-label={`${proj.title.trim() || 'Project'} GitHub URL`}
                        title={proj.githubUrl.trim()}
                      >
                        <Github size={13} aria-hidden="true" />
                      </a>
                    )}
                  </div>
                )}
              </div>

              {hasText(proj.description) && (
                <p className="resume-summary">{proj.description}</p>
              )}

              {proj.techStack.length > 0 && (
                <div className="preview-pill-row">
                  {proj.techStack.map((tech) => (
                    <span key={tech} className="preview-pill">
                      {tech}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    ) : null;

  const skillsSection =
    filledSkillGroups.length > 0 ? (
      <section className="resume-section">
        <h3 className="resume-section__heading">Skills</h3>
        <div className="preview-skill-groups">
          {filledSkillGroups.map((cat) => (
            <div key={cat.key} className="preview-skill-group">
              <span className="preview-skill-group__label">{cat.label}</span>
              <div className="preview-pill-row">
                {skills[cat.key].map((skill) => (
                  <span key={skill} className="preview-pill">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    ) : null;

  const linksSection =
    linkItems.length > 0 ? (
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
    ) : null;

  return (
    <article
      className={`resume-sheet resume-template--${template} ${variant === 'page' ? 'resume-sheet--page' : ''}`}
      data-template={template}
      data-color={colorTheme}
      style={sheetStyle}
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
      ) : template === 'modern' ? (
        <div className="modern-layout">
          <aside className="modern-sidebar">
            {hasName && <h2 className="resume-name modern-sidebar__name">{personal.name}</h2>}

            {contactParts.length > 0 && (
              <section className="resume-section">
                <h3 className="resume-section__heading modern-sidebar__heading">Contact</h3>
                <div className="modern-sidebar__contact">
                  {contactParts.map((part, idx) => (
                    <span key={`${part}-${idx}`}>{part}</span>
                  ))}
                </div>
              </section>
            )}

            {filledSkillGroups.length > 0 && (
              <section className="resume-section">
                <h3 className="resume-section__heading modern-sidebar__heading">Skills</h3>
                <div className="preview-skill-groups">
                  {filledSkillGroups.map((cat) => (
                    <div key={cat.key} className="preview-skill-group">
                      <span className="preview-skill-group__label modern-sidebar__sublabel">
                        {cat.label}
                      </span>
                      <div className="preview-pill-row">
                        {skills[cat.key].map((skill) => (
                          <span key={skill} className="preview-pill modern-sidebar__pill">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {linkItems.length > 0 && (
              <section className="resume-section">
                <h3 className="resume-section__heading modern-sidebar__heading">Links</h3>
                <div className="resume-link-list modern-sidebar__links">
                  {linkItems.map((link) => (
                    <div key={link.label} className="resume-link-row">
                      <span className="resume-link-row__label">{link.label}:</span>
                      <span className="resume-link-row__value">{link.value}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </aside>

          <div className="modern-main">
            {summarySection}
            {experienceSection}
            {projectsSection}
            {educationSection}
          </div>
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

          {summarySection}
          {educationSection}
          {experienceSection}
          {projectsSection}
          {skillsSection}
          {linksSection}
        </>
      )}
    </article>
  );
}
