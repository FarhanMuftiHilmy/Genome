import type { User as FirebaseAuthUser } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  startAfter,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
  type DocumentData,
  type Query,
  type QueryDocumentSnapshot,
  type QuerySnapshot,
} from 'firebase/firestore';
import type { Activity, ActivityFormInput, Character, CharacterFormInput, GenomeUser } from '../types';
import { db, generateEntityId, handleFirestoreError, OperationType } from './firebase';
import {
  EMAIL_PATTERN,
  sanitizeString,
  SCHEMA_LIMITS,
  validateActivityInput,
  validateCharacterInput,
} from './validation';

function toDateValue(value: unknown): Date {
  if (value instanceof Timestamp) {
    return value.toDate();
  }
  if (value instanceof Date) {
    return value;
  }
  return new Date();
}

function mapCharacterDoc(snapshot: QueryDocumentSnapshot): Character {
  const data = snapshot.data();
  return {
    id: typeof data.id === 'string' ? data.id : snapshot.id,
    owner_id: String(data.owner_id ?? ''),
    name: String(data.name ?? ''),
    description: String(data.description ?? ''),
    created_at: toDateValue(data.created_at),
    updated_at: toDateValue(data.updated_at),
  };
}

function mapActivityDoc(snapshot: QueryDocumentSnapshot): Activity {
  const data = snapshot.data();
  return {
    id: typeof data.id === 'string' ? data.id : snapshot.id,
    owner_id: String(data.owner_id ?? ''),
    character_id: String(data.character_id ?? ''),
    title: String(data.title ?? ''),
    description: String(data.description ?? ''),
    activity_date: toDateValue(data.activity_date),
    created_at: toDateValue(data.created_at),
    updated_at: toDateValue(data.updated_at),
  };
}

