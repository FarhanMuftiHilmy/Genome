import type { ActivityFormInput, CharacterFormInput } from '../types';

// Exact constraints synchronized with firebase-blueprint.json and firestore.rules
export const ID_PATTERN = /^[a-zA-Z0-9_-]+$/;
export const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export const SCHEMA_LIMITS = {
  id: { min: 1, max: 128 },
  userName: { min: 1, max: 120 },
  userEmail: { min: 3, max: 254 },
  characterName: { min: 1, max: 80 },
  characterDescription: { min: 0, max: 400 },
  activityTitle: { min: 1, max: 140 },
  activityDescription: { min: 0, max: 2000 },
} as const;

export interface ValidationErrors<T extends string> {
  [key: string]: string | undefined;
}

export function sanitizeString(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength);
}

export function validateCharacterInput(input: CharacterFormInput): {
  valid: boolean;
  errors: ValidationErrors<'name' | 'description'>;
  sanitized: CharacterFormInput;
} {
  const name = input.name.trim();
  const description = input.description.trim();
  const errors: ValidationErrors<'name' | 'description'> = {};

  if (name.length < SCHEMA_LIMITS.characterName.min) {
    errors.name = 'Character name is required.';
  } else if (name.length > SCHEMA_LIMITS.characterName.max) {
    errors.name = `Character name must be ${SCHEMA_LIMITS.characterName.max} characters or fewer.`;
  }

  if (description.length > SCHEMA_LIMITS.characterDescription.max) {
    errors.description = `Description must be ${SCHEMA_LIMITS.characterDescription.max} characters or fewer.`;
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    sanitized: {
      name: name.slice(0, SCHEMA_LIMITS.characterName.max),
      description: description.slice(0, SCHEMA_LIMITS.characterDescription.max),
    },
  };
}

export function validateActivityInput(input: ActivityFormInput): {
  valid: boolean;
  errors: ValidationErrors<'character_id' | 'title' | 'description' | 'activity_date'>;
  sanitized: ActivityFormInput;
} {
  const characterId = input.character_id.trim();
  const title = input.title.trim();
  const description = input.description.trim();
  const errors: ValidationErrors<'character_id' | 'title' | 'description' | 'activity_date'> = {};

  if (!characterId || !ID_PATTERN.test(characterId) || characterId.length > SCHEMA_LIMITS.id.max) {
    errors.character_id = 'Please select a character.';
  }

  if (title.length < SCHEMA_LIMITS.activityTitle.min) {
    errors.title = 'Activity title is required.';
  } else if (title.length > SCHEMA_LIMITS.activityTitle.max) {
    errors.title = `Activity title must be ${SCHEMA_LIMITS.activityTitle.max} characters or fewer.`;
  }

  if (description.length > SCHEMA_LIMITS.activityDescription.max) {
    errors.description = `Notes must be ${SCHEMA_LIMITS.activityDescription.max} characters or fewer.`;
  }

  if (!(input.activity_date instanceof Date) || Number.isNaN(input.activity_date.getTime())) {
    errors.activity_date = 'Please provide a valid date and time.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    sanitized: {
      character_id: characterId,
      title: title.slice(0, SCHEMA_LIMITS.activityTitle.max),
      description: description.slice(0, SCHEMA_LIMITS.activityDescription.max),
      activity_date: input.activity_date,
    },
  };
}

export function isValidEntityId(id: string): boolean {
  return (
    typeof id === 'string' &&
    id.length >= SCHEMA_LIMITS.id.min &&
    id.length <= SCHEMA_LIMITS.id.max &&
    ID_PATTERN.test(id)
  );
}
