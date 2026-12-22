import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { BUILD_STEPS, PROOF_ROUTE, type BuildStep } from './data/steps';
import {
  getFirstIncompleteStepNumber,
  isStepUnlocked,
  useBuildTrack,
  type ArtifactsMap,
} from './store/useBuildTrack';
import { ResumeProvider } from './store/ResumeContext';
import { HomePage } from './pages/HomePage';
import { BuilderPage } from './pages/BuilderPage';
import { PreviewPage } from './pages/PreviewPage';
import { AppProofPage } from './pages/AppProofPage';
import { StepPage } from './pages/StepPage';
import { ProofPage } from './pages/ProofPage';

interface GatedStepRouteProps {
  step: BuildStep;
  artifacts: ArtifactsMap;
  children: React.ReactNode;
}

function GatedStepRoute({ step, artifacts, children }: GatedStepRouteProps) {
  if (!isStepUnlocked(step.number, artifacts)) {
    const redirectStepNumber = getFirstIncompleteStepNumber(artifacts);
    const targetStep = BUILD_STEPS[redirectStepNumber - 1] ?? BUILD_STEPS[0];
    return (
      <Navigate
        to={targetStep.route}
        replace
        state={{
          blockedMessage: `Step ${step.number} (${step.shortLabel}) is locked. No skipping steps — upload and verify the artifact for Step ${targetStep.number} (${targetStep.shortLabel}) first.`,
        }}
      />
    );
  }
  return <>{children}</>;
}

export default function App() {
  const track = useBuildTrack();
  const rbEntryRoute = BUILD_STEPS[track.firstIncompleteStep - 1]?.route ?? BUILD_STEPS[0].route;

  return (
    <ResumeProvider>
      <BrowserRouter>
        <Routes>
          {/* AI Resume Builder app skeleton routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/builder" element={<BuilderPage />} />
          <Route path="/preview" element={<PreviewPage />} />
          <Route path="/proof" element={<AppProofPage />} />

          {/* KodNest Build Track routes (Project 3 route rail + gating) */}
          <Route path="/rb" element={<Navigate to={rbEntryRoute} replace />} />

          {BUILD_STEPS.map((step) => (
            <Route
              key={step.slug}
              path={step.route}
              element={
                <GatedStepRoute step={step} artifacts={track.artifacts}>
                  <StepPage
                    step={step}
                    artifacts={track.artifacts}
                    completedCount={track.completedCount}
                    storageWarning={track.storageWarning}
                    onClearStorageWarning={track.clearStorageWarning}
                    onUploadScreenshot={track.saveScreenshotArtifact}
                    onSaveLinkArtifact={track.saveLinkArtifact}
                    onMarkWorked={track.markWorked}
                    onMarkError={track.markError}
                    onClearArtifact={track.clearArtifact}
                    onResetAll={track.resetAll}
                  />
                </GatedStepRoute>
              }
            />
          ))}

          <Route
            path={PROOF_ROUTE}
            element={
              <ProofPage
                artifacts={track.artifacts}
                proofLinks={track.proofLinks}
                completedCount={track.completedCount}
                allStepsComplete={track.allStepsComplete}
                onUpdateProofLinks={track.updateProofLinks}
                onResetAll={track.resetAll}
              />
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ResumeProvider>
  );
}
