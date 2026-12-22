import { useCallback, useEffect, useMemo, useState } from 'react';
import { BUILD_STEPS, PROOF_LINKS_KEY } from '../data/steps';

export type StepStatus = 'pending' | 'worked' | 'error';

export interface StepArtifact {
  stepNumber: number;
  artifactKey: string;
  status: StepStatus;
  type: 'screenshot' | 'link' | 'confirmation' | 'note';
  label: string;
  fileName?: string;
  fileSize?: number;
  mimeType?: string;
  dataUrl?: string;
  url?: string;
  note?: string;
  updatedAt: string;
}

export interface ProofLinks {
  lovableLink: string;
  githubLink: string;
  deployLink: string;
}

export type ArtifactsMap = Record<number, StepArtifact | null>;

const DEFAULT_PROOF_LINKS: ProofLinks = {
  lovableLink: '',
  githubLink: '',
  deployLink: '',
};

function readArtifact(stepNumber: number): StepArtifact | null {
  const key = `rb_step_${stepNumber}_artifact`;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StepArtifact;
    if (!parsed || typeof parsed !== 'object') return null;
    return parsed;
  } catch {
    return null;
  }
}

function readAllArtifacts(): ArtifactsMap {
  const map: ArtifactsMap = {};
  for (const step of BUILD_STEPS) {
    map[step.number] = readArtifact(step.number);
  }
  return map;
}

function readProofLinks(): ProofLinks {
  try {
    const raw = window.localStorage.getItem(PROOF_LINKS_KEY);
    if (!raw) return DEFAULT_PROOF_LINKS;
    const parsed = JSON.parse(raw) as Partial<ProofLinks>;
    return {
      lovableLink: typeof parsed.lovableLink === 'string' ? parsed.lovableLink : '',
      githubLink: typeof parsed.githubLink === 'string' ? parsed.githubLink : '',
      deployLink: typeof parsed.deployLink === 'string' ? parsed.deployLink : '',
    };
  } catch {
    return DEFAULT_PROOF_LINKS;
  }
}

export function isStepComplete(artifact: StepArtifact | null | undefined): boolean {
  if (!artifact) return false;
  return artifact.status !== 'error';
}

export function getFirstIncompleteStepNumber(artifacts: ArtifactsMap): number {
  for (const step of BUILD_STEPS) {
    if (!isStepComplete(artifacts[step.number])) {
      return step.number;
    }
  }
  return BUILD_STEPS.length;
}

export function isStepUnlocked(stepNumber: number, artifacts: ArtifactsMap): boolean {
  if (stepNumber <= 1) return true;
  for (let i = 1; i < stepNumber; i += 1) {
    if (!isStepComplete(artifacts[i])) {
      return false;
    }
  }
  return true;
}

