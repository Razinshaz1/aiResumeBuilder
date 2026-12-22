import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  ExternalLink,
  ImagePlus,
} from 'lucide-react';
import type { BuildStep } from '../data/steps';
import type { StepArtifact } from '../store/useBuildTrack';

interface BuildPanelProps {
  step: BuildStep;
  artifact: StepArtifact | null;
  onMarkWorked: () => void;
  onMarkError: (note: string) => void;
  onUploadScreenshot: (file: File) => Promise<boolean>;
}

export function BuildPanel({
  step,
  artifact,
  onMarkWorked,
  onMarkError,
  onUploadScreenshot,
}: BuildPanelProps) {
  const [promptText, setPromptText] = useState(step.lovablePrompt);
  const [copied, setCopied] = useState(false);
  const [showErrorForm, setShowErrorForm] = useState(false);
  const [errorNote, setErrorNote] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setPromptText(step.lovablePrompt);
    setCopied(false);
    setShowErrorForm(artifact?.status === 'error');
    setErrorNote(artifact?.status === 'error' ? artifact.note || '' : '');
  }, [step.number, step.lovablePrompt, artifact?.status, artifact?.note]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(promptText);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = promptText;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const handleScreenshotChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    await onUploadScreenshot(file);
    setIsUploading(false);
    event.target.value = '';
  };

  const handleSaveError = () => {
    onMarkError(errorNote);
    setShowErrorForm(true);
  };

  return (
    <aside className="build-panel" aria-label="Secondary build panel">
      <div className="build-panel__section">
        <span className="panel__label">Build Panel · Step {step.number}</span>
        <h2 className="build-panel__heading">Copy This Into Lovable</h2>
        <p className="field-hint">
          Paste this structured brief into Lovable, then record verification below to unlock the next route.
        </p>
      </div>

      <div className="field-group">
        <label className="field-label" htmlFor={`lovable-prompt-${step.number}`}>
          <span>Prompt Specification</span>
          <span className="mono" style={{ fontWeight: 400, textTransform: 'none' }}>
            {promptText.length} chars
          </span>
        </label>
        <textarea
          id={`lovable-prompt-${step.number}`}
          className="textarea textarea--mono"
          rows={11}
          value={promptText}
          onChange={(e) => setPromptText(e.target.value)}
        />
      </div>

      <div className="build-panel__actions">
        <button type="button" className="btn btn-ink" onClick={handleCopy}>
          {copied ? <Check size={15} /> : <Copy size={15} />}
          <span>{copied ? 'Copied Prompt' : 'Copy'}</span>
        </button>

        <a
          href="https://lovable.dev"
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-primary"
        >
          <span>Build in Lovable</span>
          <ExternalLink size={14} aria-hidden="true" />
        </a>
      </div>

      <div className="build-panel__divider" />

      <div className="build-panel__section">
        <span className="panel__label">Step Verification</span>
        <div className="build-panel__status-row">
          <button
            type="button"
            className={`btn ${artifact?.status === 'worked' ? 'btn-success' : ''}`}
            onClick={() => {
              setShowErrorForm(false);
              onMarkWorked();
            }}
          >
            <Check size={14} aria-hidden="true" />
            <span>It Worked</span>
          </button>

          <button
            type="button"
            className={`btn btn-danger-outline ${artifact?.status === 'error' ? 'is-active' : ''}`}
            onClick={() => {
              setShowErrorForm(true);
              if (artifact?.status !== 'error') {
                onMarkError(errorNote || 'Build issue reported. Resolve before advancing.');
              }
            }}
          >
            <AlertTriangle size={14} aria-hidden="true" />
            <span>Error</span>
          </button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleScreenshotChange}
          hidden
          aria-label="Upload screenshot artifact"
        />
        <button
          type="button"
          className="btn"
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
        >
          <ImagePlus size={15} aria-hidden="true" />
          <span>{isUploading ? 'Saving Screenshot...' : 'Add Screenshot'}</span>
        </button>

        {showErrorForm && (
          <div className="build-panel__note-box">
            <label className="field-label" htmlFor={`error-note-${step.number}`}>
              Error Note (blocks Next)
            </label>
            <textarea
              id={`error-note-${step.number}`}
              className="textarea"
              rows={3}
              style={{ minHeight: '72px', backgroundColor: '#ffffff' }}
              placeholder="Describe what broke in Lovable before re-running..."
              value={errorNote}
              onChange={(e) => setErrorNote(e.target.value)}
            />
            <button type="button" className="btn btn-sm btn-danger-outline" onClick={handleSaveError}>
              Update Error Log
            </button>
          </div>
        )}
      </div>

      <div className="build-panel__divider" />

      <div className="build-panel__section">
        <span className="panel__label">Storage Contract</span>
        <div className="field-hint">
          Artifact persisted in <code className="key-chip">{step.artifactKey}</code>
        </div>
        <div className="field-hint">
          Current state:{' '}
          <strong style={{ color: 'var(--color-text)' }}>
            {!artifact
              ? 'Missing artifact (Next locked)'
              : artifact.status === 'error'
                ? 'Error logged (Next locked)'
                : `Verified · ${artifact.type}`}
          </strong>
        </div>
      </div>
    </aside>
  );
}
