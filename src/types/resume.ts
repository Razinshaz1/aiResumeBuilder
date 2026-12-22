export type ResumeTemplate = 'classic' | 'modern' | 'minimal';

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
  name: string;
  stack: string;
  link: string;
  description: string;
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
  skills: string;
  links: ResumeLinks;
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
    name: '',
    stack: '',
    link: '',
    description: '',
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
      name: '',
      stack: '',
      link: '',
      description: '',
    },
  ],
  skills: '',
  links: {
    github: '',
    linkedin: '',
  },
};
