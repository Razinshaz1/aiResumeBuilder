import { hasMeasurableMetric } from './atsScoring';

export const ACTION_VERBS = [
  'Built',
  'Developed',
  'Designed',
  'Implemented',
  'Led',
  'Improved',
  'Created',
  'Optimized',
  'Automated',
] as const;

const ACTION_VERB_REGEX = new RegExp(`^(?:${ACTION_VERBS.join('|')})\\b`, 'i');

export interface BulletGuidanceItem {
  index: number;
  text: string;
  suggestions: string[];
}

export function analyzeBullets(rawText: string): BulletGuidanceItem[] {
  const lines = rawText
    .split('\n')
    .map((line) => line.replace(/^[-•*\s]+/, '').trim())
    .filter(Boolean);

  return lines
    .map((text, index) => {
      const suggestions: string[] = [];
      if (!ACTION_VERB_REGEX.test(text)) {
        suggestions.push('Start with a strong action verb.');
      }
      if (!hasMeasurableMetric(text)) {
        suggestions.push('Add measurable impact (numbers).');
      }
      return { index: index + 1, text, suggestions };
    })
    .filter((item) => item.suggestions.length > 0);
}
