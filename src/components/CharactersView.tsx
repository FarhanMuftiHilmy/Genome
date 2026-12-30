import { ArrowLeft, ArrowRight, Pencil, Plus, Trash2 } from 'lucide-react';
import type { Activity, Character } from '../types';
import { formatShortDate } from '../lib/date';
import { TimelineList } from './TimelineList';

interface CharactersViewProps {
  characters: Character[];
  activities: Activity[];
  activityCountsByCharacter: Map<string, number>;
  charactersById: Map<string, Character>;
  selectedCharacterId: string | null;
  onSelectCharacter: (characterId: string | null) => void;
  onCreateCharacter: () => void;
  onEditCharacter: (character: Character) => void;
  onDeleteCharacter: (character: Character) => void;
  onLogActivity: (characterId?: string) => void;
  onEditActivity: (activity: Activity) => void;
  onDeleteActivity: (activity: Activity) => void;
}

export function CharactersView({
  characters,
  activities,
  activityCountsByCharacter,
  charactersById,
  selectedCharacterId,
  onSelectCharacter,
  onCreateCharacter,
  onEditCharacter,
  onDeleteCharacter,
  onLogActivity,
  onEditActivity,
  onDeleteActivity,
}: CharactersViewProps) {
  const selectedCharacter = selectedCharacterId
    ? charactersById.get(selectedCharacterId) ?? null
    : null;

  // Individual Character Timeline View
  if (selectedCharacter) {
    const characterActivities = activities.filter(
      (activity) => activity.character_id === selectedCharacter.id,
    );

    return (
      <div className="space-y-8 animate-view-enter">
        <div>
          <button
            type="button"
            onClick={() => onSelectCharacter(null)}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#4B5452] hover:text-[#141918] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>All characters</span>
          </button>

          <div className="mt-5 pb-6 border-b border-[#E2E6E4] flex flex-col md:flex-row md:items-start justify-between gap-6">
            <div className="min-w-0 max-w-2xl">
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#141918]">
                {selectedCharacter.name}
              </h2>
              <p className="mt-2 text-sm text-[#4B5452] leading-relaxed">
                {selectedCharacter.description || 'No description added for this character yet.'}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2 text-xs font-mono tabular-nums text-[#66706E]">
                <span>
                  {characterActivities.length}{' '}
                  {characterActivities.length === 1 ? 'action logged' : 'actions logged'}
                </span>
                <span aria-hidden="true">·</span>
                <span>Created {formatShortDate(selectedCharacter.created_at)}</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onLogActivity(selectedCharacter.id)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-[#0F5C5C] rounded-md hover:bg-[#0B4747] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Log activity</span>
              </button>
              <button
                type="button"
                onClick={() => onEditCharacter(selectedCharacter)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-[#141918] bg-white border border-[#E2E6E4] rounded-md hover:bg-[#F0F2F1] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                onClick={() => onDeleteCharacter(selectedCharacter)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-[#B42318] bg-white border border-[#E2E6E4] rounded-md hover:bg-[#FEF3F2] hover:border-[#FECDCA] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>
            </div>
          </div>
        </div>

        {characterActivities.length === 0 ? (
          <div className="bg-white border border-[#E2E6E4] rounded-lg px-6 py-12 text-center">
            <h3 className="text-base font-semibold text-[#141918]">
              No activities logged for {selectedCharacter.name}
            </h3>
            <p className="mt-2 text-sm text-[#4B5452] max-w-md mx-auto">
              Every action recorded here stays in this character&apos;s independent chronological timeline.
            </p>
            <div className="mt-6">
              <button
                type="button"
                onClick={() => onLogActivity(selectedCharacter.id)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-[#0F5C5C] rounded-md hover:bg-[#0B4747] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Log first action</span>
              </button>
            </div>
          </div>
        ) : (
          <TimelineList
            activities={characterActivities}
            charactersById={charactersById}
            onEdit={onEditActivity}
            onDelete={onDeleteActivity}
            showCharacterName={false}
          />
        )}
      </div>
    );
  }

  // Characters Index View
  return (
    <div className="space-y-8 animate-view-enter">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-[#E2E6E4]">
        <div>
          <p className="text-sm text-[#4B5452]">
            Manage the distinct dimensions of your identity. Select a character to review its independent timeline.
          </p>
        </div>

        <button
          type="button"
          onClick={onCreateCharacter}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-[#0F5C5C] rounded-md hover:bg-[#0B4747] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New character</span>
        </button>
      </div>

      {characters.length === 0 ? (
        <div className="bg-white border border-[#E2E6E4] rounded-lg px-6 py-14 text-center">
          <h3 className="text-base font-semibold text-[#141918]">Create your first character</h3>
          <p className="mt-2 text-sm text-[#4B5452] max-w-md mx-auto leading-relaxed">
            Characters represent real areas of your life—like Entrepreneur, Engineer, Athlete, Explorer, or Scholar.
          </p>
          <div className="mt-6">
            <button
              type="button"
              onClick={onCreateCharacter}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-[#0F5C5C] rounded-md hover:bg-[#0B4747] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Create character</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-[#E2E6E4] rounded-lg divide-y divide-[#E2E6E4]">
          {characters.map((character) => {
            const count = activityCountsByCharacter.get(character.id) ?? 0;

            return (
              <div
                key={character.id}
                className="p-5 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#F7F8F7]/60 transition-colors"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                    <button
                      type="button"
                      onClick={() => onSelectCharacter(character.id)}
                      className="text-base font-semibold text-[#141918] hover:text-[#0F5C5C] transition-colors text-left cursor-pointer"
                    >
                      {character.name}
                    </button>
                    <span className="text-xs text-[#66706E]" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-xs font-mono tabular-nums text-[#66706E]">
                      {count} {count === 1 ? 'action' : 'actions'}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-[#4B5452] leading-relaxed max-w-2xl">
                    {character.description || 'No description added.'}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onSelectCharacter(character.id)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[#0F5C5C] hover:bg-[#EBF3F2] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Timeline</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onEditCharacter(character)}
                    className="p-2 text-[#66706E] hover:text-[#141918] hover:bg-[#F0F2F1] rounded-md transition-colors cursor-pointer"
                    aria-label={`Edit ${character.name}`}
                    title="Edit character"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteCharacter(character)}
                    className="p-2 text-[#66706E] hover:text-[#B42318] hover:bg-[#FEF3F2] rounded-md transition-colors cursor-pointer"
                    aria-label={`Delete ${character.name}`}
                    title="Delete character"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
