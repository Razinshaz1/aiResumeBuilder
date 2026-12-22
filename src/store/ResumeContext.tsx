import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { SAMPLE_RESUME } from '../data/sampleResume';
import {
  DEFAULT_RESUME_COLOR,
  EMPTY_RESUME,
  RESUME_COLORS,
  SUGGESTED_SKILLS,
  createEmptyEducation,
  createEmptyExperience,
  createEmptyProject,
  type EducationEntry,
  type ExperienceEntry,
  type PersonalInfo,
  type ProjectEntry,
  type ResumeColorThemeId,
  type ResumeData,
  type ResumeLinks,
  type ResumeTemplate,
  type SkillCategories,
  type SkillCategoryKey,
} from '../types/resume';

export const RESUME_STORAGE_KEY = 'resumeBuilderData';
export const TEMPLATE_STORAGE_KEY = 'resumeTemplate';
export const COLOR_STORAGE_KEY = 'resumeColor';

const VALID_TEMPLATES: ResumeTemplate[] = ['classic', 'modern', 'minimal'];
const VALID_COLOR_IDS = RESUME_COLORS.map((c) => c.id);

function readStoredColor(): ResumeColorThemeId {
  try {
    const raw = window.localStorage.getItem(COLOR_STORAGE_KEY);
    if (raw && VALID_COLOR_IDS.includes(raw as ResumeColorThemeId)) {
      return raw as ResumeColorThemeId;
    }
  } catch {
    // Ignore storage access errors gracefully.
  }
  return DEFAULT_RESUME_COLOR;
}

function readStoredTemplate(): ResumeTemplate {
  try {
    const raw = window.localStorage.getItem(TEMPLATE_STORAGE_KEY);
    if (raw && VALID_TEMPLATES.includes(raw as ResumeTemplate)) {
      return raw as ResumeTemplate;
    }
  } catch {
    // Ignore storage access errors gracefully.
  }
  return 'classic';
}

function cloneEmptyResume(): ResumeData {
  return {
    personal: { ...EMPTY_RESUME.personal },
    summary: EMPTY_RESUME.summary,
    education: EMPTY_RESUME.education.map((e) => ({ ...e })),
    experience: EMPTY_RESUME.experience.map((e) => ({ ...e })),
    projects: EMPTY_RESUME.projects.map((p) => ({ ...p, techStack: [...p.techStack] })),
    skills: {
      technical: [],
      soft: [],
      tools: [],
    },
    links: { ...EMPTY_RESUME.links },
  };
}

function asString(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

function dedupeStrings(items: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of items) {
    const trimmed = item.trim();
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      result.push(trimmed);
    }
  }
  return result;
}

function asStringArray(value: unknown): string[] {
  if (Array.isArray(value)) {
    return dedupeStrings(value.map((v) => asString(v)));
  }
  if (typeof value === 'string') {
    return dedupeStrings(value.split(','));
  }
  return [];
}

function normalizeSkills(raw: unknown): SkillCategories {
  if (typeof raw === 'string') {
    // Migrate legacy comma-separated skills string into Technical Skills
    return {
      technical: asStringArray(raw),
      soft: [],
      tools: [],
    };
  }
  if (raw && typeof raw === 'object') {
    const obj = raw as Partial<SkillCategories>;
    return {
      technical: asStringArray(obj.technical),
      soft: asStringArray(obj.soft),
      tools: asStringArray(obj.tools),
    };
  }
  return { technical: [], soft: [], tools: [] };
}

function normalizeProject(entry: unknown, idx: number): ProjectEntry {
  const obj = (entry && typeof entry === 'object' ? entry : {}) as Record<string, unknown>;
  const legacyLink = asString(obj.link);
  const githubUrl =
    asString(obj.githubUrl) ||
    (legacyLink.toLowerCase().includes('github.com') ? legacyLink : '');
  const liveUrl =
    asString(obj.liveUrl) ||
    (legacyLink && !legacyLink.toLowerCase().includes('github.com') ? legacyLink : '');

  return {
    id: asString(obj.id) || `proj-restored-${idx}`,
    title: asString(obj.title) || asString(obj.name),
    description: asString(obj.description).slice(0, 200),
    techStack: Array.isArray(obj.techStack)
      ? asStringArray(obj.techStack)
      : asStringArray(obj.stack),
    liveUrl,
    githubUrl,
  };
}

