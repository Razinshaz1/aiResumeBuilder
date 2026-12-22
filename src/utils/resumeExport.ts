import type { ResumeData } from '../types/resume';
import { parseSkills } from './atsScoring';

function hasText(value: string): boolean {
  return value.trim().length > 0;
}

export interface ExportValidationResult {
  isIncomplete: boolean;
  missing: string[];
  message: string;
}

export function getExportWarnings(data: ResumeData): ExportValidationResult {
  const missing: string[] = [];

  if (!hasText(data.personal.name)) {
    missing.push('name');
  }

  const hasExperience = data.experience.some(
    (e) =>
      hasText(e.company) ||
      hasText(e.role) ||
      hasText(e.dates) ||
      hasText(e.location) ||
      hasText(e.highlights)
  );
  const hasProject = data.projects.some(
    (p) => hasText(p.name) || hasText(p.stack) || hasText(p.link) || hasText(p.description)
  );

  if (!hasExperience && !hasProject) {
    missing.push('at least one experience or project entry');
  }

  return {
    isIncomplete: missing.length > 0,
    missing,
    message: 'Your resume may look incomplete.',
  };
}

export function formatResumeAsText(data: ResumeData): string {
  const blocks: string[] = [];

  // Name & Contact
  const headerLines: string[] = [];
  if (hasText(data.personal.name)) {
    headerLines.push(data.personal.name.trim());
  }
  const contactParts = [data.personal.email, data.personal.phone, data.personal.location]
    .map((v) => v.trim())
    .filter(Boolean);
  if (contactParts.length > 0) {
    headerLines.push(contactParts.join(' | '));
  }
  if (headerLines.length > 0) {
    blocks.push(headerLines.join('\n'));
  }

  // Summary
  if (hasText(data.summary)) {
    blocks.push(`SUMMARY\n${data.summary.trim()}`);
  }

  // Education
  const filledEducation = data.education.filter(
    (e) =>
      hasText(e.school) ||
      hasText(e.degree) ||
      hasText(e.field) ||
      hasText(e.dates) ||
      hasText(e.location)
  );
  if (filledEducation.length > 0) {
    const entries = filledEducation.map((edu) => {
      const lines: string[] = [];
      const top = [edu.school.trim() || 'Institution', edu.dates.trim()].filter(Boolean).join(' — ');
      lines.push(top);
      const degreeLine = [edu.degree.trim(), edu.field.trim()].filter(Boolean).join(', ');
      const sub = [degreeLine, edu.location.trim()].filter(Boolean).join(' | ');
      if (sub) lines.push(sub);
      return lines.join('\n');
    });
    blocks.push(`EDUCATION\n${entries.join('\n\n')}`);
  }

  // Experience
  const filledExperience = data.experience.filter(
    (e) =>
      hasText(e.company) ||
      hasText(e.role) ||
      hasText(e.dates) ||
      hasText(e.location) ||
      hasText(e.highlights)
  );
  if (filledExperience.length > 0) {
    const entries = filledExperience.map((item) => {
      const lines: string[] = [];
      const top = [item.role.trim() || item.company.trim() || 'Experience', item.dates.trim()]
        .filter(Boolean)
        .join(' — ');
      lines.push(top);
      const companyLine = item.role.trim() ? item.company.trim() : '';
      const sub = [companyLine, item.location.trim()].filter(Boolean).join(' | ');
      if (sub) lines.push(sub);
      const bullets = item.highlights
        .split('\n')
        .map((line) => line.replace(/^[-•*\s]+/, '').trim())
        .filter(Boolean);
      for (const bullet of bullets) {
        lines.push(`- ${bullet}`);
      }
      return lines.join('\n');
    });
    blocks.push(`EXPERIENCE\n${entries.join('\n\n')}`);
  }

  // Projects
  const filledProjects = data.projects.filter(
    (p) => hasText(p.name) || hasText(p.stack) || hasText(p.link) || hasText(p.description)
  );
  if (filledProjects.length > 0) {
    const entries = filledProjects.map((proj) => {
      const lines: string[] = [];
      const top = [proj.name.trim() || 'Project', proj.stack.trim()].filter(Boolean).join(' — ');
      lines.push(top);
      if (hasText(proj.link)) lines.push(proj.link.trim());
      if (hasText(proj.description)) {
        const descLines = proj.description
          .split('\n')
          .map((line) => line.replace(/^[-•*\s]+/, '').trim())
          .filter(Boolean);
        for (const desc of descLines) {
          lines.push(`- ${desc}`);
        }
      }
      return lines.join('\n');
    });
    blocks.push(`PROJECTS\n${entries.join('\n\n')}`);
  }

  // Skills
  const skillItems = parseSkills(data.skills);
  if (skillItems.length > 0) {
    blocks.push(`SKILLS\n${skillItems.join(', ')}`);
  }

  // Links
  const linkLines: string[] = [];
  if (hasText(data.links.github)) linkLines.push(`GitHub: ${data.links.github.trim()}`);
  if (hasText(data.links.linkedin)) linkLines.push(`LinkedIn: ${data.links.linkedin.trim()}`);
  if (linkLines.length > 0) {
    blocks.push(`LINKS\n${linkLines.join('\n')}`);
  }

  return blocks.join('\n\n');
}
