import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User as FirebaseAuthUser,
} from 'firebase/auth';
import {
  Clock,
  LayoutDashboard,
  LogOut,
  Plus,
  Users,
} from 'lucide-react';
import type {
  ActiveView,
  Activity,
  ActivityFormInput,
  Character,
  CharacterFormInput,
  GenomeUser,
} from './types';
import { auth, googleProvider, parseFriendlyErrorMessage } from './lib/firebase';
import {
  createActivity,
  createCharacter,
  deleteActivity,
  deleteCharacterAndActivities,
  ensureUserProfile,
  subscribeActivities,
  subscribeCharacters,
  updateActivity,
  updateCharacter,
} from './lib/firestore';
import { ErrorBoundary } from './components/ErrorBoundary';
import { GenomeMark } from './components/GenomeMark';
import { SignInView } from './components/SignInView';
import { DashboardView } from './components/DashboardView';
import { CharactersView } from './components/CharactersView';
import { ActivityLogView } from './components/ActivityLogView';
import { CharacterModal } from './components/CharacterModal';
import { ActivityModal } from './components/ActivityModal';
import { ConfirmDialog } from './components/ConfirmDialog';

interface ToastState {
  message: string;
  id: number;
}

const NAV_ITEMS: { id: ActiveView; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'characters', label: 'Characters', icon: Users },
  { id: 'activity-log', label: 'Activity Log', icon: Clock },
];