export function normalizeResumeData(raw: unknown): ResumeData {
  if (!raw || typeof raw !== 'object') {
    return cloneEmptyResume();
  }

  const obj = raw as Record<string, unknown>;
  const personal = (obj.personal && typeof obj.personal === 'object'
    ? obj.personal
    : EMPTY_RESUME.personal) as Partial<PersonalInfo>;
  const links = (obj.links && typeof obj.links === 'object'
    ? obj.links
    : EMPTY_RESUME.links) as Partial<ResumeLinks>;

  const educationRaw = obj.education;
  const education =
    Array.isArray(educationRaw) && educationRaw.length > 0
      ? educationRaw.map((entry, idx) => {
          const e = (entry && typeof entry === 'object' ? entry : {}) as Partial<EducationEntry>;
          return {
            id: asString(e.id) || `edu-restored-${idx}`,
            school: asString(e.school),
            degree: asString(e.degree),
            field: asString(e.field),
            dates: asString(e.dates),
            location: asString(e.location),
          };
        })
      : EMPTY_RESUME.education.map((e) => ({ ...e }));

  const experienceRaw = obj.experience;
  const experience =
    Array.isArray(experienceRaw) && experienceRaw.length > 0
      ? experienceRaw.map((entry, idx) => {
          const e = (entry && typeof entry === 'object' ? entry : {}) as Partial<ExperienceEntry>;
          return {
            id: asString(e.id) || `exp-restored-${idx}`,
            company: asString(e.company),
            role: asString(e.role),
            dates: asString(e.dates),
            location: asString(e.location),
            highlights: asString(e.highlights),
          };
        })
      : EMPTY_RESUME.experience.map((e) => ({ ...e }));

  const projectsRaw = obj.projects;
  const projects = Array.isArray(projectsRaw)
    ? projectsRaw.map((entry, idx) => normalizeProject(entry, idx))
    : EMPTY_RESUME.projects.map((p) => ({ ...p, techStack: [...p.techStack] }));

  return {
    personal: {
      name: asString(personal.name),
      email: asString(personal.email),
      phone: asString(personal.phone),
      location: asString(personal.location),
    },
    summary: asString(obj.summary),
    education,
    experience,
    projects,
    skills: normalizeSkills(obj.skills),
    links: {
      github: asString(links.github),
      linkedin: asString(links.linkedin),
    },
  };
}

function readStoredResume(): ResumeData {
  try {
    const raw = window.localStorage.getItem(RESUME_STORAGE_KEY);
    if (!raw) return cloneEmptyResume();
    return normalizeResumeData(JSON.parse(raw));
  } catch {
    return cloneEmptyResume();
  }
}

interface ResumeContextValue {
  resume: ResumeData;
  template: ResumeTemplate;
  colorTheme: ResumeColorThemeId;
  lastSavedAt: string | null;
  setTemplate: (template: ResumeTemplate) => void;
  setColorTheme: (color: ResumeColorThemeId) => void;
  updatePersonal: (patch: Partial<PersonalInfo>) => void;
  updateSummary: (summary: string) => void;
  addSkill: (category: SkillCategoryKey, skill: string) => void;
  removeSkill: (category: SkillCategoryKey, skill: string) => void;
  applySuggestedSkills: () => void;
  updateLinks: (patch: Partial<ResumeLinks>) => void;
  addEducation: () => void;
  updateEducation: (id: string, patch: Partial<EducationEntry>) => void;
  removeEducation: (id: string) => void;
  addExperience: () => void;
  updateExperience: (id: string, patch: Partial<ExperienceEntry>) => void;
  removeExperience: (id: string) => void;
  addProject: () => ProjectEntry;
  updateProject: (id: string, patch: Partial<ProjectEntry>) => void;
  removeProject: (id: string) => void;
  addProjectTech: (id: string, tag: string) => void;
  removeProjectTech: (id: string, tag: string) => void;
  loadSampleData: () => void;
  clearResume: () => void;
}

