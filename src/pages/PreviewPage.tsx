import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Check, Copy, Printer } from 'lucide-react';
import { AppNav } from '../components/AppNav';
import { ResumeSheet } from '../components/ResumeSheet';
import { TemplateTabs } from '../components/TemplateTabs';
import { useResume } from '../store/ResumeContext';
import { formatResumeAsText, getExportWarnings } from '../utils/resumeExport';

export function PreviewPage() {
  const { resume, template, setTemplate } = useResume();
  const [copied, setCopied] = useState(false);

  const exportValidation = useMemo(() => getExportWarnings(resume), [resume]);
  const plainText = useMemo(() => formatResumeAsText(resume), [resume]);

  const handlePrint = () => {
    window.print();
  };

  const handleCopyText = async () => {
    const payload = plainText || '';
    try {
      await navigator.clipboard.writeText(payload);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = payload;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="app-shell app-shell--preview" style={{ backgroundColor: '#ffffff' }}>
      <div className="no-print">
        <AppNav />
      </div>

      <main className="preview-page" aria-label="Resume preview page">
        <div className="preview-page__bar no-print">
          <div>
            <h1 className="preview-page__title">Resume Preview</h1>
            <p className="preview-page__hint">
              Clean black-and-white typographic layout.
            </p>
          </div>

          <div className="preview-page__controls">
            <TemplateTabs value={template} onChange={setTemplate} mono />
            <button type="button" className="btn btn-sm" onClick={handleCopyText}>
              {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
              <span>{copied ? 'Copied as Text' : 'Copy Resume as Text'}</span>
            </button>
            <button type="button" className="btn btn-sm btn-ink" onClick={handlePrint}>
              <Printer size={14} aria-hidden="true" />
              <span>Print / Save as PDF</span>
            </button>
            <Link to="/builder" className="btn btn-sm">
              Edit in Builder
            </Link>
          </div>
        </div>

        {exportValidation.isIncomplete && (
          <div className="export-warning no-print" role="status">
            <AlertCircle size={15} aria-hidden="true" style={{ flexShrink: 0, marginTop: '1px' }} />
            <div>
              <strong>{exportValidation.message}</strong>{' '}
              <span>Missing: {exportValidation.missing.join(', ')}. You can still export or edit in Builder.</span>
            </div>
          </div>
        )}

        <ResumeSheet data={resume} template={template} variant="page" />
      </main>
    </div>
  );
}
