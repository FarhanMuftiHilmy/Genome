import { useEffect, useState, type FormEvent } from 'react';
import type { Character, CharacterFormInput } from '../types';
import { SCHEMA_LIMITS, validateCharacterInput } from '../lib/validation';
import { parseFriendlyErrorMessage } from '../lib/firebase';
import { Modal } from './Modal';

interface CharacterModalProps {
  open: boolean;
  onClose: () => void;
  character?: Character | null;
  onSubmit: (input: CharacterFormInput) => Promise<void>;
}

export function CharacterModal({
  open,
  onClose,
  character = null,
  onSubmit,
}: CharacterModalProps) {
  const isEditing = Boolean(character);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{ name?: string; description?: string }>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setName(character?.name ?? '');
      setDescription(character?.description ?? '');
      setFieldErrors({});
      setSubmitError(null);
      setSaving(false);
    }
  }, [open, character]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitError(null);

    const validation = validateCharacterInput({ name, description });
    if (!validation.valid) {
      setFieldErrors(validation.errors);
      return;
    }

    setFieldErrors({});
    setSaving(true);
    try {
      await onSubmit(validation.sanitized);
      onClose();
    } catch (error) {
      setSubmitError(parseFriendlyErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? 'Edit character' : 'Create character'}
      description={
        isEditing
          ? 'Update this character name or description. Existing activities stay linked.'
          : 'Define one dimension of your real life to keep its actions in an independent timeline.'
      }
    >
      <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-5">
        <div>
          <div className="flex items-baseline justify-between gap-2 mb-1.5">
            <label htmlFor="character-name" className="text-sm font-medium text-[#141918]">
              Name <span className="text-[#B42318]" aria-hidden="true">*</span>
            </label>
            <span className="text-xs font-mono tabular-nums text-[#66706E]">
              {name.length}/{SCHEMA_LIMITS.characterName.max}
            </span>
          </div>
          <input
            id="character-name"
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (fieldErrors.name) setFieldErrors((prev) => ({ ...prev, name: undefined }));
            }}
            maxLength={SCHEMA_LIMITS.characterName.max}
            placeholder="e.g. Engineer, Athlete, Entrepreneur"
            autoFocus
            className="w-full px-3.5 py-2.5 text-sm text-[#141918] bg-white border border-[#E2E6E4] rounded-md placeholder:text-[#66706E]/70 focus:border-[#0F5C5C] focus:ring-2 focus:ring-[#0F5C5C]/15 focus:outline-none transition-colors"
            aria-invalid={Boolean(fieldErrors.name)}
            aria-describedby={fieldErrors.name ? 'character-name-error' : undefined}
          />
          {fieldErrors.name && (
            <p id="character-name-error" className="mt-1.5 text-xs text-[#B42318]">
              {fieldErrors.name}
            </p>
          )}
        </div>

        <div>
          <div className="flex items-baseline justify-between gap-2 mb-1.5">
            <label htmlFor="character-description" className="text-sm font-medium text-[#141918]">
              Description <span className="text-xs font-normal text-[#66706E]">(optional)</span>
            </label>
            <span className="text-xs font-mono tabular-nums text-[#66706E]">
              {description.length}/{SCHEMA_LIMITS.characterDescription.max}
            </span>
          </div>
          <textarea
            id="character-description"
            rows={3}
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              if (fieldErrors.description) {
                setFieldErrors((prev) => ({ ...prev, description: undefined }));
              }
            }}
            maxLength={SCHEMA_LIMITS.characterDescription.max}
            placeholder="What belongs in this character's record?"
            className="w-full px-3.5 py-2.5 text-sm text-[#141918] bg-white border border-[#E2E6E4] rounded-md placeholder:text-[#66706E]/70 focus:border-[#0F5C5C] focus:ring-2 focus:ring-[#0F5C5C]/15 focus:outline-none transition-colors resize-y"
            aria-invalid={Boolean(fieldErrors.description)}
            aria-describedby={fieldErrors.description ? 'character-description-error' : undefined}
          />
          {fieldErrors.description && (
            <p id="character-description-error" className="mt-1.5 text-xs text-[#B42318]">
              {fieldErrors.description}
            </p>
          )}
        </div>

        {submitError && (
          <div
            className="px-3.5 py-2.5 text-sm text-[#B42318] bg-[#FEF3F2] border border-[#FECDCA] rounded-md"
            role="alert"
          >
            {submitError}
          </div>
        )}

        <div className="pt-2 flex items-center justify-end gap-3 border-t border-[#E2E6E4]">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="px-4 py-2 text-sm font-medium text-[#4B5452] bg-white border border-[#E2E6E4] rounded-md hover:bg-[#F7F8F7] hover:text-[#141918] transition-colors disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 text-sm font-medium text-white bg-[#0F5C5C] rounded-md hover:bg-[#0B4747] transition-colors disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {saving ? 'Saving...' : isEditing ? 'Save changes' : 'Create character'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