const ResumeContext = createContext<ResumeContextValue | null>(null);

export function ResumeProvider({ children }: { children: ReactNode }) {
  const [resume, setResume] = useState<ResumeData>(() => readStoredResume());
  const [template, setTemplateState] = useState<ResumeTemplate>(() => readStoredTemplate());
  const [colorTheme, setColorThemeState] = useState<ResumeColorThemeId>(() => readStoredColor());
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(() => {
    try {
      return window.localStorage.getItem(RESUME_STORAGE_KEY) ? new Date().toISOString() : null;
    } catch {
      return null;
    }
  });

  // Auto-save every form field and section to localStorage under `resumeBuilderData`.
  useEffect(() => {
    try {
      window.localStorage.setItem(RESUME_STORAGE_KEY, JSON.stringify(resume));
      setLastSavedAt(new Date().toISOString());
    } catch {
      // Ignore storage quota/access errors gracefully.
    }
  }, [resume]);

  // Persist selected template independently of resume content and scoring.
  useEffect(() => {
    try {
      window.localStorage.setItem(TEMPLATE_STORAGE_KEY, template);
    } catch {
      // Ignore storage access errors gracefully.
    }
  }, [template]);

  const setTemplate = useCallback((next: ResumeTemplate) => {
    setTemplateState(next);
  }, []);

  // Persist selected color theme independently of resume content and scoring.
  useEffect(() => {
    try {
      window.localStorage.setItem(COLOR_STORAGE_KEY, colorTheme);
    } catch {
      // Ignore storage access errors gracefully.
    }
  }, [colorTheme]);

  const setColorTheme = useCallback((next: ResumeColorThemeId) => {
    setColorThemeState(next);
  }, []);

  // Keep multiple tabs synchronized if storage keys change externally.
  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === RESUME_STORAGE_KEY) {
        setResume(readStoredResume());
      }
      if (event.key === TEMPLATE_STORAGE_KEY) {
        setTemplateState(readStoredTemplate());
      }
      if (event.key === COLOR_STORAGE_KEY) {
        setColorThemeState(readStoredColor());
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const updatePersonal = useCallback((patch: Partial<PersonalInfo>) => {
    setResume((prev) => ({
      ...prev,
      personal: { ...prev.personal, ...patch },
    }));
  }, []);

  const updateSummary = useCallback((summary: string) => {
    setResume((prev) => ({ ...prev, summary }));
  }, []);

  const addSkill = useCallback((category: SkillCategoryKey, skill: string) => {
    const trimmed = skill.trim();
    if (!trimmed) return;
    setResume((prev) => {
      const existing = prev.skills[category];
      if (existing.some((item) => item.toLowerCase() === trimmed.toLowerCase())) {
        return prev;
      }
      return {
        ...prev,
        skills: {
          ...prev.skills,
          [category]: [...existing, trimmed],
        },
      };
    });
  }, []);

  const removeSkill = useCallback((category: SkillCategoryKey, skill: string) => {
    setResume((prev) => ({
      ...prev,
      skills: {
        ...prev.skills,
        [category]: prev.skills[category].filter((item) => item !== skill),
      },
    }));
  }, []);

  const applySuggestedSkills = useCallback(() => {
    setResume((prev) => ({
      ...prev,
      skills: {
        technical: dedupeStrings([...prev.skills.technical, ...SUGGESTED_SKILLS.technical]),
        soft: dedupeStrings([...prev.skills.soft, ...SUGGESTED_SKILLS.soft]),
        tools: dedupeStrings([...prev.skills.tools, ...SUGGESTED_SKILLS.tools]),
      },
    }));
  }, []);

  const updateLinks = useCallback((patch: Partial<ResumeLinks>) => {
    setResume((prev) => ({
      ...prev,
      links: { ...prev.links, ...patch },
    }));
  }, []);

  const addEducation = useCallback(() => {
    setResume((prev) => ({
      ...prev,
      education: [...prev.education, createEmptyEducation()],
    }));
  }, []);

  const updateEducation = useCallback((id: string, patch: Partial<EducationEntry>) => {
    setResume((prev) => ({
      ...prev,
      education: prev.education.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }));
  }, []);

  const removeEducation = useCallback((id: string) => {
    setResume((prev) => ({
      ...prev,
      education: prev.education.filter((item) => item.id !== id),
    }));
  }, []);

  const addExperience = useCallback(() => {
    setResume((prev) => ({
      ...prev,
      experience: [...prev.experience, createEmptyExperience()],
    }));
  }, []);

  const updateExperience = useCallback((id: string, patch: Partial<ExperienceEntry>) => {
    setResume((prev) => ({
      ...prev,
      experience: prev.experience.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }));
  }, []);

  const removeExperience = useCallback((id: string) => {
    setResume((prev) => ({
      ...prev,
      experience: prev.experience.filter((item) => item.id !== id),
    }));
  }, []);

  const addProject = useCallback((): ProjectEntry => {
    const next = createEmptyProject();
    setResume((prev) => ({
      ...prev,
      projects: [...prev.projects, next],
    }));
    return next;
  }, []);

  const updateProject = useCallback((id: string, patch: Partial<ProjectEntry>) => {
    setResume((prev) => ({
      ...prev,
      projects: prev.projects.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }));
  }, []);

  const removeProject = useCallback((id: string) => {
    setResume((prev) => ({
      ...prev,
      projects: prev.projects.filter((item) => item.id !== id),
    }));
  }, []);

  const addProjectTech = useCallback((id: string, tag: string) => {
    const trimmed = tag.trim();
    if (!trimmed) return;
    setResume((prev) => ({
      ...prev,
      projects: prev.projects.map((item) => {
        if (item.id !== id) return item;
        if (item.techStack.some((t) => t.toLowerCase() === trimmed.toLowerCase())) {
          return item;
        }
        return { ...item, techStack: [...item.techStack, trimmed] };
      }),
    }));
  }, []);

  const removeProjectTech = useCallback((id: string, tag: string) => {
    setResume((prev) => ({
      ...prev,
      projects: prev.projects.map((item) =>
        item.id === id
          ? { ...item, techStack: item.techStack.filter((t) => t !== tag) }
          : item
      ),
    }));
  }, []);

  const loadSampleData = useCallback(() => {
    setResume({
      personal: { ...SAMPLE_RESUME.personal },
      summary: SAMPLE_RESUME.summary,
      education: SAMPLE_RESUME.education.map((e) => ({ ...e })),
      experience: SAMPLE_RESUME.experience.map((e) => ({ ...e })),
      projects: SAMPLE_RESUME.projects.map((p) => ({ ...p, techStack: [...p.techStack] })),
      skills: {
        technical: [...SAMPLE_RESUME.skills.technical],
        soft: [...SAMPLE_RESUME.skills.soft],
        tools: [...SAMPLE_RESUME.skills.tools],
      },
      links: { ...SAMPLE_RESUME.links },
    });
  }, []);

  const clearResume = useCallback(() => {
    setResume(cloneEmptyResume());
  }, []);

  return (
    <ResumeContext.Provider
      value={{
        resume,
        template,
        colorTheme,
        lastSavedAt,
        setTemplate,
        setColorTheme,
        updatePersonal,
        updateSummary,
        addSkill,
        removeSkill,
        applySuggestedSkills,
        updateLinks,
        addEducation,
        updateEducation,
        removeEducation,
        addExperience,
        updateExperience,
        removeExperience,
        addProject,
        updateProject,
        removeProject,
        addProjectTech,
        removeProjectTech,
        loadSampleData,
        clearResume,
      }}
    >
      {children}
    </ResumeContext.Provider>
  );
}

export function useResume(): ResumeContextValue {
  const ctx = useContext(ResumeContext);
  if (!ctx) {
    throw new Error('useResume must be used within a ResumeProvider');
  }
  return ctx;
}
