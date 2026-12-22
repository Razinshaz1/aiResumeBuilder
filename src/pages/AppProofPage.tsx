import { Link } from 'react-router-dom';
import { AppNav } from '../components/AppNav';

const ARTIFACT_SLOTS = [
  {
    id: '01',
    title: 'Builder Layout Artifact',
    desc: 'Placeholder for desktop screenshot of the two-column builder interface.',
  },
  {
    id: '02',
    title: 'Preview Layout Artifact',
    desc: 'Placeholder for clean black-and-white typographic preview capture.',
  },
  {
    id: '03',
    title: 'Repository & Commit Proof',
    desc: 'Placeholder for source repository reference and milestone commit links.',
  },
  {
    id: '04',
    title: 'Live Deployment Proof',
    desc: 'Placeholder for production deployment URL and final review notes.',
  },
];

export function AppProofPage() {
  return (
    <div className="app-shell">
      <AppNav />

      <main className="app-proof-main">
        <div className="context-title-block">
          <span className="context-kicker">Artifacts</span>
          <h1 className="context-title">Proof</h1>
          <p className="context-subtitle">
            Placeholder workspace for collecting verification screenshots, repository links,
            and final submission artifacts for AI Resume Builder.
          </p>
        </div>

        <section className="artifact-slot-grid" aria-label="Artifact placeholders">
          {ARTIFACT_SLOTS.map((slot) => (
            <article key={slot.id} className="artifact-slot">
              <span className="artifact-slot__kicker">Slot {slot.id} · Placeholder</span>
              <h2 className="artifact-slot__title">{slot.title}</h2>
              <p className="artifact-slot__desc">{slot.desc}</p>
            </article>
          ))}
        </section>

        <div
          style={{
            paddingTop: '16px',
            borderTop: '1px solid var(--color-border)',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '12px',
          }}
        >
          <Link to="/builder" className="btn">
            Return to Builder
          </Link>
          <Link to="/rb/proof" className="btn btn-ghost">
            Open Build Track Proof (/rb/proof)
          </Link>
        </div>
      </main>
    </div>
  );
}
