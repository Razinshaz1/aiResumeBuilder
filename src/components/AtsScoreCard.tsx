import type { AtsScoreReport } from '../utils/atsScoring';

interface AtsScoreCardProps {
  report: AtsScoreReport;
}

function getToneClass(score: number): string {
  if (score >= 70) return 'is-strong';
  if (score >= 40) return 'is-mid';
  return 'is-low';
}

export function AtsScoreCard({ report }: AtsScoreCardProps) {
  const toneClass = getToneClass(report.score);

  return (
    <section className="ats-card" aria-labelledby="ats-score-heading">
      <div className="ats-card__top">
        <div className="ats-card__titles">
          <span className="ats-card__label" id="ats-score-heading">
            ATS Readiness Score
          </span>
          <span className="ats-card__meta">
            {report.passedCount} of {report.totalChecks} signals met
          </span>
        </div>

        <div className="ats-card__score" aria-live="polite">
          <span className="ats-card__value">{report.score}</span>
          <span className="ats-card__denom">/ 100</span>
        </div>
      </div>

      <div
        className="ats-meter"
        role="progressbar"
        aria-label="ATS Readiness Score"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={report.score}
      >
        <div
          className={`ats-meter__fill ${toneClass}`}
          style={{ width: `${Math.max(0, Math.min(100, report.score))}%` }}
        />
      </div>

      {report.suggestions.length > 0 ? (
        <div className="ats-suggestions">
          <span className="ats-suggestions__label">Suggestions</span>
          <ul className="ats-suggestions__list">
            {report.suggestions.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="ats-complete-note">
          All ATS v1 checklist signals are satisfied.
        </p>
      )}
    </section>
  );
}
