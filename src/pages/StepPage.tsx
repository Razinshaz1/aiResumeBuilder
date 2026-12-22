import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Link2,
  Lock,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  BUILD_STEPS,
  PROJECT_NUMBER_LABEL,
  PROOF_ROUTE,
  type BuildStep,
} from '../data/steps';
import {
  formatBytes,
  isStepComplete,
  isValidHttpUrl,
  type ArtifactsMap,
  type StepArtifact,
} from '../store/useBuildTrack';
import { TopBar } from '../components/TopBar';
import { ContextHeader } from '../components/ContextHeader';
import { BuildPanel } from '../components/BuildPanel';
import { ProofFooter } from '../components/ProofFooter';
import type { BadgeVariant } from '../components/StatusBadge';

interface GateRedirectState {
  blockedMessage?: string;
}

interface StepPageProps {
  step: BuildStep;
  artifacts: ArtifactsMap;
  completedCount: number;
  storageWarning: string | null;
  onClearStorageWarning: () => void;
  onUploadScreenshot: (stepNumber: number, file: File) => Promise<boolean>;
  onSaveLinkArtifact: (stepNumber: number, url: string, note?: string) => boolean;
  onMarkWorked: (stepNumber: number) => boolean;
  onMarkError: (stepNumber: number, note: string) => boolean;
  onClearArtifact: (stepNumber: number) => void;
  onResetAll: () => void;
}

