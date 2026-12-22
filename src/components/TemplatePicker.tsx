import { Check } from 'lucide-react';
import {
  RESUME_COLORS,
  getResumeColorHsl,
  type ResumeColorThemeId,
  type ResumeTemplate,
} from '../types/resume';

interface TemplatePickerProps {
  template: ResumeTemplate;
  colorTheme: ResumeColorThemeId;
  onSelectTemplate: (template: ResumeTemplate) => void;
  onSelectColor: (color: ResumeColorThemeId) => void;
}

const TEMPLATES: {
  id: ResumeTemplate;
  label: string;
  caption: string;
}[] = [
  { id: 'classic', label: 'Classic', caption: 'Single-column · Serif' },
  { id: 'modern', label: 'Modern', caption: 'Two-column · Sidebar' },
  { id: 'minimal', label: 'Minimal', caption: 'Clean · Sans-serif' },
];

function ThumbnailSketch({
  id,
  accentHsl,
}: {
  id: ResumeTemplate;
  accentHsl: string;
}) {
  if (id === 'modern') {
    return (
      <div className="thumb-sketch thumb-sketch--modern" aria-hidden="true">
        <div className="thumb-sidebar" style={{ backgroundColor: accentHsl }}>
          <span className="thumb-bar thumb-bar--light" style={{ width: '75%' }} />
          <span className="thumb-bar thumb-bar--light-soft" style={{ width: '90%' }} />
          <span className="thumb-bar thumb-bar--light-soft" style={{ width: '65%' }} />
          <div style={{ height: '6px' }} />
          <span className="thumb-bar thumb-bar--light" style={{ width: '60%' }} />
          <div className="thumb-mini-pills">
            <span className="thumb-mini-pill" />
            <span className="thumb-mini-pill" />
            <span className="thumb-mini-pill" />
          </div>
        </div>
        <div className="thumb-main">
          <span className="thumb-bar thumb-bar--dark" style={{ width: '70%', height: '6px' }} />
          <span className="thumb-bar thumb-bar--muted" style={{ width: '95%' }} />
          <span className="thumb-bar thumb-bar--muted" style={{ width: '80%' }} />
          <span className="thumb-heading" style={{ backgroundColor: accentHsl }} />
          <span className="thumb-bar thumb-bar--muted" style={{ width: '100%' }} />
          <span className="thumb-bar thumb-bar--muted" style={{ width: '88%' }} />
          <span className="thumb-heading" style={{ backgroundColor: accentHsl }} />
          <span className="thumb-bar thumb-bar--muted" style={{ width: '92%' }} />
        </div>
      </div>
    );
  }

  if (id === 'minimal') {
    return (
      <div className="thumb-sketch thumb-sketch--minimal" aria-hidden="true">
        <span className="thumb-bar thumb-bar--dark" style={{ width: '52%', height: '6px' }} />
        <span className="thumb-bar thumb-bar--muted" style={{ width: '68%', height: '2.5px' }} />
        <div style={{ height: '7px' }} />
        <span className="thumb-heading thumb-heading--sm" style={{ backgroundColor: accentHsl }} />
        <span className="thumb-bar thumb-bar--muted" style={{ width: '96%' }} />
        <span className="thumb-bar thumb-bar--muted" style={{ width: '82%' }} />
        <div style={{ height: '7px' }} />
        <span className="thumb-heading thumb-heading--sm" style={{ backgroundColor: accentHsl }} />
        <span className="thumb-bar thumb-bar--muted" style={{ width: '90%' }} />
        <span className="thumb-bar thumb-bar--muted" style={{ width: '74%' }} />
      </div>
    );
  }

  // Classic
  return (
    <div className="thumb-sketch thumb-sketch--classic" aria-hidden="true">
      <div className="thumb-classic-head" style={{ borderBottomColor: accentHsl }}>
        <span className="thumb-bar thumb-bar--dark" style={{ width: '56%', height: '6px' }} />
        <span className="thumb-bar thumb-bar--muted" style={{ width: '74%', height: '2.5px' }} />
      </div>
      <span className="thumb-classic-rule" style={{ borderBottomColor: accentHsl }}>
        <span className="thumb-heading" style={{ backgroundColor: accentHsl }} />
      </span>
      <span className="thumb-bar thumb-bar--muted" style={{ width: '98%' }} />
      <span className="thumb-bar thumb-bar--muted" style={{ width: '86%' }} />
      <span className="thumb-classic-rule" style={{ borderBottomColor: accentHsl }}>
        <span className="thumb-heading" style={{ backgroundColor: accentHsl }} />
      </span>
      <span className="thumb-bar thumb-bar--muted" style={{ width: '92%' }} />
      <span className="thumb-bar thumb-bar--muted" style={{ width: '78%' }} />
    </div>
  );
}

export function TemplatePicker({
  template,
  colorTheme,
  onSelectTemplate,
  onSelectColor,
}: TemplatePickerProps) {
  const accentHsl = getResumeColorHsl(colorTheme);
  const activeColor = RESUME_COLORS.find((c) => c.id === colorTheme) ?? RESUME_COLORS[0];

  return (
    <div className="template-picker" aria-label="Template and color customization">
      <div className="template-picker__row" role="radiogroup" aria-label="Choose resume template">
        {TEMPLATES.map((item) => {
          const active = template === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="radio"
              aria-checked={active}
              className={`template-thumb ${active ? 'is-active' : ''}`}
              onClick={() => onSelectTemplate(item.id)}
            >
              {active && (
                <span className="template-thumb__check" aria-hidden="true">
                  <Check size={11} strokeWidth={3} />
                </span>
              )}
              <ThumbnailSketch id={item.id} accentHsl={accentHsl} />
              <span className="template-thumb__label">{item.label}</span>
              <span className="template-thumb__caption">{item.caption}</span>
            </button>
          );
        })}
      </div>

      <div className="color-picker" role="radiogroup" aria-label="Choose accent color theme">
        <span className="color-picker__label">
          Accent Color · <strong>{activeColor.label}</strong>
        </span>
        <div className="color-picker__circles">
          {RESUME_COLORS.map((color) => {
            const active = color.id === colorTheme;
            return (
              <button
                key={color.id}
                type="button"
                role="radio"
                aria-checked={active}
                aria-label={`${color.label} (${color.hsl})`}
                title={color.label}
                className={`color-circle ${active ? 'is-active' : ''}`}
                style={{ backgroundColor: color.hsl }}
                onClick={() => onSelectColor(color.id)}
              >
                {active && <Check size={12} color="#ffffff" strokeWidth={3} aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
