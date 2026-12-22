import { RouteRail } from './RouteRail';
import type { ArtifactsMap } from '../store/useBuildTrack';

interface ContextHeaderProps {
  kicker: string;
  routeHint?: string;
  title: string;
  subtitle: string;
  artifacts: ArtifactsMap;
  activeStepNumber: number | null;
  isProofActive?: boolean;
}

export function ContextHeader({
  kicker,
  routeHint,
  title,
  subtitle,
  artifacts,
  activeStepNumber,
  isProofActive = false,
}: ContextHeaderProps) {
  return (
    <section className="context-header">
      <div className="context-header__inner">
        <RouteRail
          artifacts={artifacts}
          activeStepNumber={activeStepNumber}
          isProofActive={isProofActive}
        />

        <div className="context-title-block">
          <div className="context-kicker">
            <span>{kicker}</span>
            {routeHint && (
              <>
                <span aria-hidden="true">·</span>
                <span className="mono">{routeHint}</span>
              </>
            )}
          </div>
          <h1 className="context-title">{title}</h1>
          <p className="context-subtitle">{subtitle}</p>
        </div>
      </div>
    </section>
  );
}