export function StepPage({
  step,
  artifacts,
  completedCount,
  storageWarning,
  onClearStorageWarning,
  onUploadScreenshot,
  onSaveLinkArtifact,
  onMarkWorked,
  onMarkError,
  onClearArtifact,
  onResetAll,
}: StepPageProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [artifactUrl, setArtifactUrl] = useState('');
  const [urlError, setUrlError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [dismissedNotice, setDismissedNotice] = useState(false);

  const routeState = (location.state as GateRedirectState | null) || null;
  const blockedMessage = !dismissedNotice ? routeState?.blockedMessage : undefined;

  const artifact: StepArtifact | null = artifacts[step.number] ?? null;
  const complete = isStepComplete(artifact);
  const hasError = artifact?.status === 'error';

  const prevStep = step.number > 1 ? BUILD_STEPS[step.number - 2] : null;
  const nextStep = step.number < BUILD_STEPS.length ? BUILD_STEPS[step.number] : null;

  useEffect(() => {
    setDismissedNotice(false);
    setArtifactUrl(artifact?.url || '');
    setUrlError(null);
  }, [step.number, artifact?.url]);

  const badgeVariant: BadgeVariant = hasError
    ? 'error'
    : complete
      ? 'complete'
      : 'in-progress';

  const badgeLabel = hasError
    ? 'Error Logged'
    : complete
      ? 'Artifact Verified'
      : 'Awaiting Artifact';

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    await onUploadScreenshot(step.number, file);
    setIsUploading(false);
    event.target.value = '';
  };

  const handleLinkSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!isValidHttpUrl(artifactUrl)) {
      setUrlError('Enter a valid http:// or https:// URL before saving.');
      return;
    }
    setUrlError(null);
    onSaveLinkArtifact(step.number, artifactUrl);
  };

  const handleNext = () => {
    if (!complete) return;
    if (nextStep) {
      navigate(nextStep.route);
    } else {
      navigate(PROOF_ROUTE);
    }
  };

  return (
    <div className="shell">
      <TopBar
        centerText={`${PROJECT_NUMBER_LABEL} — Step ${step.number} of ${BUILD_STEPS.length}`}
        badgeVariant={badgeVariant}
        badgeLabel={badgeLabel}
      />

      <ContextHeader
        kicker={`Step ${String(step.number).padStart(2, '0')} of 08`}
        routeHint={step.route}
        title={step.title}
        subtitle={step.subtitle}
        artifacts={artifacts}
        activeStepNumber={step.number}
      />

      <div className="workspace-wrap">
        <main className="main-workspace">
          {blockedMessage && (
            <div className="notice-banner" role="alert">
              <div className="notice-banner__body">
                <Lock size={16} style={{ flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
                <span>{blockedMessage}</span>
              </div>
              <button
                type="button"
                className="btn btn-sm btn-ghost"
                onClick={() => setDismissedNotice(true)}
                aria-label="Dismiss notice"
              >
                <X size={14} />
              </button>
            </div>
          )}

          {storageWarning && (
            <div className="notice-banner" role="status">
              <div className="notice-banner__body">
                <AlertCircle size={16} style={{ flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
                <span>{storageWarning}</span>
              </div>
              <button
                type="button"
                className="btn btn-sm btn-ghost"
                onClick={onClearStorageWarning}
                aria-label="Dismiss warning"
              >
                <X size={14} />
              </button>
            </div>
          )}

          {/* Step Scope Card — strictly route rail + gating, no resume features */}
          <article className="panel">
            <div className="panel__header">
              <h2 className="panel__title">Step Brief & Scope</h2>
              <span className="panel__label">Build Track Gate</span>
            </div>

            <p className="panel__copy">{step.objective}</p>

            <ul className="deliverables">
              {step.deliverables.map((item, idx) => (
                <li key={item}>
                  <span className="deliverable-index">{String(idx + 1).padStart(2, '0')}</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </article>

          {/* Artifact Upload & Gate Verification Card */}
          <section className="panel" aria-labelledby={`artifact-heading-${step.number}`}>
            <div className="panel__header">
              <h2 className="panel__title" id={`artifact-heading-${step.number}`}>
                Step Artifact Gate
              </h2>
              <code className="key-chip">{step.artifactKey}</code>
            </div>

            <p className="panel__copy">{step.artifactHint}</p>

            <div
              className={`upload-zone ${
                hasError ? 'is-error' : complete ? 'has-artifact' : ''
              }`}
            >
              <div className="upload-zone__row">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  {hasError ? (
                    <AlertCircle size={18} color="#8B0000" aria-hidden="true" />
                  ) : complete ? (
                    <CheckCircle2 size={18} color="#254D32" aria-hidden="true" />
                  ) : (
                    <Upload size={18} color="#6C6860" aria-hidden="true" />
                  )}
                  <span style={{ fontSize: '0.875rem', fontWeight: 500 }}>
                    {hasError
                      ? 'Error recorded — resolve and re-verify to unlock Next'
                      : complete
                        ? 'Artifact saved — Next step unlocked'
                        : 'No artifact uploaded yet — Next step is disabled'}
                  </span>
                </div>

                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    hidden
                    aria-label={`Upload screenshot for step ${step.number}`}
                  />
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploading}
                  >
                    <Upload size={13} aria-hidden="true" />
                    <span>{isUploading ? 'Uploading...' : artifact ? 'Replace Screenshot' : 'Upload Screenshot'}</span>
                  </button>

                  {artifact && (
                    <button
                      type="button"
                      className="btn btn-sm btn-danger-outline"
                      onClick={() => onClearArtifact(step.number)}
                    >
                      <Trash2 size={13} aria-hidden="true" />
                      <span>Remove</span>
                    </button>
                  )}
                </div>
              </div>

              {artifact?.dataUrl && (
                <img
                  src={artifact.dataUrl}
                  alt={`Uploaded artifact preview for Step ${step.number}`}
                  className="artifact-preview-img"
                />
              )}

              {artifact && (
                <div className="artifact-meta">
                  <div className="artifact-meta__item">
                    <span className="artifact-meta__key">Stored Key</span>
                    <span className="artifact-meta__val mono">{artifact.artifactKey}</span>
                  </div>
                  <div className="artifact-meta__item">
                    <span className="artifact-meta__key">Type / Source</span>
                    <span className="artifact-meta__val">
                      {artifact.type}
                      {artifact.fileSize ? ` (${formatBytes(artifact.fileSize)})` : ''}
                    </span>
                  </div>
                  <div className="artifact-meta__item">
                    <span className="artifact-meta__key">Reference</span>
                    <span className="artifact-meta__val">{artifact.label}</span>
                  </div>
                  <div className="artifact-meta__item">
                    <span className="artifact-meta__key">Updated</span>
                    <span className="artifact-meta__val">
                      {new Date(artifact.updatedAt).toLocaleString()}
                    </span>
                  </div>
                </div>
              )}

              {artifact?.note && (
                <p className="field-hint" style={{ color: hasError ? 'var(--color-accent)' : 'var(--color-text-secondary)' }}>
                  Note: {artifact.note}
                </p>
              )}
            </div>

            <form className="field-group" onSubmit={handleLinkSubmit} noValidate>
              <label className="field-label" htmlFor={`artifact-url-${step.number}`}>
                <span>Or attach an artifact URL</span>
              </label>
              <div className="input-row">
                <input
                  id={`artifact-url-${step.number}`}
                  type="url"
                  className="input"
                  placeholder="https://lovable.dev/projects/..."
                  value={artifactUrl}
                  onChange={(e) => {
                    setArtifactUrl(e.target.value);
                    if (urlError) setUrlError(null);
                  }}
                />
                <button type="submit" className="btn">
                  <Link2 size={14} aria-hidden="true" />
                  <span>Save Link</span>
                </button>
              </div>
              {urlError ? (
                <span className="field-error">{urlError}</span>
              ) : (
                <span className="field-hint">
                  Uploading a screenshot, saving a valid link, or confirming &ldquo;It Worked&rdquo; writes to{' '}
                  <code className="mono">{step.artifactKey}</code>.
                </span>
              )}
            </form>
          </section>

          {/* Bottom Step Navigation */}
          <nav className="step-nav" aria-label="Step navigation">
            {prevStep ? (
              <Link to={prevStep.route} className="btn">
                <ArrowLeft size={15} aria-hidden="true" />
                <span>Previous: {prevStep.shortLabel}</span>
              </Link>
            ) : (
              <button type="button" className="btn" disabled>
                <ArrowLeft size={15} aria-hidden="true" />
                <span>Previous Step</span>
              </button>
            )}

            <div className="step-nav__gate">
              {!complete && <Lock size={13} aria-hidden="true" />}
              <span>
                {hasError
                  ? 'Resolve logged error to unlock Next'
                  : complete
                    ? nextStep
                      ? `Step ${nextStep.number} unlocked`
                      : 'All steps verified — ready for Proof'
                    : 'Upload artifact to unlock Next'}
              </span>
            </div>

            <button
              type="button"
              className="btn btn-primary"
              disabled={!complete}
              onClick={handleNext}
            >
              <span>{nextStep ? `Next: ${nextStep.shortLabel}` : 'Open /rb/proof'}</span>
              <ArrowRight size={15} aria-hidden="true" />
            </button>
          </nav>
        </main>

        <BuildPanel
          step={step}
          artifact={artifact}
          onMarkWorked={() => onMarkWorked(step.number)}
          onMarkError={(note) => onMarkError(step.number, note)}
          onUploadScreenshot={(file) => onUploadScreenshot(step.number, file)}
        />
      </div>

      <ProofFooter
        artifacts={artifacts}
        completedCount={completedCount}
        activeStepNumber={step.number}
        onResetAll={onResetAll}
      />
    </div>
  );
}