function GenomeApp() {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseAuthUser | null>(null);
  const [profile, setProfile] = useState<GenomeUser | null>(null);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [characters, setCharacters] = useState<Character[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [dataError, setDataError] = useState<string | null>(null);

  const [activeView, setActiveView] = useState<ActiveView>('dashboard');
  const [selectedCharacterId, setSelectedCharacterId] = useState<string | null>(null);

  // Character modals
  const [characterModalOpen, setCharacterModalOpen] = useState(false);
  const [editingCharacter, setEditingCharacter] = useState<Character | null>(null);
  const [deletingCharacter, setDeletingCharacter] = useState<Character | null>(null);
  const [deletingCharacterLoading, setDeletingCharacterLoading] = useState(false);
  const [deletingCharacterError, setDeletingCharacterError] = useState<string | null>(null);

  // Activity modals
  const [activityModalOpen, setActivityModalOpen] = useState(false);
  const [editingActivity, setEditingActivity] = useState<Activity | null>(null);
  const [defaultActivityCharacterId, setDefaultActivityCharacterId] = useState<string>('');
  const [deletingActivity, setDeletingActivity] = useState<Activity | null>(null);
  const [deletingActivityLoading, setDeletingActivityLoading] = useState(false);
  const [deletingActivityError, setDeletingActivityError] = useState<string | null>(null);

  const [toast, setToast] = useState<ToastState | null>(null);

  const showToast = useCallback((message: string) => {
    setToast({ message, id: Date.now() });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Auth Readiness Gate
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
      if (!user) {
        setProfile(null);
        setCharacters([]);
        setActivities([]);
        setDataLoading(false);
        setDataError(null);
        setSelectedCharacterId(null);
        setActiveView('dashboard');
      }
    });
    return unsubscribe;
  }, []);

  const uid = firebaseUser?.uid ?? null;

  // Ensure user profile record exists in Firestore
  useEffect(() => {
    if (!authReady || !firebaseUser) return;
    let active = true;
    ensureUserProfile(firebaseUser)
      .then((userProfile) => {
        if (active) setProfile(userProfile);
      })
      .catch((error) => {
        if (active) setDataError(parseFriendlyErrorMessage(error));
      });
    return () => {
      active = false;
    };
  }, [authReady, firebaseUser]);

  // Subscribe to Characters and Activities once authenticated
  useEffect(() => {
    if (!authReady || !uid) return;

    setDataLoading(true);
    setDataError(null);
    let charactersLoaded = false;
    let activitiesLoaded = false;

    const finishIfReady = () => {
      if (charactersLoaded && activitiesLoaded) {
        setDataLoading(false);
      }
    };

    const unsubCharacters = subscribeCharacters(
      uid,
      (items) => {
        setCharacters(items);
        charactersLoaded = true;
        finishIfReady();
      },
      (error) => {
        setDataError(parseFriendlyErrorMessage(error));
        charactersLoaded = true;
        finishIfReady();
      },
    );

    const unsubActivities = subscribeActivities(
      uid,
      (items) => {
        setActivities(items);
        activitiesLoaded = true;
        finishIfReady();
      },
      (error) => {
        setDataError(parseFriendlyErrorMessage(error));
        activitiesLoaded = true;
        finishIfReady();
      },
    );

    return () => {
      unsubCharacters();
      unsubActivities();
    };
  }, [authReady, uid]);

  const charactersById = useMemo(() => {
    const map = new Map<string, Character>();
    for (const character of characters) {
      map.set(character.id, character);
    }
    return map;
  }, [characters]);

  const activityCountsByCharacter = useMemo(() => {
    const map = new Map<string, number>();
    for (const activity of activities) {
      map.set(activity.character_id, (map.get(activity.character_id) ?? 0) + 1);
    }
    return map;
  }, [activities]);

  // Clear selected character if deleted elsewhere
  useEffect(() => {
    if (selectedCharacterId && !charactersById.has(selectedCharacterId)) {
      setSelectedCharacterId(null);
    }
  }, [selectedCharacterId, charactersById]);

  const handleSignIn = async () => {
    setAuthError(null);
    setSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      setAuthError(parseFriendlyErrorMessage(error));
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      setDataError(parseFriendlyErrorMessage(error));
    }
  };

  const handleNavigate = (view: ActiveView) => {
    setActiveView(view);
    if (view !== 'characters') {
      setSelectedCharacterId(null);
    }
  };

  const handleOpenCharacter = (characterId: string) => {
    setSelectedCharacterId(characterId);
    setActiveView('characters');
  };

  // Character CRUD handlers
  const openCreateCharacter = () => {
    setEditingCharacter(null);
    setCharacterModalOpen(true);
  };

  const openEditCharacter = (character: Character) => {
    setEditingCharacter(character);
    setCharacterModalOpen(true);
  };

  const handleCharacterSubmit = async (input: CharacterFormInput) => {
    if (!uid) throw new Error('You must be signed in to save a character.');
    if (editingCharacter) {
      await updateCharacter(uid, editingCharacter.id, input, editingCharacter);
      showToast('Character updated');
    } else {
      await createCharacter(uid, input);
      showToast('Character created');
    }
  };

  const openDeleteCharacter = (character: Character) => {
    setDeletingCharacterError(null);
    setDeletingCharacter(character);
  };

  const handleConfirmDeleteCharacter = async () => {
    if (!uid || !deletingCharacter) return;
    setDeletingCharacterError(null);
    setDeletingCharacterLoading(true);
    try {
      const removedCount = await deleteCharacterAndActivities(uid, deletingCharacter.id);
      if (selectedCharacterId === deletingCharacter.id) {
        setSelectedCharacterId(null);
      }
      setDeletingCharacter(null);
      showToast(
        removedCount > 0
          ? `Deleted character and ${removedCount} linked ${removedCount === 1 ? 'activity' : 'activities'}`
          : 'Character deleted',
      );
    } catch (error) {
      setDeletingCharacterError(parseFriendlyErrorMessage(error));
    } finally {
      setDeletingCharacterLoading(false);
    }
  };

  // Activity CRUD handlers
  const openLogActivity = (characterId?: string) => {
    setEditingActivity(null);
    setDefaultActivityCharacterId(
      characterId ?? (activeView === 'characters' && selectedCharacterId ? selectedCharacterId : ''),
    );
    setActivityModalOpen(true);
  };

  const openEditActivity = (activity: Activity) => {
    setEditingActivity(activity);
    setDefaultActivityCharacterId(activity.character_id);
    setActivityModalOpen(true);
  };

  const handleActivitySubmit = async (input: ActivityFormInput) => {
    if (!uid) throw new Error('You must be signed in to save an activity.');
    if (editingActivity) {
      await updateActivity(uid, editingActivity.id, input, editingActivity);
      showToast('Activity updated');
    } else {
      await createActivity(uid, input);
      showToast('Activity recorded');
    }
  };

  const openDeleteActivity = (activity: Activity) => {
    setDeletingActivityError(null);
    setDeletingActivity(activity);
  };

  const handleConfirmDeleteActivity = async () => {
    if (!uid || !deletingActivity) return;
    setDeletingActivityError(null);
    setDeletingActivityLoading(true);
    try {
      await deleteActivity(uid, deletingActivity.id);
      setDeletingActivity(null);
      showToast('Activity deleted');
    } catch (error) {
      setDeletingActivityError(parseFriendlyErrorMessage(error));
    } finally {
      setDeletingActivityLoading(false);
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F7F8F7] flex items-center justify-center">
        <div className="flex items-center gap-2.5 text-[#141918]">
          <GenomeMark className="w-5 h-5" />
          <span className="font-display text-sm font-bold tracking-[0.14em]">GENOME</span>
        </div>
      </div>
    );
  }

  if (!firebaseUser) {
    return <SignInView onSignIn={handleSignIn} signingIn={signingIn} error={authError} />;
  }

  const activeCharacterName =
    activeView === 'characters' && selectedCharacterId
      ? charactersById.get(selectedCharacterId)?.name ?? null
      : null;

  const pageTitle =
    activeView === 'dashboard'
      ? 'Dashboard'
      : activeView === 'activity-log'
        ? 'Activity Log'
        : activeCharacterName ?? 'Characters';

  const deletingCharacterActivityCount = deletingCharacter
    ? activityCountsByCharacter.get(deletingCharacter.id) ?? 0
    : 0;

  return (
    <div className="min-h-screen bg-[#F7F8F7] text-[#141918] flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-60 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen bg-white border-r border-[#E2E6E4]">
        <div className="h-16 px-6 flex items-center gap-2.5 border-b border-[#E2E6E4] shrink-0">
          <GenomeMark className="w-5 h-5" />
          <button
            type="button"
            onClick={() => handleNavigate('dashboard')}
            className="font-display text-base font-bold tracking-[0.14em] text-[#141918] whitespace-nowrap shrink-0 cursor-pointer"
          >
            GENOME
          </button>
        </div>

        <nav className="flex-1 px-3 py-5 overflow-y-auto" aria-label="Main navigation">
          <ul className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleNavigate(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      isActive
                        ? 'bg-[#EBF3F2] text-[#0F5C5C]'
                        : 'text-[#4B5452] hover:bg-[#F7F8F7] hover:text-[#141918]'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>

          {characters.length > 0 && (
            <div className="mt-8 pt-6 border-t border-[#E2E6E4]">
              <p className="px-3 text-xs font-medium text-[#66706E] mb-2">Your characters</p>
              <ul className="space-y-0.5">
                {characters.map((character) => {
                  const isSelected =
                    activeView === 'characters' && selectedCharacterId === character.id;
                  const count = activityCountsByCharacter.get(character.id) ?? 0;

                  return (
                    <li key={character.id}>
                      <button
                        type="button"
                        onClick={() => handleOpenCharacter(character.id)}
                        className={`w-full flex items-center justify-between gap-2 px-3 py-1.5 text-sm rounded-md transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[#F0F2F1] text-[#141918] font-medium'
                            : 'text-[#4B5452] hover:bg-[#F7F8F7] hover:text-[#141918]'
                        }`}
                      >
                        <span className="truncate">{character.name}</span>
                        <span className="text-xs font-mono tabular-nums text-[#66706E] shrink-0">
                          {count}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </nav>

        <div className="p-4 border-t border-[#E2E6E4] shrink-0">
          <div className="min-w-0 mb-2.5">
            <p className="text-sm font-medium text-[#141918] truncate">
              {profile?.name || firebaseUser.displayName || 'Journal Owner'}
            </p>
            <p className="text-xs text-[#66706E] truncate">
              {profile?.email || firebaseUser.email}
            </p>
          </div>
          <button
            type="button"
            onClick={() => void handleSignOut()}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-1.5 text-xs font-medium text-[#4B5452] bg-white border border-[#E2E6E4] rounded-md hover:bg-[#F7F8F7] hover:text-[#141918] transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col pb-16 lg:pb-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-13 lg:h-16 bg-white/95 backdrop-blur-sm border-b border-[#E2E6E4] px-4 sm:px-8 lg:px-10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex items-center gap-2 lg:hidden shrink-0">
              <GenomeMark className="w-4 h-4" />
            </div>
            <div className="flex items-center gap-2 min-w-0">
              {activeCharacterName ? (
                <h1 className="text-base sm:text-lg font-semibold tracking-tight text-[#141918] flex items-center gap-2 truncate">
                  <button
                    type="button"
                    onClick={() => setSelectedCharacterId(null)}
                    className="hidden sm:inline text-[#66706E] font-medium hover:text-[#141918] transition-colors cursor-pointer"
                  >
                    Characters
                  </button>
                  <span className="hidden sm:inline text-[#C9D0CE]" aria-hidden="true">
                    /
                  </span>
                  <span className="truncate">{activeCharacterName}</span>
                </h1>
              ) : (
                <h1 className="text-base sm:text-lg font-semibold tracking-tight text-[#141918] truncate">
                  {pageTitle}
                </h1>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => openLogActivity()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-white bg-[#0F5C5C] rounded-md hover:bg-[#0B4747] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Log activity</span>
            </button>
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="lg:hidden p-2 text-[#66706E] hover:text-[#141918] hover:bg-[#F0F2F1] rounded-md transition-colors cursor-pointer"
              aria-label="Sign out"
              title="Sign out"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-8 lg:px-10 py-6 sm:py-10">
          {dataError && (
            <div
              className="mb-6 px-4 py-3 text-sm text-[#B42318] bg-[#FEF3F2] border border-[#FECDCA] rounded-md flex items-start justify-between gap-4"
              role="alert"
            >
              <span>{dataError}</span>
              <button
                type="button"
                onClick={() => setDataError(null)}
                className="text-xs font-medium underline underline-offset-2 shrink-0 cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          )}

          {dataLoading ? (
            <div className="space-y-8" aria-label="Loading journal">
              <div className="h-4 w-64 bg-[#E2E6E4]/70 rounded animate-pulse" />
              <div className="grid grid-cols-1 sm:grid-cols-3 border-t border-b border-[#E2E6E4] py-6 gap-6">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="space-y-2">
                    <div className="h-3 w-24 bg-[#E2E6E4]/70 rounded animate-pulse" />
                    <div className="h-8 w-14 bg-[#E2E6E4]/70 rounded animate-pulse" />
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="h-36 bg-white border border-[#E2E6E4] rounded-lg p-5 animate-pulse"
                  />
                ))}
              </div>
            </div>
          ) : activeView === 'dashboard' ? (
            <DashboardView
              characters={characters}
              activities={activities}
              activityCountsByCharacter={activityCountsByCharacter}
              charactersById={charactersById}
              onCreateCharacter={openCreateCharacter}
              onLogActivity={openLogActivity}
              onOpenCharacter={handleOpenCharacter}
              onViewAllActivities={() => handleNavigate('activity-log')}
              onViewAllCharacters={() => handleNavigate('characters')}
            />
          ) : activeView === 'characters' ? (
            <CharactersView
              characters={characters}
              activities={activities}
              activityCountsByCharacter={activityCountsByCharacter}
              charactersById={charactersById}
              selectedCharacterId={selectedCharacterId}
              onSelectCharacter={setSelectedCharacterId}
              onCreateCharacter={openCreateCharacter}
              onEditCharacter={openEditCharacter}
              onDeleteCharacter={openDeleteCharacter}
              onLogActivity={openLogActivity}
              onEditActivity={openEditActivity}
              onDeleteActivity={openDeleteActivity}
            />
          ) : (
            <ActivityLogView
              characters={characters}
              activities={activities}
              charactersById={charactersById}
              onLogActivity={openLogActivity}
              onEditActivity={openEditActivity}
              onDeleteActivity={openDeleteActivity}
              onCreateCharacter={openCreateCharacter}
              onSelectCharacter={handleOpenCharacter}
            />
          )}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 h-14 bg-white border-t border-[#E2E6E4] grid grid-cols-3"
        aria-label="Mobile navigation"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavigate(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors cursor-pointer ${
                isActive ? 'text-[#0F5C5C]' : 'text-[#66706E] hover:text-[#141918]'
              }`}
            >
              <Icon className="w-4 h-4" aria-hidden="true" />
              <span className="whitespace-nowrap">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Modals */}
      <CharacterModal
        open={characterModalOpen}
        onClose={() => setCharacterModalOpen(false)}
        character={editingCharacter}
        onSubmit={handleCharacterSubmit}
      />

      <ActivityModal
        open={activityModalOpen}
        onClose={() => setActivityModalOpen(false)}
        characters={characters}
        activity={editingActivity}
        defaultCharacterId={defaultActivityCharacterId}
        onSubmit={handleActivitySubmit}
        onRequestCreateCharacter={openCreateCharacter}
      />

      <ConfirmDialog
        open={Boolean(deletingCharacter)}
        onClose={() => setDeletingCharacter(null)}
        onConfirm={handleConfirmDeleteCharacter}
        title="Delete character"
        message={
          deletingCharacter
            ? deletingCharacterActivityCount > 0
              ? `Are you sure you want to delete "${deletingCharacter.name}"? This will also permanently delete ${deletingCharacterActivityCount} logged ${deletingCharacterActivityCount === 1 ? 'activity' : 'activities'} linked to this character.`
              : `Are you sure you want to delete "${deletingCharacter.name}"? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete character"
        loading={deletingCharacterLoading}
        error={deletingCharacterError}
      />

      <ConfirmDialog
        open={Boolean(deletingActivity)}
        onClose={() => setDeletingActivity(null)}
        onConfirm={handleConfirmDeleteActivity}
        title="Delete activity"
        message={
          deletingActivity
            ? `Are you sure you want to permanently delete "${deletingActivity.title}" from your activity timeline?`
            : ''
        }
        confirmLabel="Delete activity"
        loading={deletingActivityLoading}
        error={deletingActivityError}
      />

      {/* Quiet Toast Feedback */}
      {toast && (
        <div
          key={toast.id}
          role="status"
          aria-live="polite"
          className="fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-50 px-4 py-2.5 text-sm font-medium text-white bg-[#141918] rounded-md animate-modal-enter"
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <GenomeApp />
    </ErrorBoundary>
  );
}
