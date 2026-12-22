import type { ResumeTemplate } from '../types/resume';

interface TemplateTabsProps {
  value: ResumeTemplate;
  onChange: (template: ResumeTemplate) => void;
  mono?: boolean;
}

const OPTIONS: { id: ResumeTemplate; label: string }[] = [
  { id: 'classic', label: 'Classic' },
  { id: 'modern', label: 'Modern' },
  { id: 'minimal', label: 'Minimal' },
];

export function TemplateTabs({ value, onChange, mono = false }: TemplateTabsProps) {
  return (
    <div
      className={`template-tabs ${mono ? 'template-tabs--mono' : ''}`}
      role="tablist"
      aria-label="Resume template"
    >
      {OPTIONS.map((option) => {
        const active = value === option.id;
        return (
          <button
            key={option.id}
            type="button"
            role="tab"
            aria-selected={active}
            className={`template-tab ${active ? 'is-active' : ''}`}
            onClick={() => onChange(option.id)}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
