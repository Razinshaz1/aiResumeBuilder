import type { AtsScoreReport } from '../utils/atsScoring';

interface AtsCircleCardProps {
  report: AtsScoreReport;
}

const RADIUS = 44;
const STROKE = 8;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function AtsCircleCard({ report }: AtsCircleCardProps) {
  const { score, tier, missingChecks, passedCount, totalChecks } = report;
  const offset = CIRCUMFERENCE - (score / 100) * CIRCUMFERENCE;

  return (
    <section
      className="ats-circle-card no-print"
      aria-labelledby="ats-circle-heading"
    >
      <div className="ats-circle-card__header">
        <div className="ats-ring-wrap" aria-hidden="true">
          <svg
            className="ats-ring"
            width={112}
            height={112}
            viewBox="0 0 112 112"
          >
            <circle
              className="ats-ring__track"
              cx={56}
              cy={56}
              r={RADIUS}
              strokeWidth={STROKE}
              fill="none"
            />
            <circle
              className="ats-ring__progress"
              cx={56}
              cy={56}
              r={RADIUS}
              strokeWidth={STROKE}
              fill="none"
              stroke={tier.color}
              strokeLinecap="round"
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={offset}
              transform="rotate(-90 56 56)"
            />
          </svg>
          <div className="ats-ring__center">
            <span className="ats-ring__score">{score}</span>
            <span className="ats-ring__max">/100</span>
          </div>
        </div>

        <div className="ats-circle-card__summary">
          <h2 className="ats-circle-card__title" id="ats-circle-heading">
            ATS Resume Score
          </h2>
          <span
            className="ats-tier-badge"
            style={{
              color: tier.color,
              backgroundColor: tier.bg,
              borderColor: tier.border,
            }}
          >
            {tier.label}
          </span>
          <p className="ats-circle-card__meta" aria-live="polite">
            {score} / 100 · {passedCount} of {totalChecks} checks passed
          </p>
        </div>
      </div>

      {missingChecks.length > 0 ? (
        <div className="ats-circle-card__suggestions">
          <span className="ats-suggestions__label">
            Improvement Suggestions ({missingChecks.length})
          </span>
          <ul className="ats-suggestions__list ats-suggestions__list--full">
            {missingChecks.map((check) => (
              <li key={check.id}>{check.suggestion}</li>
            ))}
          </ul>
        </div>
      ) : (
        <p
          className="ats-complete-note"
          style={{ color: tier.color }}
        >
          Perfect score — all 11 ATS resume checks are satisfied.
        </p>
      )}
    </section>
  );
}