export function isValidHttpUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function formatBytes(bytes?: number): string {
  if (!bytes || bytes <= 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function useBuildTrack() {
  const [artifacts, setArtifacts] = useState<ArtifactsMap>(() => readAllArtifacts());
  const [proofLinks, setProofLinks] = useState<ProofLinks>(() => readProofLinks());
  const [storageWarning, setStorageWarning] = useState<string | null>(null);

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (!event.key || event.key.startsWith('rb_step_')) {
        setArtifacts(readAllArtifacts());
      }
      if (!event.key || event.key === PROOF_LINKS_KEY) {
        setProofLinks(readProofLinks());
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const persistArtifact = useCallback((stepNumber: number, artifact: StepArtifact): boolean => {
    const key = `rb_step_${stepNumber}_artifact`;
    try {
      window.localStorage.setItem(key, JSON.stringify(artifact));
      setStorageWarning(null);
      setArtifacts((prev) => ({ ...prev, [stepNumber]: artifact }));
      return true;
    } catch {
      // Handle localStorage quota gracefully for large screenshots
      if (artifact.dataUrl) {
        const fallback: StepArtifact = {
          ...artifact,
          dataUrl: undefined,
          note: artifact.note
            ? `${artifact.note} (Image preview omitted due to browser storage limit.)`
            : 'Screenshot verified (preview omitted due to browser storage limit).',
        };
        try {
          window.localStorage.setItem(key, JSON.stringify(fallback));
          setStorageWarning(
            `Saved metadata to ${key}, but the image exceeded browser localStorage quota.`
          );
          setArtifacts((prev) => ({ ...prev, [stepNumber]: fallback }));
          return true;
        } catch {
          setStorageWarning(`Unable to write ${key} to localStorage.`);
          return false;
        }
      }
      setStorageWarning(`Unable to write ${key} to localStorage.`);
      return false;
    }
  }, []);

  const saveScreenshotArtifact = useCallback(
    (stepNumber: number, file: File): Promise<boolean> => {
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => {
          const result = typeof reader.result === 'string' ? reader.result : undefined;
          const artifact: StepArtifact = {
            stepNumber,
            artifactKey: `rb_step_${stepNumber}_artifact`,
            status: 'worked',
            type: 'screenshot',
            label: file.name,
            fileName: file.name,
            fileSize: file.size,
            mimeType: file.type || 'image/png',
            dataUrl: result,
            updatedAt: new Date().toISOString(),
          };
          resolve(persistArtifact(stepNumber, artifact));
        };
        reader.onerror = () => {
          setStorageWarning('Could not read the selected image file.');
          resolve(false);
        };
        reader.readAsDataURL(file);
      });
    },
    [persistArtifact]
  );

  const saveLinkArtifact = useCallback(
    (stepNumber: number, url: string, note?: string): boolean => {
      const trimmed = url.trim();
      const artifact: StepArtifact = {
        stepNumber,
        artifactKey: `rb_step_${stepNumber}_artifact`,
        status: 'worked',
        type: 'link',
        label: trimmed,
        url: trimmed,
        note: note?.trim() || undefined,
        updatedAt: new Date().toISOString(),
      };
      return persistArtifact(stepNumber, artifact);
    },
    [persistArtifact]
  );

  const markWorked = useCallback(
    (stepNumber: number): boolean => {
      const existing = readArtifact(stepNumber);
      const artifact: StepArtifact = existing && existing.type !== 'confirmation'
        ? {
            ...existing,
            status: 'worked',
            updatedAt: new Date().toISOString(),
          }
        : {
            stepNumber,
            artifactKey: `rb_step_${stepNumber}_artifact`,
            status: 'worked',
            type: 'confirmation',
            label: 'Marked as worked',
            note: 'Step verified in Lovable build flow.',
            updatedAt: new Date().toISOString(),
          };
      return persistArtifact(stepNumber, artifact);
    },
    [persistArtifact]
  );

  const markError = useCallback(
    (stepNumber: number, note: string): boolean => {
      const existing = readArtifact(stepNumber);
      const artifact: StepArtifact = {
        stepNumber,
        artifactKey: `rb_step_${stepNumber}_artifact`,
        status: 'error',
        type: existing?.type === 'screenshot' ? 'screenshot' : 'note',
        label: existing?.fileName || 'Error logged — step blocked',
        fileName: existing?.fileName,
        fileSize: existing?.fileSize,
        mimeType: existing?.mimeType,
        dataUrl: existing?.dataUrl,
        url: existing?.url,
        note: note.trim() || 'Build issue reported. Resolve before advancing.',
        updatedAt: new Date().toISOString(),
      };
      return persistArtifact(stepNumber, artifact);
    },
    [persistArtifact]
  );

  const clearArtifact = useCallback((stepNumber: number) => {
    const key = `rb_step_${stepNumber}_artifact`;
    window.localStorage.removeItem(key);
    setStorageWarning(null);
    setArtifacts((prev) => ({ ...prev, [stepNumber]: null }));
  }, []);

  const updateProofLinks = useCallback((next: Partial<ProofLinks>) => {
    setProofLinks((prev) => {
      const merged = { ...prev, ...next };
      try {
        window.localStorage.setItem(PROOF_LINKS_KEY, JSON.stringify(merged));
      } catch {
        // ignore quota errors for tiny strings
      }
      return merged;
    });
  }, []);

  const resetAll = useCallback(() => {
    for (const step of BUILD_STEPS) {
      window.localStorage.removeItem(step.artifactKey);
    }
    window.localStorage.removeItem(PROOF_LINKS_KEY);
    setStorageWarning(null);
    setArtifacts(readAllArtifacts());
    setProofLinks(DEFAULT_PROOF_LINKS);
  }, []);

  const completedCount = useMemo(
    () => BUILD_STEPS.filter((s) => isStepComplete(artifacts[s.number])).length,
    [artifacts]
  );

  const allStepsComplete = completedCount === BUILD_STEPS.length;

  const firstIncompleteStep = useMemo(
    () => getFirstIncompleteStepNumber(artifacts),
    [artifacts]
  );

  return {
    artifacts,
    proofLinks,
    completedCount,
    allStepsComplete,
    firstIncompleteStep,
    storageWarning,
    clearStorageWarning: () => setStorageWarning(null),
    saveScreenshotArtifact,
    saveLinkArtifact,
    markWorked,
    markError,
    clearArtifact,
    updateProofLinks,
    resetAll,
  };
}
