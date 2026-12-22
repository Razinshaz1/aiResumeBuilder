import { Link } from 'react-router-dom';
import { AppNav } from '../components/AppNav';
import { ResumeSheet } from '../components/ResumeSheet';
import { TemplateTabs } from '../components/TemplateTabs';
import { useResume } from '../store/ResumeContext';

export function PreviewPage() {
  const { resume, template, setTemplate } = useResume();

  return (
    <div className="app-shell" style={{ backgroundColor: '#ffffff' }}>
      <AppNav />

      <main className="preview-page" aria-label="Resume preview page">
        <div className="preview-page__bar">
          <div>
            <h1 className="preview-page__title">Resume Preview</h1>
            <p className="preview-page__hint">
              Clean black-and-white typographic layout.
            </p>
          </div>

          <div className="preview-page__controls">
            <TemplateTabs value={template} onChange={setTemplate} mono />
            <Link to="/builder" className="btn btn-sm">
              Edit in Builder
            </Link>
          </div>
        </div>

        <ResumeSheet data={resume} template={template} variant="page" />
      </main>
    </div>
  );
}
