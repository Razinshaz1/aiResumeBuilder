import { useState } from 'react';
import { Link } from 'react-router-dom';
import { RotateCcw } from 'lucide-react';
import { BUILD_STEPS, PROOF_ROUTE } from '../data/steps';
import { isStepComplete, type ArtifactsMap } from '../store/useBuildTrack';

interface ProofFooterProps {
  artifacts: ArtifactsMap;
  completedCount: number;
  activeStepNumber: number | null;
  onResetAll: () => void;
}

export function ProofFooter({
  artifacts,
  completedCount,
  activeStepNumber,
  onResetAll,
}: ProofFooterProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  const handleResetClick = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      window.setTimeout(() => setConfirmReset(false), 3500);
      return;
    }
    onResetAll();
    setConfirmReset(false);
  };

  return (
    <footer className="proof-footer" role="contentinfo">
      <div className="proof-footer__left">
        <span className="proof-footer__label">Proof Track</span>
        <div className="proof-pips" aria-label={`${completedCount} of 8 steps verified`}>
          {BUILD_STEPS.map((step) => {
            const artifact = artifacts[step.number];
            const complete = isStepComplete(artifact);
            const hasError = artifact?.status === 'error';
            const current = activeStepNumber === step.number;

            const classes = [
              'proof-pip',
              complete ? 'is-complete' : '',
              hasError ? 'is-error' : '',
              current ? 'is-current' : '',
            ]
              .filter(Boolean)
              .join(' ');

            return (
              <span
                key={step.slug}
                className={classes}
                title={`Step ${step.number}: ${step.shortLabel} — ${
                  hasError ? 'Error' : complete ? 'Verified' : 'Pending'
                }`}
              />
            );
          })}
        </div>
        <span className="proof-footer__count">
          {completedCount} / {BUILD_STEPS.length} artifacts verified
        </span>
      </div>

      <div className="proof-footer__right">
        <button
          type="button"
          className={`btn btn-sm ${confirmReset ? 'btn-danger-outline is-active' : 'btn-ghost'}`}
          onClick={handleResetClick}
          title="Clear all rb_step_X_artifact entries from localStorage"
        >
          <RotateCcw size={13} aria-hidden="true" />
          <span>{confirmReset ? 'Click to Confirm Reset' : 'Reset Track'}</span>
        </button>

        <Link to={PROOF_ROUTE} className="btn btn-sm">
          View /rb/proof
        </Link>
      </div>
    </footer>
  );
}