export async function ensureUserProfile(firebaseUser: FirebaseAuthUser): Promise<GenomeUser> {
  const uid = firebaseUser.uid;
  const userPath = `users/${uid}`;
  const userRef = doc(db, 'users', uid);

  const rawEmail = firebaseUser.email ?? '';
  if (!EMAIL_PATTERN.test(rawEmail)) {
    throw new Error('A verified email address is required to use GENOME.');
  }

  const displayName = sanitizeString(
    firebaseUser.displayName || rawEmail.split('@')[0] || 'Journal Owner',
    SCHEMA_LIMITS.userName.max,
  );
  const safeEmail = sanitizeString(rawEmail, SCHEMA_LIMITS.userEmail.max);

  try {
    const existingSnap = await getDoc(userRef);
    if (!existingSnap.exists()) {
      await setDoc(userRef, {
        id: uid,
        name: displayName,
        email: safeEmail,
        created_at: serverTimestamp(),
      });
      return {
        id: uid,
        name: displayName,
        email: safeEmail,
        created_at: new Date(),
      };
    }

    const data = existingSnap.data();
    const currentName = String(data.name ?? displayName);
    return {
      id: uid,
      name: currentName,
      email: String(data.email ?? safeEmail),
      created_at: toDateValue(data.created_at),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
}

export function subscribeCharacters(
  uid: string,
  onData: (characters: Character[]) => void,
  onError: (error: Error) => void,
): () => void {
  const path = `users/${uid}/characters`;
  const charactersQuery = query(
    collection(db, 'users', uid, 'characters'),
    where('owner_id', '==', uid),
    limit(100),
  );

  return onSnapshot(
    charactersQuery,
    (snapshot) => {
      const items = snapshot.docs.map(mapCharacterDoc);
      items.sort((a, b) => a.created_at.getTime() - b.created_at.getTime());
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    },
  );
}

export function subscribeActivities(
  uid: string,
  onData: (activities: Activity[]) => void,
  onError: (error: Error) => void,
): () => void {
  const path = `users/${uid}/activities`;
  const activitiesQuery = query(
    collection(db, 'users', uid, 'activities'),
    where('owner_id', '==', uid),
    limit(500),
  );

  return onSnapshot(
    activitiesQuery,
    (snapshot) => {
      const items = snapshot.docs.map(mapActivityDoc);
      items.sort((a, b) => {
        const diff = b.activity_date.getTime() - a.activity_date.getTime();
        if (diff !== 0) return diff;
        return b.created_at.getTime() - a.created_at.getTime();
      });
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    },
  );
}

export async function createCharacter(uid: string, input: CharacterFormInput): Promise<string> {
  const validation = validateCharacterInput(input);
  if (!validation.valid) {
    const firstError = Object.values(validation.errors).find(Boolean);
    throw new Error(firstError || 'Invalid character details.');
  }

  const characterId = generateEntityId();
  const path = `users/${uid}/characters/${characterId}`;
  const characterRef = doc(db, 'users', uid, 'characters', characterId);

  try {
    await setDoc(characterRef, {
      id: characterId,
      owner_id: uid,
      name: validation.sanitized.name,
      description: validation.sanitized.description,
      created_at: serverTimestamp(),
      updated_at: serverTimestamp(),
    });
    return characterId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateCharacter(
  uid: string,
  characterId: string,
  input: CharacterFormInput,
  existingCharacter: Character,
): Promise<void> {
  const validation = validateCharacterInput(input);
  if (!validation.valid) {
    const firstError = Object.values(validation.errors).find(Boolean);
    throw new Error(firstError || 'Invalid character details.');
  }

  // Skip no-op writes
  if (
    validation.sanitized.name === existingCharacter.name &&
    validation.sanitized.description === existingCharacter.description
  ) {
    return;
  }

  const path = `users/${uid}/characters/${characterId}`;
  const characterRef = doc(db, 'users', uid, 'characters', characterId);

  try {
    await updateDoc(characterRef, {
      name: validation.sanitized.name,
      description: validation.sanitized.description,
      updated_at: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCharacterAndActivities(uid: string, characterId: string): Promise<number> {
  const charPath = `users/${uid}/characters/${characterId}`;
  const activitiesRef = collection(db, 'users', uid, 'activities');
  const toDeleteIds: string[] = [];

  try {
    let lastDoc: QueryDocumentSnapshot<DocumentData> | null = null;
    while (true) {
      const pageQuery: Query<DocumentData> = lastDoc
        ? query(
            activitiesRef,
            where('owner_id', '==', uid),
            startAfter(lastDoc),
            limit(250),
          )
        : query(
            activitiesRef,
            where('owner_id', '==', uid),
            limit(250),
          );

      const snapshot: QuerySnapshot<DocumentData> = await getDocs(pageQuery);
      for (const activitySnap of snapshot.docs) {
        if (activitySnap.data().character_id === characterId) {
          toDeleteIds.push(activitySnap.id);
        }
      }
      if (snapshot.docs.length < 250) {
        break;
      }
      lastDoc = snapshot.docs[snapshot.docs.length - 1];
    }

    // Delete associated activities in batches of 400 (Firestore max is 500)
    const BATCH_LIMIT = 400;
    for (let i = 0; i < toDeleteIds.length; i += BATCH_LIMIT) {
      const batch = writeBatch(db);
      const chunk = toDeleteIds.slice(i, i + BATCH_LIMIT);
      for (const actId of chunk) {
        batch.delete(doc(db, 'users', uid, 'activities', actId));
      }
      // Include the character delete in the final batch for atomicity
      if (i + BATCH_LIMIT >= toDeleteIds.length) {
        batch.delete(doc(db, 'users', uid, 'characters', characterId));
      }
      await batch.commit();
    }

    if (toDeleteIds.length === 0) {
      await deleteDoc(doc(db, 'users', uid, 'characters', characterId));
    }

    return toDeleteIds.length;
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, charPath);
  }
}

export async function createActivity(uid: string, input: ActivityFormInput): Promise<string> {
  const validation = validateActivityInput(input);
  if (!validation.valid) {
    const firstError = Object.values(validation.errors).find(Boolean);
    throw new Error(firstError || 'Invalid activity details.');
  }

  const activityId = generateEntityId();
  const path = `users/${uid}/activities/${activityId}`;
  const activityRef = doc(db, 'users', uid, 'activities', activityId);

  try {
    await setDoc(activityRef, {
      id: activityId,
      owner_id: uid,
      character_id: validation.sanitized.character_id,
      title: validation.sanitized.title,
      description: validation.sanitized.description,
      activity_date: Timestamp.fromDate(validation.sanitized.activity_date),
      created_at: serverTimestamp(),
      updated_at: serverTimestamp(),
    });
    return activityId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateActivity(
  uid: string,
  activityId: string,
  input: ActivityFormInput,
  existingActivity: Activity,
): Promise<void> {
  const validation = validateActivityInput(input);
  if (!validation.valid) {
    const firstError = Object.values(validation.errors).find(Boolean);
    throw new Error(firstError || 'Invalid activity details.');
  }

  // Skip no-op writes
  if (
    validation.sanitized.character_id === existingActivity.character_id &&
    validation.sanitized.title === existingActivity.title &&
    validation.sanitized.description === existingActivity.description &&
    validation.sanitized.activity_date.getTime() === existingActivity.activity_date.getTime()
  ) {
    return;
  }

  const path = `users/${uid}/activities/${activityId}`;
  const activityRef = doc(db, 'users', uid, 'activities', activityId);

  try {
    await updateDoc(activityRef, {
      character_id: validation.sanitized.character_id,
      title: validation.sanitized.title,
      description: validation.sanitized.description,
      activity_date: Timestamp.fromDate(validation.sanitized.activity_date),
      updated_at: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteActivity(uid: string, activityId: string): Promise<void> {
  const path = `users/${uid}/activities/${activityId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'activities', activityId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
