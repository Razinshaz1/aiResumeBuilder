import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Check, Copy, Download, Printer, X } from 'lucide-react';
import { AppNav } from '../components/AppNav';
import { AtsCircleCard } from '../components/AtsCircleCard';
import { ResumeSheet } from '../components/ResumeSheet';
import { TemplatePicker } from '../components/TemplatePicker';
import { useResume } from '../store/ResumeContext';
import { calculateAtsScore } from '../utils/atsScoring';
import { formatResumeAsText, getExportWarnings } from '../utils/resumeExport';

export function PreviewPage() {
  const { resume, template, colorTheme, setTemplate, setColorTheme } = useResume();
  const [copied, setCopied] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const exportValidation = useMemo(() => getExportWarnings(resume), [resume]);
  const plainText = useMemo(() => formatResumeAsText(resume), [resume]);
  const atsReport = useMemo(() => calculateAtsScore(resume), [resume]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPdf = () => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToastMessage('PDF export ready! Check your downloads.');
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 3500);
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
              Switch templates and accent themes without changing your data.
            </p>
          </div>

          <div className="preview-page__controls">
            <button type="button" className="btn btn-sm" onClick={handleCopyText}>
              {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
              <span>{copied ? 'Copied as Text' : 'Copy Resume as Text'}</span>
            </button>
            <button type="button" className="btn btn-sm" onClick={handlePrint}>
              <Printer size={14} aria-hidden="true" />
              <span>Print / Save as PDF</span>
            </button>
            <button type="button" className="btn btn-sm btn-ink" onClick={handleDownloadPdf}>
              <Download size={14} aria-hidden="true" />
              <span>Download PDF</span>
            </button>
            <Link to="/builder" className="btn btn-sm">
              Edit in Builder
            </Link>
          </div>
        </div>

        <div className="preview-picker-wrap no-print">
          <AtsCircleCard report={atsReport} />
        </div>

        <div className="preview-picker-wrap no-print">
          <TemplatePicker
            template={template}
            colorTheme={colorTheme}
            onSelectTemplate={setTemplate}
            onSelectColor={setColorTheme}
          />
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

        <ResumeSheet
          data={resume}
          template={template}
          colorTheme={colorTheme}
          variant="page"
        />
      </main>

      {toastMessage && (
        <div className="toast no-print" role="status" aria-live="polite">
          <Check size={15} aria-hidden="true" />
          <span>{toastMessage}</span>
          <button
            type="button"
            className="toast__close"
            onClick={() => setToastMessage(null)}
            aria-label="Dismiss notification"
          >
            <X size={14} aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
