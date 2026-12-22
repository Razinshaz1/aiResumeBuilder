import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Copy, ExternalLink, Lock } from 'lucide-react';
import { BUILD_STEPS, PROJECT_NAME, PROJECT_NUMBER_LABEL } from '../data/steps';
import {
  isStepComplete,
  isStepUnlocked,
  isValidHttpUrl,
  type ArtifactsMap,
  type ProofLinks,
} from '../store/useBuildTrack';
import { TopBar } from '../components/TopBar';
import { ContextHeader } from '../components/ContextHeader';
import { ProofFooter } from '../components/ProofFooter';
import { StatusBadge, type BadgeVariant } from '../components/StatusBadge';

interface ProofPageProps {
  artifacts: ArtifactsMap;
  proofLinks: ProofLinks;
  completedCount: number;
  allStepsComplete: boolean;
  onUpdateProofLinks: (next: Partial<ProofLinks>) => void;
  onResetAll: () => void;
}

export function ProofPage({
  artifacts,
  proofLinks,
  completedCount,
  allStepsComplete,
  onUpdateProofLinks,
  onResetAll,
}: ProofPageProps) {
  const [copied, setCopied] = useState(false);

  const lovableValid = isValidHttpUrl(proofLinks.lovableLink);
  const githubValid = isValidHttpUrl(proofLinks.githubLink);
  const deployValid = isValidHttpUrl(proofLinks.deployLink);

  const allLinksValid = lovableValid && githubValid && deployValid;
  const readyToSubmit = allStepsComplete && allLinksValid;

  const badgeVariant: BadgeVariant = readyToSubmit
    ? 'shipped'
    : completedCount > 0
      ? 'in-progress'
      : 'pending';

  const badgeLabel = readyToSubmit
    ? 'Ready to Ship'
    : `${completedCount} / ${BUILD_STEPS.length} Verified`;

  const submissionText = useMemo(() => {
    const stepLines = BUILD_STEPS.map((step) => {
      const artifact = artifacts[step.number];
      const status =
        artifact?.status === 'error'
          ? 'ERROR'
          : isStepComplete(artifact)
            ? 'VERIFIED'
            : 'PENDING';
      return `- Step ${String(step.number).padStart(2, '0')} (${step.shortLabel}) [${step.artifactKey}]: ${status}`;
    }).join('\n');

    return `${PROJECT_NAME} — Final Submission
KodNest Premium Build System (${PROJECT_NUMBER_LABEL})

Step Verification (${completedCount}/${BUILD_STEPS.length}):
${stepLines}

Links:
- Lovable Project: ${proofLinks.lovableLink.trim() || '(missing)'}
- GitHub Repository: ${proofLinks.githubLink.trim() || '(missing)'}
- Live Deploy: ${proofLinks.deployLink.trim() || '(missing)'}`;
  }, [artifacts, completedCount, proofLinks]);

  const handleCopySubmission = async () => {
    if (!readyToSubmit) return;
    try {
      await navigator.clipboard.writeText(submissionText);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = submissionText;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const missingRequirements: string[] = [];
  if (!allStepsComplete) {
    missingRequirements.push(
      `Complete remaining build steps (${BUILD_STEPS.length - completedCount} pending).`
    );
  }
  if (!lovableValid) missingRequirements.push('Add a valid Lovable URL.');
  if (!githubValid) missingRequirements.push('Add a valid GitHub repository URL.');
  if (!deployValid) missingRequirements.push('Add a valid live Deploy URL.');

  return (
    <div className="shell">
      <TopBar
        centerText={`${PROJECT_NUMBER_LABEL} — Proof & Submission`}
        badgeVariant={badgeVariant}
        badgeLabel={badgeLabel}
      />

      <ContextHeader
        kicker="Final Proof Ledger"
        routeHint="/rb/proof"
        title="Build Track Proof & Submission"
        subtitle="Audit verification status across all eight gated steps, attach your project links, and copy the formatted final submission block."
        artifacts={artifacts}
        activeStepNumber={null}
        isProofActive
      />

      <div className="workspace-wrap workspace-wrap--single">
        <main className="main-workspace">
          <div className="proof-grid">
            {/* 8 Step Status Matrix */}
            <section className="panel panel--wide" aria-labelledby="proof-steps-heading">
              <div className="panel__header">
                <h2 className="panel__title" id="proof-steps-heading">
                  8-Step Verification Status
                </h2>
                <span className="panel__label">
                  {completedCount} of {BUILD_STEPS.length} Complete
                </span>
              </div>

              <div style={{ overflowX: 'auto' }}>
                <table className="step-table">
                  <thead>
                    <tr>
                      <th>Step</th>
                      <th>Route / Storage Key</th>
                      <th>Status</th>
                      <th>Artifact</th>
                      <th style={{ textAlign: 'right' }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {BUILD_STEPS.map((step) => {
                      const artifact = artifacts[step.number];
                      const complete = isStepComplete(artifact);
                      const hasError = artifact?.status === 'error';
                      const unlocked = isStepUnlocked(step.number, artifacts);

                      const rowBadge: BadgeVariant = hasError
                        ? 'error'
                        : complete
                          ? 'complete'
                          : unlocked
                            ? 'in-progress'
                            : 'locked';

                      const rowLabel = hasError
                        ? 'Error'
                        : complete
                          ? 'Verified'
                          : unlocked
                            ? 'Pending'
                            : 'Locked';

                      return (
                        <tr key={step.slug}>
                          <td>
                            <div style={{ fontWeight: 500 }}>
                              {String(step.number).padStart(2, '0')}. {step.title}
                            </div>
                          </td>
                          <td>
                            <div className="mono" style={{ fontSize: '12px', color: 'var(--color-text)' }}>
                              {step.route}
                            </div>
                            <div className="mono" style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>
                              {step.artifactKey}
                            </div>
                          </td>
                          <td>
                            <StatusBadge variant={rowBadge} label={rowLabel} />
                          </td>
                          <td>
                            {artifact ? (
                              <span style={{ fontSize: '12.5px', color: 'var(--color-text-secondary)' }}>
                                {artifact.type}: {artifact.label}
                              </span>
                            ) : (
                              <span style={{ fontSize: '12.5px', color: 'var(--color-text-muted)' }}>
                                —
                              </span>
                            )}
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            {unlocked ? (
                              <Link to={step.route} className="btn btn-sm">
                                Open
                              </Link>
                            ) : (
                              <span
                                className="btn btn-sm"
                                aria-disabled="true"
                                style={{ opacity: 0.45, cursor: 'not-allowed' }}
                              >
                                <Lock size={12} aria-hidden="true" />
                                Locked
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Submission Links & Copy Panel */}
            <section className="panel panel--wide" aria-labelledby="proof-links-heading">
              <div className="panel__header">
                <h2 className="panel__title" id="proof-links-heading">
                  Submission Links
                </h2>
                <span className="panel__label">Required URLs</span>
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="proof-lovable-link">
                  <span>Lovable Link</span>
                  {lovableValid && (
                    <a
                      href={proofLinks.lovableLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: 'var(--color-accent)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                    >
                      Open <ExternalLink size={11} />
                    </a>
                  )}
                </label>
                <input
                  id="proof-lovable-link"
                  type="url"
                  className="input"
                  placeholder="https://lovable.dev/projects/your-project"
                  value={proofLinks.lovableLink}
                  onChange={(e) => onUpdateProofLinks({ lovableLink: e.target.value })}
                />
                {proofLinks.lovableLink.trim() && !lovableValid && (
                  <span className="field-error">Must start with http:// or https://</span>
                )}
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="proof-github-link">
                  <span>GitHub Link</span>
                  {githubValid && (
                    <a
                      href={proofLinks.githubLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: 'var(--color-accent)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                    >
                      Open <ExternalLink size={11} />
                    </a>
                  )}
                </label>
                <input
                  id="proof-github-link"
                  type="url"
                  className="input"
                  placeholder="https://github.com/username/ai-resume-builder"
                  value={proofLinks.githubLink}
                  onChange={(e) => onUpdateProofLinks({ githubLink: e.target.value })}
                />
                {proofLinks.githubLink.trim() && !githubValid && (
                  <span className="field-error">Must start with http:// or https://</span>
                )}
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="proof-deploy-link">
                  <span>Deploy Link</span>
                  {deployValid && (
                    <a
                      href={proofLinks.deployLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: 'var(--color-accent)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                    >
                      Open <ExternalLink size={11} />
                    </a>
                  )}
                </label>
                <input
                  id="proof-deploy-link"
                  type="url"
                  className="input"
                  placeholder="https://ai-resume-builder.vercel.app"
                  value={proofLinks.deployLink}
                  onChange={(e) => onUpdateProofLinks({ deployLink: e.target.value })}
                />
                {proofLinks.deployLink.trim() && !deployValid && (
                  <span className="field-error">Must start with http:// or https://</span>
                )}
              </div>

              <div className="field-group">
                <span className="field-label">Submission Payload Preview</span>
                <pre className="submission-preview">{submissionText}</pre>
              </div>

              {!readyToSubmit && (
                <div
                  style={{
                    padding: '12px',
                    backgroundColor: 'var(--color-surface-subtle)',
                    border: '1px solid var(--color-border)',
                    borderRadius: '2px',
                    fontSize: '12.5px',
                    color: 'var(--color-text-secondary)',
                  }}
                >
                  <strong style={{ color: 'var(--color-text)', display: 'block', marginBottom: '4px' }}>
                    Before copying final submission:
                  </strong>
                  <ul style={{ margin: 0, paddingLeft: '18px' }}>
                    {missingRequirements.map((req) => (
                      <li key={req}>{req}</li>
                    ))}
                  </ul>
                </div>
              )}

              <button
                type="button"
                className="btn btn-primary"
                disabled={!readyToSubmit}
                onClick={handleCopySubmission}
              >
                {copied ? <Check size={15} /> : <Copy size={15} />}
                <span>{copied ? 'Final Submission Copied' : 'Copy Final Submission'}</span>
              </button>
            </section>
          </div>
        </main>
      </div>

      <ProofFooter
        artifacts={artifacts}
        completedCount={completedCount}
        activeStepNumber={null}
        onResetAll={onResetAll}
      />
    </div>
  );
}
