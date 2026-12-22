import { Link } from 'react-router-dom';
import { PROJECT_NAME, TOPBAR_BRAND } from '../data/steps';
import { StatusBadge, type BadgeVariant } from './StatusBadge';

interface TopBarProps {
  centerText: string;
  badgeVariant: BadgeVariant;
  badgeLabel: string;
}

export function TopBar({ centerText, badgeVariant, badgeLabel }: TopBarProps) {
  return (
    <header className="topbar" role="banner">
      <div className="topbar__left">
        <Link to="/rb/01-problem" className="topbar__brand" title={PROJECT_NAME}>
          <span className="topbar__mark" aria-hidden="true" />
          <span>{TOPBAR_BRAND}</span>
        </Link>
        <span className="topbar__divider" aria-hidden="true" />
        <span className="topbar__project-tag">KodNest Build System</span>
      </div>

      <div className="topbar__center" aria-live="polite">
        {centerText}
      </div>

      <div className="topbar__right">
        <StatusBadge variant={badgeVariant} label={badgeLabel} />
      </div>
    </header>
  );
}
