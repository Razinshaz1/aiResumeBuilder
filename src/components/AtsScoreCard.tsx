import { getTopImprovements, type AtsScoreReport } from '../utils/atsScoring';

interface AtsScoreCardProps {
  report: AtsScoreReport;
}

export function AtsScoreCard({ report }: AtsScoreCardProps) {
  const { score, tier } = report;
  const improvements = getTopImprovements(report);

  return (
    <section className="ats-card" aria-labelledby="ats-score-heading">
      <div className="ats-card__top">
        <div className="ats-card__titles">
          <span className="ats-card__label" id="ats-score-heading">
            ATS Readiness Score
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <span
              className="ats-tier-badge ats-tier-badge--sm"
              style={{
                color: tier.color,
                backgroundColor: tier.bg,
                borderColor: tier.border,
              }}
            >
              {tier.label}
            </span>
            <span className="ats-card__meta">
              {report.passedCount} of {report.totalChecks} checks met
            </span>
          </div>
        </div>

        <div className="ats-card__score" aria-live="polite">
          <span className="ats-card__value">{score}</span>
          <span className="ats-card__denom">/ 100</span>
        </div>
      </div>

      <div
        className="ats-meter"
        role="progressbar"
        aria-label="ATS Readiness Score"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={score}
      >
        <div
          className="ats-meter__fill"
          style={{
            width: `${Math.max(0, Math.min(100, score))}%`,
            backgroundColor: tier.color,
          }}
        />
      </div>

      {improvements.length > 0 ? (
        <div className="ats-suggestions">
          <span className="ats-suggestions__label">Top 3 Improvements</span>
          <ul className="ats-suggestions__list">
            {improvements.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="ats-complete-note" style={{ color: tier.color }}>
          All 11 ATS resume checks are satisfied.
        </p>
      )}
    </section>
  );
}
