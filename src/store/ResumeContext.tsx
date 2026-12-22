import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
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
} from '../types/resume';

interface ResumeContextValue {
  resume: ResumeData;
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
  const [resume, setResume] = useState<ResumeData>(EMPTY_RESUME);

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
    setResume(EMPTY_RESUME);
  }, []);

  return (
    <ResumeContext.Provider
      value={{
        resume,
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
