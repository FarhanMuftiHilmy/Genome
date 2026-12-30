import { useEffect, useState, type FormEvent } from 'react';
import type { Activity, ActivityFormInput, Character } from '../types';
import { SCHEMA_LIMITS, validateActivityInput } from '../lib/validation';
import { fromDateTimeLocalValue, toDateTimeLocalValue } from '../lib/date';
import { parseFriendlyErrorMessage } from '../lib/firebase';
import { Modal } from './Modal';

interface ActivityModalProps {
  open: boolean;
  onClose: () => void;
  characters: Character[];
  activity?: Activity | null;
  defaultCharacterId?: string;
  onSubmit: (input: ActivityFormInput) => Promise<void>;
  onRequestCreateCharacter?: () => void;
}

export function ActivityModal({
  open,
  onClose,
  characters,
  activity = null,
  defaultCharacterId = '',
  onSubmit,
  onRequestCreateCharacter,
}: ActivityModalProps) {
  const isEditing = Boolean(activity);
  const [characterId, setCharacterId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dateTimeValue, setDateTimeValue] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{
    character_id?: string;
    title?: string;
    description?: string;
    activity_date?: string;
  }>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;

    if (activity) {
      setCharacterId(activity.character_id);
      setTitle(activity.title);
      setDescription(activity.description);
      setDateTimeValue(toDateTimeLocalValue(activity.activity_date));
    } else {
      const initialCharId =
        defaultCharacterId && characters.some((c) => c.id === defaultCharacterId)
          ? defaultCharacterId
          : characters[0]?.id ?? '';
      setCharacterId(initialCharId);
      setTitle('');
      setDescription('');
      setDateTimeValue(toDateTimeLocalValue(new Date()));
    }
    setFieldErrors({});
    setSubmitError(null);
    setSaving(false);
  }, [open, activity, defaultCharacterId, characters]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitError(null);

    const parsedDate = fromDateTimeLocalValue(dateTimeValue);
    const validation = validateActivityInput({
      character_id: characterId,
      title,
      description,
      activity_date: parsedDate,
    });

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
      title={isEditing ? 'Edit activity' : 'Log activity'}
      description={
        isEditing
          ? 'Update the details or date for this recorded action.'
          : 'Record what you did under the character it belongs to.'
      }
    >
      {characters.length === 0 ? (
        <div className="py-4 text-center">
          <p className="text-sm text-[#4B5452] leading-relaxed">
            Every activity belongs to a character. Create your first character before logging an action.
          </p>
          <div className="mt-5 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-[#4B5452] bg-white border border-[#E2E6E4] rounded-md hover:bg-[#F7F8F7] transition-colors cursor-pointer"
            >
              Cancel
            </button>
            {onRequestCreateCharacter && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onRequestCreateCharacter();
                }}
                className="px-4 py-2 text-sm font-medium text-white bg-[#0F5C5C] rounded-md hover:bg-[#0B4747] transition-colors cursor-pointer"
              >
                Create character
              </button>
            )}
          </div>
        </div>
      ) : (
        <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="activity-character"
                className="block text-sm font-medium text-[#141918] mb-1.5"
              >
                Character <span className="text-[#B42318]" aria-hidden="true">*</span>
              </label>
              <select
                id="activity-character"
                value={characterId}
                onChange={(e) => {
                  setCharacterId(e.target.value);
                  if (fieldErrors.character_id) {
                    setFieldErrors((prev) => ({ ...prev, character_id: undefined }));
                  }
                }}
                className="w-full px-3.5 py-2.5 text-sm text-[#141918] bg-white border border-[#E2E6E4] rounded-md focus:border-[#0F5C5C] focus:ring-2 focus:ring-[#0F5C5C]/15 focus:outline-none transition-colors"
                aria-invalid={Boolean(fieldErrors.character_id)}
              >
                {characters.map((char) => (
                  <option key={char.id} value={char.id}>
                    {char.name}
                  </option>
                ))}
              </select>
              {fieldErrors.character_id && (
                <p className="mt-1.5 text-xs text-[#B42318]">{fieldErrors.character_id}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="activity-date"
                className="block text-sm font-medium text-[#141918] mb-1.5"
              >
                Date and time <span className="text-[#B42318]" aria-hidden="true">*</span>
              </label>
              <input
                id="activity-date"
                type="datetime-local"
                value={dateTimeValue}
                onChange={(e) => {
                  setDateTimeValue(e.target.value);
                  if (fieldErrors.activity_date) {
                    setFieldErrors((prev) => ({ ...prev, activity_date: undefined }));
                  }
                }}
                className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums text-[#141918] bg-white border border-[#E2E6E4] rounded-md focus:border-[#0F5C5C] focus:ring-2 focus:ring-[#0F5C5C]/15 focus:outline-none transition-colors"
                aria-invalid={Boolean(fieldErrors.activity_date)}
              />
              {fieldErrors.activity_date && (
                <p className="mt-1.5 text-xs text-[#B42318]">{fieldErrors.activity_date}</p>
              )}
            </div>
          </div>

          <div>
            <div className="flex items-baseline justify-between gap-2 mb-1.5">
              <label htmlFor="activity-title" className="text-sm font-medium text-[#141918]">
                Title <span className="text-[#B42318]" aria-hidden="true">*</span>
              </label>
              <span className="text-xs font-mono tabular-nums text-[#66706E]">
                {title.length}/{SCHEMA_LIMITS.activityTitle.max}
              </span>
            </div>
            <input
              id="activity-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (fieldErrors.title) setFieldErrors((prev) => ({ ...prev, title: undefined }));
              }}
              maxLength={SCHEMA_LIMITS.activityTitle.max}
              placeholder="What action did you take?"
              autoFocus
              className="w-full px-3.5 py-2.5 text-sm text-[#141918] bg-white border border-[#E2E6E4] rounded-md placeholder:text-[#66706E]/70 focus:border-[#0F5C5C] focus:ring-2 focus:ring-[#0F5C5C]/15 focus:outline-none transition-colors"
              aria-invalid={Boolean(fieldErrors.title)}
              aria-describedby={fieldErrors.title ? 'activity-title-error' : undefined}
            />
            {fieldErrors.title && (
              <p id="activity-title-error" className="mt-1.5 text-xs text-[#B42318]">
                {fieldErrors.title}
              </p>
            )}
          </div>

          <div>
            <div className="flex items-baseline justify-between gap-2 mb-1.5">
              <label htmlFor="activity-description" className="text-sm font-medium text-[#141918]">
                Notes <span className="text-xs font-normal text-[#66706E]">(optional)</span>
              </label>
              <span className="text-xs font-mono tabular-nums text-[#66706E]">
                {description.length}/{SCHEMA_LIMITS.activityDescription.max}
              </span>
            </div>
            <textarea
              id="activity-description"
              rows={4}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                if (fieldErrors.description) {
                  setFieldErrors((prev) => ({ ...prev, description: undefined }));
                }
              }}
              maxLength={SCHEMA_LIMITS.activityDescription.max}
              placeholder="Add context, observations, or details worth remembering."
              className="w-full px-3.5 py-2.5 text-sm text-[#141918] bg-white border border-[#E2E6E4] rounded-md placeholder:text-[#66706E]/70 focus:border-[#0F5C5C] focus:ring-2 focus:ring-[#0F5C5C]/15 focus:outline-none transition-colors resize-y"
              aria-invalid={Boolean(fieldErrors.description)}
              aria-describedby={fieldErrors.description ? 'activity-description-error' : undefined}
            />
            {fieldErrors.description && (
              <p id="activity-description-error" className="mt-1.5 text-xs text-[#B42318]">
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
              {saving ? 'Saving...' : isEditing ? 'Save changes' : 'Save activity'}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}
