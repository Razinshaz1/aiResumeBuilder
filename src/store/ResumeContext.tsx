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
  EMPTY_RESUME,
  createEmptyEducation,
  createEmptyExperience,
  createEmptyProject,
  type EducationEntry,
  type ExperienceEntry,
  type PersonalInfo,
  type ProjectEntry,
  type ResumeData,
  type ResumeLinks,
  type ResumeTemplate,
} from '../types/resume';

export const RESUME_STORAGE_KEY = 'resumeBuilderData';
export const TEMPLATE_STORAGE_KEY = 'resumeTemplate';

const VALID_TEMPLATES: ResumeTemplate[] = ['classic', 'modern', 'minimal'];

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
    projects: EMPTY_RESUME.projects.map((p) => ({ ...p })),
    skills: EMPTY_RESUME.skills,
    links: { ...EMPTY_RESUME.links },
  };
}

function asString(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

function normalizeResumeData(raw: unknown): ResumeData {
  if (!raw || typeof raw !== 'object') {
    return cloneEmptyResume();
  }

  const obj = raw as Partial<ResumeData>;
  const personal = obj.personal && typeof obj.personal === 'object' ? obj.personal : EMPTY_RESUME.personal;
  const links = obj.links && typeof obj.links === 'object' ? obj.links : EMPTY_RESUME.links;

  const education =
    Array.isArray(obj.education) && obj.education.length > 0
      ? obj.education.map((entry, idx) => ({
          id: asString(entry?.id) || `edu-restored-${idx}`,
          school: asString(entry?.school),
          degree: asString(entry?.degree),
          field: asString(entry?.field),
          dates: asString(entry?.dates),
          location: asString(entry?.location),
        }))
      : EMPTY_RESUME.education.map((e) => ({ ...e }));

  const experience =
    Array.isArray(obj.experience) && obj.experience.length > 0
      ? obj.experience.map((entry, idx) => ({
          id: asString(entry?.id) || `exp-restored-${idx}`,
          company: asString(entry?.company),
          role: asString(entry?.role),
          dates: asString(entry?.dates),
          location: asString(entry?.location),
          highlights: asString(entry?.highlights),
        }))
      : EMPTY_RESUME.experience.map((e) => ({ ...e }));

  const projects =
    Array.isArray(obj.projects) && obj.projects.length > 0
      ? obj.projects.map((entry, idx) => ({
          id: asString(entry?.id) || `proj-restored-${idx}`,
          name: asString(entry?.name),
          stack: asString(entry?.stack),
          link: asString(entry?.link),
          description: asString(entry?.description),
        }))
      : EMPTY_RESUME.projects.map((p) => ({ ...p }));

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
    skills: asString(obj.skills),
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
  lastSavedAt: string | null;
  setTemplate: (template: ResumeTemplate) => void;
  updatePersonal: (patch: Partial<PersonalInfo>) => void;
  updateSummary: (summary: string) => void;
  updateSkills: (skills: string) => void;
  updateLinks: (patch: Partial<ResumeLinks>) => void;
  addEducation: () => void;
  updateEducation: (id: string, patch: Partial<EducationEntry>) => void;
  removeEducation: (id: string) => void;
  addExperience: () => void;
  updateExperience: (id: string, patch: Partial<ExperienceEntry>) => void;
  removeExperience: (id: string) => void;
  addProject: () => void;
  updateProject: (id: string, patch: Partial<ProjectEntry>) => void;
  removeProject: (id: string) => void;
  loadSampleData: () => void;
  clearResume: () => void;
}

const ResumeContext = createContext<ResumeContextValue | null>(null);

export function ResumeProvider({ children }: { children: ReactNode }) {
  const [resume, setResume] = useState<ResumeData>(() => readStoredResume());
  const [template, setTemplateState] = useState<ResumeTemplate>(() => readStoredTemplate());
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

  // Keep multiple tabs synchronized if storage keys change externally.
  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === RESUME_STORAGE_KEY) {
        setResume(readStoredResume());
      }
      if (event.key === TEMPLATE_STORAGE_KEY) {
        setTemplateState(readStoredTemplate());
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

  const updateSkills = useCallback((skills: string) => {
    setResume((prev) => ({ ...prev, skills }));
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

  const addProject = useCallback(() => {
    setResume((prev) => ({
      ...prev,
      projects: [...prev.projects, createEmptyProject()],
    }));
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

  const loadSampleData = useCallback(() => {
    setResume({
      personal: { ...SAMPLE_RESUME.personal },
      summary: SAMPLE_RESUME.summary,
      education: SAMPLE_RESUME.education.map((e) => ({ ...e })),
      experience: SAMPLE_RESUME.experience.map((e) => ({ ...e })),
      projects: SAMPLE_RESUME.projects.map((p) => ({ ...p })),
      skills: SAMPLE_RESUME.skills,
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
        lastSavedAt,
        setTemplate,
        updatePersonal,
        updateSummary,
        updateSkills,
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
