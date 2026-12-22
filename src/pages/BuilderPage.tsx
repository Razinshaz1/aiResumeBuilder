import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Plus, Trash2 } from 'lucide-react';
import { AppNav } from '../components/AppNav';
import { AtsScoreCard } from '../components/AtsScoreCard';
import { ResumeSheet } from '../components/ResumeSheet';
import { TemplateTabs } from '../components/TemplateTabs';
import { useResume } from '../store/ResumeContext';
import { calculateAtsScore } from '../utils/atsScoring';
import { analyzeBullets } from '../utils/bulletGuidance';

function BulletGuidance({ text, idPrefix }: { text: string; idPrefix: string }) {
  const items = analyzeBullets(text);
  if (items.length === 0) return null;

  const lineCount = text.split('\n').filter((l) => l.trim().length > 0).length;

  return (
    <div className="bullet-guidance" aria-live="polite">
      {items.map((item) => (
        <p key={`${idPrefix}-${item.index}`} className="bullet-guidance__item">
          {lineCount > 1 && (
            <span className="bullet-guidance__num">Bullet {item.index}:</span>
          )}{' '}
          {item.suggestions.join(' ')}
        </p>
      ))}
    </div>
  );
}

export function BuilderPage() {
  const {
    resume,
    template,
    lastSavedAt,
    setTemplate,
    updatePersonal,
    updateSummary,
    updateSkills,
    updateLinks,
    addEducation,
    updateEducation,
    removeEducation,
    addExperience,
    updateExperience,
    removeExperience,
    addProject,
    updateProject,
    removeProject,
    loadSampleData,
    clearResume,
  } = useResume();

  const atsReport = useMemo(() => calculateAtsScore(resume), [resume]);

  return (
    <div className="app-shell">
      <AppNav />

      <section className="builder-header">
        <div className="builder-header__inner">
          <div className="builder-header__titles">
            <span className="context-kicker">Resume Workspace</span>
            <h1 className="context-title">Builder</h1>
            <p className="context-subtitle">
              Fill each section on the left to update the structured live preview on the right.
            </p>
          </div>

          <div className="builder-header__actions">
            {lastSavedAt && (
              <span className="autosave-status" aria-live="polite">
                Auto-saved
              </span>
            )}
            <button type="button" className="btn" onClick={clearResume}>
              Clear
            </button>
            <button type="button" className="btn btn-primary" onClick={loadSampleData}>
              <FileText size={15} aria-hidden="true" />
              <span>Load Sample Data</span>
            </button>
          </div>
        </div>
      </section>

      <div className="builder-layout">
        {/* Left column — Form sections */}
        <main className="builder-form-col" aria-label="Resume form">
          {/* Personal Info */}
          <section className="form-section" aria-labelledby="sec-personal">
            <div className="form-section__header">
              <h2 className="form-section__title" id="sec-personal">
                Personal Info
              </h2>
            </div>

            <div className="form-grid-2">
              <div className="field-group">
                <label className="field-label" htmlFor="personal-name">
                  Full Name
                </label>
                <input
                  id="personal-name"
                  type="text"
                  className="input"
                  placeholder="Aarav Mehta"
                  value={resume.personal.name}
                  onChange={(e) => updatePersonal({ name: e.target.value })}
                />
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="personal-email">
                  Email
                </label>
                <input
                  id="personal-email"
                  type="email"
                  className="input"
                  placeholder="aarav@example.com"
                  value={resume.personal.email}
                  onChange={(e) => updatePersonal({ email: e.target.value })}
                />
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="personal-phone">
                  Phone
                </label>
                <input
                  id="personal-phone"
                  type="tel"
                  className="input"
                  placeholder="+91 98765 43210"
                  value={resume.personal.phone}
                  onChange={(e) => updatePersonal({ phone: e.target.value })}
                />
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="personal-location">
                  Location
                </label>
                <input
                  id="personal-location"
                  type="text"
                  className="input"
                  placeholder="Bengaluru, India"
                  value={resume.personal.location}
                  onChange={(e) => updatePersonal({ location: e.target.value })}
                />
              </div>
            </div>
          </section>

          {/* Summary */}
          <section className="form-section" aria-labelledby="sec-summary">
            <div className="form-section__header">
              <h2 className="form-section__title" id="sec-summary">
                Summary
              </h2>
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="resume-summary">
                Professional Summary
              </label>
              <textarea
                id="resume-summary"
                className="textarea"
                rows={4}
                style={{ minHeight: '112px' }}
                placeholder="Write a concise overview of your background, focus areas, and impact..."
                value={resume.summary}
                onChange={(e) => updateSummary(e.target.value)}
              />
            </div>
          </section>

          {/* Education */}
          <section className="form-section" aria-labelledby="sec-education">
            <div className="form-section__header">
              <h2 className="form-section__title" id="sec-education">
                Education
              </h2>
              <button type="button" className="btn btn-sm" onClick={addEducation}>
                <Plus size={14} aria-hidden="true" />
                <span>Add Education</span>
              </button>
            </div>

            {resume.education.map((entry, idx) => (
              <div key={entry.id} className="entry-card">
                <div className="entry-card__head">
                  <span className="entry-card__tag">Education {String(idx + 1).padStart(2, '0')}</span>
                  {resume.education.length > 1 && (
                    <button
                      type="button"
                      className="btn btn-sm btn-ghost"
                      onClick={() => removeEducation(entry.id)}
                      aria-label={`Remove education entry ${idx + 1}`}
                    >
                      <Trash2 size={13} aria-hidden="true" />
                      <span>Remove</span>
                    </button>
                  )}
                </div>

                <div className="form-grid-2">
                  <div className="field-group">
                    <label className="field-label" htmlFor={`edu-school-${entry.id}`}>
                      School / University
                    </label>
                    <input
                      id={`edu-school-${entry.id}`}
                      type="text"
                      className="input"
                      placeholder="University name"
                      value={entry.school}
                      onChange={(e) => updateEducation(entry.id, { school: e.target.value })}
                    />
                  </div>

                  <div className="field-group">
                    <label className="field-label" htmlFor={`edu-dates-${entry.id}`}>
                      Dates
                    </label>
                    <input
                      id={`edu-dates-${entry.id}`}
                      type="text"
                      className="input"
                      placeholder="2019 — 2023"
                      value={entry.dates}
                      onChange={(e) => updateEducation(entry.id, { dates: e.target.value })}
                    />
                  </div>

                  <div className="field-group">
                    <label className="field-label" htmlFor={`edu-degree-${entry.id}`}>
                      Degree
                    </label>
                    <input
                      id={`edu-degree-${entry.id}`}
                      type="text"
                      className="input"
                      placeholder="B.Tech"
                      value={entry.degree}
                      onChange={(e) => updateEducation(entry.id, { degree: e.target.value })}
                    />
                  </div>

                  <div className="field-group">
                    <label className="field-label" htmlFor={`edu-field-${entry.id}`}>
                      Field of Study
                    </label>
                    <input
                      id={`edu-field-${entry.id}`}
                      type="text"
                      className="input"
                      placeholder="Computer Science"
                      value={entry.field}
                      onChange={(e) => updateEducation(entry.id, { field: e.target.value })}
                    />
                  </div>
                </div>

                <div className="field-group">
                  <label className="field-label" htmlFor={`edu-location-${entry.id}`}>
                    Location
                  </label>
                  <input
                    id={`edu-location-${entry.id}`}
                    type="text"
                    className="input"
                    placeholder="City, Country"
                    value={entry.location}
                    onChange={(e) => updateEducation(entry.id, { location: e.target.value })}
                  />
                </div>
              </div>
            ))}
          </section>

          {/* Experience */}
          <section className="form-section" aria-labelledby="sec-experience">
            <div className="form-section__header">
              <h2 className="form-section__title" id="sec-experience">
                Experience
              </h2>
              <button type="button" className="btn btn-sm" onClick={addExperience}>
                <Plus size={14} aria-hidden="true" />
                <span>Add Experience</span>
              </button>
            </div>

            {resume.experience.map((entry, idx) => (
              <div key={entry.id} className="entry-card">
                <div className="entry-card__head">
                  <span className="entry-card__tag">Experience {String(idx + 1).padStart(2, '0')}</span>
                  {resume.experience.length > 1 && (
                    <button
                      type="button"
                      className="btn btn-sm btn-ghost"
                      onClick={() => removeExperience(entry.id)}
                      aria-label={`Remove experience entry ${idx + 1}`}
                    >
                      <Trash2 size={13} aria-hidden="true" />
                      <span>Remove</span>
                    </button>
                  )}
                </div>

                <div className="form-grid-2">
                  <div className="field-group">
                    <label className="field-label" htmlFor={`exp-role-${entry.id}`}>
                      Role / Title
                    </label>
                    <input
                      id={`exp-role-${entry.id}`}
                      type="text"
                      className="input"
                      placeholder="Software Engineer"
                      value={entry.role}
                      onChange={(e) => updateExperience(entry.id, { role: e.target.value })}
                    />
                  </div>

                  <div className="field-group">
                    <label className="field-label" htmlFor={`exp-company-${entry.id}`}>
                      Company
                    </label>
                    <input
                      id={`exp-company-${entry.id}`}
                      type="text"
                      className="input"
                      placeholder="Company name"
                      value={entry.company}
                      onChange={(e) => updateExperience(entry.id, { company: e.target.value })}
                    />
                  </div>

                  <div className="field-group">
                    <label className="field-label" htmlFor={`exp-dates-${entry.id}`}>
                      Dates
                    </label>
                    <input
                      id={`exp-dates-${entry.id}`}
                      type="text"
                      className="input"
                      placeholder="Jul 2023 — Present"
                      value={entry.dates}
                      onChange={(e) => updateExperience(entry.id, { dates: e.target.value })}
                    />
                  </div>

                  <div className="field-group">
                    <label className="field-label" htmlFor={`exp-location-${entry.id}`}>
                      Location
                    </label>
                    <input
                      id={`exp-location-${entry.id}`}
                      type="text"
                      className="input"
                      placeholder="Remote or City"
                      value={entry.location}
                      onChange={(e) => updateExperience(entry.id, { location: e.target.value })}
                    />
                  </div>
                </div>

                <div className="field-group">
                  <label className="field-label" htmlFor={`exp-highlights-${entry.id}`}>
                    Highlights (one bullet per line)
                  </label>
                  <textarea
                    id={`exp-highlights-${entry.id}`}
                    className="textarea"
                    rows={4}
                    style={{ minHeight: '96px' }}
                    placeholder="Key accomplishments and responsibilities..."
                    value={entry.highlights}
                    onChange={(e) => updateExperience(entry.id, { highlights: e.target.value })}
                  />
                  <BulletGuidance text={entry.highlights} idPrefix={`exp-${entry.id}`} />
                </div>
              </div>
            ))}
          </section>

          {/* Projects */}
          <section className="form-section" aria-labelledby="sec-projects">
            <div className="form-section__header">
              <h2 className="form-section__title" id="sec-projects">
                Projects
              </h2>
              <button type="button" className="btn btn-sm" onClick={addProject}>
                <Plus size={14} aria-hidden="true" />
                <span>Add Project</span>
              </button>
            </div>

            {resume.projects.map((entry, idx) => (
              <div key={entry.id} className="entry-card">
                <div className="entry-card__head">
                  <span className="entry-card__tag">Project {String(idx + 1).padStart(2, '0')}</span>
                  {resume.projects.length > 1 && (
                    <button
                      type="button"
                      className="btn btn-sm btn-ghost"
                      onClick={() => removeProject(entry.id)}
                      aria-label={`Remove project entry ${idx + 1}`}
                    >
                      <Trash2 size={13} aria-hidden="true" />
                      <span>Remove</span>
                    </button>
                  )}
                </div>

                <div className="form-grid-2">
                  <div className="field-group">
                    <label className="field-label" htmlFor={`proj-name-${entry.id}`}>
                      Project Name
                    </label>
                    <input
                      id={`proj-name-${entry.id}`}
                      type="text"
                      className="input"
                      placeholder="Project title"
                      value={entry.name}
                      onChange={(e) => updateProject(entry.id, { name: e.target.value })}
                    />
                  </div>

                  <div className="field-group">
                    <label className="field-label" htmlFor={`proj-stack-${entry.id}`}>
                      Stack / Tools
                    </label>
                    <input
                      id={`proj-stack-${entry.id}`}
                      type="text"
                      className="input"
                      placeholder="React, TypeScript"
                      value={entry.stack}
                      onChange={(e) => updateProject(entry.id, { stack: e.target.value })}
                    />
                  </div>
                </div>

                <div className="field-group">
                  <label className="field-label" htmlFor={`proj-link-${entry.id}`}>
                    Link
                  </label>
                  <input
                    id={`proj-link-${entry.id}`}
                    type="text"
                    className="input"
                    placeholder="https://github.com/..."
                    value={entry.link}
                    onChange={(e) => updateProject(entry.id, { link: e.target.value })}
                  />
                </div>

                <div className="field-group">
                  <label className="field-label" htmlFor={`proj-desc-${entry.id}`}>
                    Description
                  </label>
                  <textarea
                    id={`proj-desc-${entry.id}`}
                    className="textarea"
                    rows={3}
                    style={{ minHeight: '80px' }}
                    placeholder="Briefly describe what you built..."
                    value={entry.description}
                    onChange={(e) => updateProject(entry.id, { description: e.target.value })}
                  />
                  <BulletGuidance text={entry.description} idPrefix={`proj-${entry.id}`} />
                </div>
              </div>
            ))}
          </section>

          {/* Skills */}
          <section className="form-section" aria-labelledby="sec-skills">
            <div className="form-section__header">
              <h2 className="form-section__title" id="sec-skills">
                Skills
              </h2>
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="resume-skills">
                Comma-separated skills
              </label>
              <input
                id="resume-skills"
                type="text"
                className="input"
                placeholder="TypeScript, React, Node.js, PostgreSQL, Git"
                value={resume.skills}
                onChange={(e) => updateSkills(e.target.value)}
              />
            </div>
          </section>

          {/* Links */}
          <section className="form-section" aria-labelledby="sec-links">
            <div className="form-section__header">
              <h2 className="form-section__title" id="sec-links">
                Links
              </h2>
            </div>

            <div className="form-grid-2">
              <div className="field-group">
                <label className="field-label" htmlFor="link-github">
                  GitHub
                </label>
                <input
                  id="link-github"
                  type="text"
                  className="input"
                  placeholder="https://github.com/username"
                  value={resume.links.github}
                  onChange={(e) => updateLinks({ github: e.target.value })}
                />
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="link-linkedin">
                  LinkedIn
                </label>
                <input
                  id="link-linkedin"
                  type="text"
                  className="input"
                  placeholder="https://linkedin.com/in/username"
                  value={resume.links.linkedin}
                  onChange={(e) => updateLinks({ linkedin: e.target.value })}
                />
              </div>
            </div>
          </section>
        </main>

        {/* Right column — ATS Score + Live Preview panel */}
        <aside className="builder-preview-col" aria-label="ATS score and live resume preview">
          <AtsScoreCard report={atsReport} />

          <div className="preview-toolbar">
            <div className="preview-toolbar__group">
              <span className="preview-toolbar__label">Live Preview</span>
              <TemplateTabs value={template} onChange={setTemplate} />
            </div>
            <Link to="/preview" className="btn btn-sm">
              Open Full Preview
            </Link>
          </div>

          <ResumeSheet data={resume} template={template} variant="embedded" />
        </aside>
      </div>
    </div>
  );
}
