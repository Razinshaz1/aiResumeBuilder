import { Check, AlertCircle, Lock, FileCheck2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BUILD_STEPS, PROOF_ROUTE } from '../data/steps';
import { isStepComplete, isStepUnlocked, type ArtifactsMap } from '../store/useBuildTrack';

interface RouteRailProps {
  artifacts: ArtifactsMap;
  activeStepNumber: number | null;
  isProofActive?: boolean;
}

export function RouteRail({ artifacts, activeStepNumber, isProofActive = false }: RouteRailProps) {
  return (
    <nav className="route-rail" aria-label="Project 3 Build Track steps">
      {BUILD_STEPS.map((step) => {
        const artifact = artifacts[step.number];
        const unlocked = isStepUnlocked(step.number, artifacts);
        const complete = isStepComplete(artifact);
        const hasError = artifact?.status === 'error';
        const active = !isProofActive && activeStepNumber === step.number;

        const numLabel = String(step.number).padStart(2, '0');

        const classes = [
          'rail-item',
          active ? 'is-active' : '',
          complete ? 'is-complete' : '',
          hasError ? 'is-error' : '',
          !unlocked ? 'is-locked' : '',
        ]
          .filter(Boolean)
          .join(' ');

        const icon = !unlocked ? (
          <Lock size={12} aria-hidden="true" />
        ) : hasError ? (
          <AlertCircle size={12} aria-hidden="true" />
        ) : complete ? (
          <Check size={12} aria-hidden="true" />
        ) : null;

        if (!unlocked) {
          return (
            <span
              key={step.slug}
              className={classes}
              aria-disabled="true"
              title={`Locked — complete Step ${step.number - 1} to unlock`}
            >
              <span className="rail-num">{numLabel}</span>
              <span>{step.shortLabel}</span>
              {icon}
            </span>
          );
        }

        return (
          <Link
            key={step.slug}
            to={step.route}
            className={classes}
            aria-current={active ? 'step' : undefined}
            title={`${step.title} (${step.route})`}
          >
            <span className="rail-num">{numLabel}</span>
            <span>{step.shortLabel}</span>
            {icon}
          </Link>
        );
      })}

      <Link
        to={PROOF_ROUTE}
        className={`rail-item rail-item--proof ${isProofActive ? 'is-active' : ''}`}
        aria-current={isProofActive ? 'page' : undefined}
      >
        <FileCheck2 size={13} aria-hidden="true" />
        <span>Proof</span>
      </Link>
    </nav>
  );
}
