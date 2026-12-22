import { getAllSkills, type ResumeData } from '../types/resume';

export interface AtsCheckResult {
  id: string;
  label: string;
  points: number;
  passed: boolean;
  suggestion: string;
}

export interface AtsScoreReport {
  score: number;
  maxConfiguredPoints: number;
  passedCount: number;
  totalChecks: number;
  summaryWordCount: number;
  projectCount: number;
  experienceCount: number;
  skillCount: number;
  hasImpactMetric: boolean;
  hasLink: boolean;
  hasCompleteEducation: boolean;
  checks: AtsCheckResult[];
  suggestions: string[];
}

function hasText(value: string): boolean {
  return value.trim().length > 0;
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function parseSkills(skills: string): string[] {
  return skills
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

export const IMPACT_METRIC_PATTERN = /\b\d+(?:[.,]\d+)?\s*(?:%|k|K|m|M|x|X|\+)?|\$\s*\d+/;

export function hasMeasurableMetric(text: string): boolean {
  return IMPACT_METRIC_PATTERN.test(text);
}

export function getTopImprovements(report: AtsScoreReport): string[] {
  const items: string[] = [];

  if (report.projectCount < 2) {
    items.push('Add at least 2 projects to strengthen proof of work.');
  }
  if (!report.hasImpactMetric) {
    items.push('Add measurable impact (numbers, %, or metrics) in your bullets.');
  }
  if (report.summaryWordCount < 40) {
    items.push('Expand your summary to 40–120 words for stronger positioning.');
  }
  if (report.skillCount < 8) {
    items.push('Expand your skills list to at least 8 relevant items.');
  }
  if (report.experienceCount < 1) {
    items.push('Add experience, internship, or substantive project work.');
  }

  return items.slice(0, 3);
}

export function calculateAtsScore(resume: ResumeData): AtsScoreReport {
  const summaryWordCount = countWords(resume.summary);
  const summaryPassed = summaryWordCount >= 40 && summaryWordCount <= 120;

  const filledProjects = resume.projects.filter(
    (p) =>
      hasText(p.title) ||
      p.techStack.length > 0 ||
      hasText(p.liveUrl) ||
      hasText(p.githubUrl) ||
      hasText(p.description)
  );
  const projectsPassed = filledProjects.length >= 2;

  const filledExperience = resume.experience.filter(
    (e) =>
      hasText(e.company) ||
      hasText(e.role) ||
      hasText(e.dates) ||
      hasText(e.location) ||
      hasText(e.highlights)
  );
  const experiencePassed = filledExperience.length >= 1;

  const skillItems = getAllSkills(resume.skills);
  const skillsPassed = skillItems.length >= 8;

  const hasLink = hasText(resume.links.github) || hasText(resume.links.linkedin);

  const bulletCorpus = [
    ...resume.experience.map((e) => e.highlights),
    ...resume.projects.map((p) => p.description),
  ].join('\n');
  const hasImpactMetric = IMPACT_METRIC_PATTERN.test(bulletCorpus);

  const hasCompleteEducation = resume.education.some(
    (edu) =>
      hasText(edu.school) &&
      hasText(edu.degree) &&
      hasText(edu.field) &&
      hasText(edu.dates) &&
      hasText(edu.location)
  );

  // Ordered by impact so the top 3 missing checks surface first.
  const checks: AtsCheckResult[] = [
    {
      id: 'summary-length',
      label: 'Summary length (40–120 words)',
      points: 15,
      passed: summaryPassed,
      suggestion: 'Write a stronger summary (40–120 words).',
    },
    {
      id: 'impact-metrics',
      label: 'Measurable impact in bullets',
      points: 15,
      passed: hasImpactMetric,
      suggestion: 'Add measurable impact (numbers) in bullets.',
    },
    {
      id: 'projects-count',
      label: 'At least 2 projects',
      points: 10,
      passed: projectsPassed,
      suggestion: 'Add at least 2 projects.',
    },
    {
      id: 'experience-count',
      label: 'At least 1 experience entry',
      points: 10,
      passed: experiencePassed,
      suggestion: 'Add at least 1 experience entry.',
    },
    {
      id: 'skills-count',
      label: 'At least 8 skills',
      points: 10,
      passed: skillsPassed,
      suggestion: 'Add more skills (target 8+).',
    },
    {
      id: 'profile-links',
      label: 'GitHub or LinkedIn link',
      points: 10,
      passed: hasLink,
      suggestion: 'Add a GitHub or LinkedIn link.',
    },
    {
      id: 'education-complete',
      label: 'Complete education entry',
      points: 10,
      passed: hasCompleteEducation,
      suggestion: 'Complete all fields in at least one education entry.',
    },
  ];

  const rawScore = checks.reduce((sum, item) => sum + (item.passed ? item.points : 0), 0);
  const score = Math.min(100, rawScore);
  const maxConfiguredPoints = checks.reduce((sum, item) => sum + item.points, 0);
  const passedCount = checks.filter((item) => item.passed).length;

  const suggestions = checks
    .filter((item) => !item.passed)
    .slice(0, 3)
    .map((item) => item.suggestion);

  return {
    score,
    maxConfiguredPoints,
    passedCount,
    totalChecks: checks.length,
    summaryWordCount,
    projectCount: filledProjects.length,
    experienceCount: filledExperience.length,
    skillCount: skillItems.length,
    hasImpactMetric,
    hasLink,
    hasCompleteEducation,
    checks,
    suggestions,
  };
}
