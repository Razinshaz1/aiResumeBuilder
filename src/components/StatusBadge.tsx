export type BadgeVariant = 'pending' | 'in-progress' | 'complete' | 'worked' | 'error' | 'locked' | 'shipped';

interface StatusBadgeProps {
  variant: BadgeVariant;
  label: string;
}

export function StatusBadge({ variant, label }: StatusBadgeProps) {
  return (
    <span className={`badge badge--${variant}`}>
      <span className="badge-dot" aria-hidden="true" />
      {label}
    </span>
  );
}
