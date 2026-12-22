import { getAllSkills, type ResumeData } from '../types/resume';

export interface AtsCheckResult {
  id: string;
  label: string;
  points: number;
  passed: boolean;
  suggestion: string;
}

export type AtsTierId = 'needs-work' | 'getting-there' | 'strong';

export interface AtsTierInfo {
  id: AtsTierId;
  label: 'Needs Work' | 'Getting There' | 'Strong Resume';
  color: string;
  bg: string;
  border: string;
}

export interface AtsScoreReport {
  score: number;
  maxConfiguredPoints: number;
  passedCount: number;
  totalChecks: number;
  tier: AtsTierInfo;
  summaryCharCount: number;
  summaryWordCount: number;
  projectCount: number;
  experienceCount: number;
  experienceWithBulletsCount: number;
  educationCount: number;
  skillCount: number;
  hasImpactMetric: boolean;
  hasLink: boolean;
  hasSummaryActionVerb: boolean;
  checks: AtsCheckResult[];
  suggestions: string[];
  missingChecks: AtsCheckResult[];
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

export const SUMMARY_ACTION_VERBS = [
  'built',
  'led',
  'designed',
  'improved',
  'developed',
  'implemented',
  'created',
  'optimized',
  'automated',
  'managed',
  'launched',
  'delivered',
  'scaled',
  'reduced',
  'increased',
  'architected',
  'engineered',
] as const;

const SUMMARY_ACTION_VERB_PATTERN = new RegExp(
  `\\b(?:${SUMMARY_ACTION_VERBS.join('|')})\\b`,
  'i'
);

export function getScoreTier(score: number): AtsTierInfo {
  if (score <= 40) {
    return {
      id: 'needs-work',
      label: 'Needs Work',
      color: '#b91c1c',
      bg: '#fef2f2',
      border: '#fecaca',
    };
  }
  if (score <= 70) {
    return {
      id: 'getting-there',
      label: 'Getting There',
      color: '#b45309',
      bg: '#fffbeb',
      border: '#fde68a',
    };
  }
  return {
    id: 'strong',
    label: 'Strong Resume',
    color: '#15803d',
    bg: '#f0fdf4',
    border: '#bbf7d0',
  };
}

export function getTopImprovements(report: AtsScoreReport): string[] {
  return report.missingChecks.slice(0, 3).map((item) => item.suggestion);
}

export function calculateAtsScore(resume: ResumeData): AtsScoreReport {
  const hasName = hasText(resume.personal.name);
  const hasEmail = hasText(resume.personal.email);
  const hasPhone = hasText(resume.personal.phone);
  const hasLinkedIn = hasText(resume.links.linkedin);
  const hasGitHub = hasText(resume.links.github);
  const hasLink = hasLinkedIn || hasGitHub;

  const summaryTrimmed = resume.summary.trim();
  const summaryCharCount = summaryTrimmed.length;
  const summaryWordCount = countWords(summaryTrimmed);
  const summaryLengthPassed = summaryCharCount > 50;
  const hasSummaryActionVerb = SUMMARY_ACTION_VERB_PATTERN.test(summaryTrimmed);

  const filledExperience = resume.experience.filter(
    (e) =>
      hasText(e.company) ||
      hasText(e.role) ||
      hasText(e.dates) ||
      hasText(e.location) ||
      hasText(e.highlights)
  );
  const experienceWithBulletsCount = resume.experience.filter((e) =>
    e.highlights
      .split('\n')
      .map((line) => line.replace(/^[-•*\s]+/, '').trim())
      .some((line) => line.length > 0)
  ).length;
  const experienceBulletsPassed = experienceWithBulletsCount >= 1;

  const filledEducation = resume.education.filter(
    (e) =>
      hasText(e.school) ||
      hasText(e.degree) ||
      hasText(e.field) ||
      hasText(e.dates) ||
      hasText(e.location)
  );
  const educationPassed = filledEducation.length >= 1;

  const skillItems = getAllSkills(resume.skills);
  const skillsPassed = skillItems.length >= 5;

  const filledProjects = resume.projects.filter(
    (p) =>
      hasText(p.title) ||
      p.techStack.length > 0 ||
      hasText(p.liveUrl) ||
      hasText(p.githubUrl) ||
      hasText(p.description)
  );
  const projectsPassed = filledProjects.length >= 1;

  const bulletCorpus = [
    ...resume.experience.map((e) => e.highlights),
    ...resume.projects.map((p) => p.description),
  ].join('\n');
  const hasImpactMetric = hasMeasurableMetric(bulletCorpus);

  // Deterministic 11-rule scoring table (sums to exactly 100 points).
  const checks: AtsCheckResult[] = [
    {
      id: 'name',
      label: 'Full name provided',
      points: 10,
      passed: hasName,
      suggestion: 'Add your full name (+10 points)',
    },
    {
      id: 'email',
      label: 'Email provided',
      points: 10,
      passed: hasEmail,
      suggestion: 'Add your email address (+10 points)',
    },
    {
      id: 'summary-length',
      label: 'Summary over 50 characters',
      points: 10,
      passed: summaryLengthPassed,
      suggestion: 'Add a professional summary (+10 points)',
    },
    {
      id: 'experience-bullets',
      label: 'Experience entry with bullets',
      points: 15,
      passed: experienceBulletsPassed,
      suggestion: 'Add at least 1 experience entry with bullets (+15 points)',
    },
    {
      id: 'education',
      label: 'At least 1 education entry',
      points: 10,
      passed: educationPassed,
      suggestion: 'Add at least 1 education entry (+10 points)',
    },
    {
      id: 'skills',
      label: 'At least 5 skills added',
      points: 10,
      passed: skillsPassed,
      suggestion: 'Add at least 5 skills (+10 points)',
    },
    {
      id: 'projects',
      label: 'At least 1 project added',
      points: 10,
      passed: projectsPassed,
      suggestion: 'Add at least 1 project (+10 points)',
    },
    {
      id: 'phone',
      label: 'Phone provided',
      points: 5,
      passed: hasPhone,
      suggestion: 'Add your phone number (+5 points)',
    },
    {
      id: 'linkedin',
      label: 'LinkedIn provided',
      points: 5,
      passed: hasLinkedIn,
      suggestion: 'Add your LinkedIn profile URL (+5 points)',
    },
    {
      id: 'github',
      label: 'GitHub provided',
      points: 5,
      passed: hasGitHub,
      suggestion: 'Add your GitHub profile URL (+5 points)',
    },
    {
      id: 'summary-action-verbs',
      label: 'Summary includes action verbs',
      points: 10,
      passed: hasSummaryActionVerb,
      suggestion: 'Add action verbs to your summary (e.g., built, led, designed, improved) (+10 points)',
    },
  ];

  const rawScore = checks.reduce((sum, item) => sum + (item.passed ? item.points : 0), 0);
  const score = Math.min(100, Math.max(0, rawScore));
  const maxConfiguredPoints = checks.reduce((sum, item) => sum + item.points, 0);
  const passedCount = checks.filter((item) => item.passed).length;
  const missingChecks = checks.filter((item) => !item.passed);
  const suggestions = missingChecks.map((item) => item.suggestion);

  return {
    score,
    maxConfiguredPoints,
    passedCount,
    totalChecks: checks.length,
    tier: getScoreTier(score),
    summaryCharCount,
    summaryWordCount,
    projectCount: filledProjects.length,
    experienceCount: filledExperience.length,
    experienceWithBulletsCount,
    educationCount: filledEducation.length,
    skillCount: skillItems.length,
    hasImpactMetric,
    hasLink,
    hasSummaryActionVerb,
    checks,
    suggestions,
    missingChecks,
  };
}
