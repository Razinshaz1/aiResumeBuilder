import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AppNav } from '../components/AppNav';

export function HomePage() {
  return (
    <div className="app-shell">
      <AppNav />

      <main className="home-main">
        <section className="home-hero">
          <span className="home-kicker">AI Resume Builder</span>
          <h1 className="home-title">Build a Resume That Gets Read.</h1>
          <p className="home-subtitle">
            A quiet, structured workspace for composing crisp single-column resumes.
            Focus on clarity, hierarchy, and substance without visual clutter.
          </p>

          <div className="home-actions">
            <Link to="/builder" className="btn btn-primary home-cta">
              <span>Start Building</span>
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>

          <div className="home-meta" aria-label="Workspace flow">
            <div className="home-meta__item">
              <span className="home-meta__num">01</span>
              <span className="home-meta__label">Builder</span>
              <span className="home-meta__desc">Structured sections with live document preview.</span>
            </div>
            <div className="home-meta__item">
              <span className="home-meta__num">02</span>
              <span className="home-meta__label">Preview</span>
              <span className="home-meta__desc">Minimal black-and-white typographic layout.</span>
            </div>
            <div className="home-meta__item">
              <span className="home-meta__num">03</span>
              <span className="home-meta__label">Proof</span>
              <span className="home-meta__desc">Dedicated slot for final build artifacts.</span>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
