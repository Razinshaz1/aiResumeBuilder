export type ResumeTemplate = 'classic' | 'modern' | 'minimal';

export type ResumeColorThemeId = 'teal' | 'navy' | 'burgundy' | 'forest' | 'charcoal';

export interface ResumeColorTheme {
  id: ResumeColorThemeId;
  label: string;
  hsl: string;
}

export const RESUME_COLORS: ResumeColorTheme[] = [
  { id: 'teal', label: 'Teal', hsl: 'hsl(168, 60%, 40%)' },
  { id: 'navy', label: 'Navy', hsl: 'hsl(220, 60%, 35%)' },
  { id: 'burgundy', label: 'Burgundy', hsl: 'hsl(345, 60%, 35%)' },
  { id: 'forest', label: 'Forest', hsl: 'hsl(150, 50%, 30%)' },
  { id: 'charcoal', label: 'Charcoal', hsl: 'hsl(0, 0%, 25%)' },
];

export const DEFAULT_RESUME_COLOR: ResumeColorThemeId = 'teal';

export function getResumeColorHsl(id: ResumeColorThemeId): string {
  return RESUME_COLORS.find((c) => c.id === id)?.hsl ?? RESUME_COLORS[0].hsl;
}

export interface PersonalInfo {
  name: string;
  email: string;
  phone: string;
  location: string;
}

export interface EducationEntry {
  id: string;
  school: string;
  degree: string;
  field: string;
  dates: string;
  location: string;
}

export interface ExperienceEntry {
  id: string;
  company: string;
  role: string;
  dates: string;
  location: string;
  highlights: string;
}

export interface ProjectEntry {
  id: string;
  title: string;
  description: string;
  techStack: string[];
  liveUrl: string;
  githubUrl: string;
}

export type SkillCategoryKey = 'technical' | 'soft' | 'tools';

export interface SkillCategories {
  technical: string[];
  soft: string[];
  tools: string[];
}

export interface ResumeLinks {
  github: string;
  linkedin: string;
}

export interface ResumeData {
  personal: PersonalInfo;
  summary: string;
  education: EducationEntry[];
  experience: ExperienceEntry[];
  projects: ProjectEntry[];
  skills: SkillCategories;
  links: ResumeLinks;
}

export const SKILL_CATEGORY_META: {
  key: SkillCategoryKey;
  label: string;
  placeholder: string;
}[] = [
  {
    key: 'technical',
    label: 'Technical Skills',
    placeholder: 'Type a skill and press Enter (e.g., TypeScript)',
  },
  {
    key: 'soft',
    label: 'Soft Skills',
    placeholder: 'Type a skill and press Enter (e.g., Team Leadership)',
  },
  {
    key: 'tools',
    label: 'Tools & Technologies',
    placeholder: 'Type a tool and press Enter (e.g., Docker)',
  },
];

export const SUGGESTED_SKILLS: SkillCategories = {
  technical: ['TypeScript', 'React', 'Node.js', 'PostgreSQL', 'GraphQL'],
  soft: ['Team Leadership', 'Problem Solving'],
  tools: ['Git', 'Docker', 'AWS'],
};

export function getAllSkills(skills: SkillCategories): string[] {
  return [...skills.technical, ...skills.soft, ...skills.tools];
}

export function createId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function createEmptyEducation(): EducationEntry {
  return {
    id: createId('edu'),
    school: '',
    degree: '',
    field: '',
    dates: '',
    location: '',
  };
}

export function createEmptyExperience(): ExperienceEntry {
  return {
    id: createId('exp'),
    company: '',
    role: '',
    dates: '',
    location: '',
    highlights: '',
  };
}

export function createEmptyProject(): ProjectEntry {
  return {
    id: createId('proj'),
    title: '',
    description: '',
    techStack: [],
    liveUrl: '',
    githubUrl: '',
  };
}

export const EMPTY_RESUME: ResumeData = {
  personal: {
    name: '',
    email: '',
    phone: '',
    location: '',
  },
  summary: '',
  education: [
    {
      id: 'edu-initial',
      school: '',
      degree: '',
      field: '',
      dates: '',
      location: '',
    },
  ],
  experience: [
    {
      id: 'exp-initial',
      company: '',
      role: '',
      dates: '',
      location: '',
      highlights: '',
    },
  ],
  projects: [
    {
      id: 'proj-initial',
      title: '',
      description: '',
      techStack: [],
      liveUrl: '',
      githubUrl: '',
    },
  ],
  skills: {
    technical: [],
    soft: [],
    tools: [],
  },
  links: {
    github: '',
    linkedin: '',
  },
};
