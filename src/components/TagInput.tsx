import { useState, type KeyboardEvent } from 'react';
import { X } from 'lucide-react';

interface TagInputProps {
  id: string;
  label: string;
  tags: string[];
  placeholder: string;
  onAdd: (tag: string) => void;
  onRemove: (tag: string) => void;
}

export function TagInput({
  id,
  label,
  tags,
  placeholder,
  onAdd,
  onRemove,
}: TagInputProps) {
  const [draft, setDraft] = useState('');

  const commitDraft = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    onAdd(trimmed);
    setDraft('');
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      commitDraft();
    }
  };

  return (
    <div className="field-group">
      <label className="field-label" htmlFor={id}>
        <span>{label}</span>
      </label>

      <div className="tag-input">
        {tags.length > 0 && (
          <div className="tag-list">
            {tags.map((tag) => (
              <span key={tag} className="tag-chip">
                <span>{tag}</span>
                <button
                  type="button"
                  className="tag-chip__remove"
                  onClick={() => onRemove(tag)}
                  aria-label={`Remove ${tag}`}
                >
                  <X size={11} aria-hidden="true" />
                </button>
              </span>
            ))}
          </div>
        )}

        <input
          id={id}
          type="text"
          className="tag-input__field"
          placeholder={placeholder}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
        />
      </div>
    </div>
  );
}
