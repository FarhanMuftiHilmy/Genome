import { useMemo, useState } from 'react';
import { Plus, Search, X } from 'lucide-react';
import type { Activity, Character } from '../types';
import { TimelineList } from './TimelineList';

interface ActivityLogViewProps {
  characters: Character[];
  activities: Activity[];
  charactersById: Map<string, Character>;
  onLogActivity: (characterId?: string) => void;
  onEditActivity: (activity: Activity) => void;
  onDeleteActivity: (activity: Activity) => void;
  onCreateCharacter: () => void;
  onSelectCharacter: (characterId: string) => void;
}

export function ActivityLogView({
  characters,
  activities,
  charactersById,
  onLogActivity,
  onEditActivity,
  onDeleteActivity,
  onCreateCharacter,
  onSelectCharacter,
}: ActivityLogViewProps) {
  const [characterFilter, setCharacterFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredActivities = useMemo(() => {
    const queryText = searchQuery.trim().toLowerCase();

    return activities.filter((activity) => {
      if (characterFilter !== 'all' && activity.character_id !== characterFilter) {
        return false;
      }
      if (!queryText) {
        return true;
      }
      const charName = charactersById.get(activity.character_id)?.name.toLowerCase() ?? '';
      return (
        activity.title.toLowerCase().includes(queryText) ||
        activity.description.toLowerCase().includes(queryText) ||
        charName.includes(queryText)
      );
    });
  }, [activities, characterFilter, searchQuery, charactersById]);

  const activeFilterCharacter =
    characterFilter !== 'all' ? charactersById.get(characterFilter) ?? null : null;

  return (
    <div className="space-y-8 animate-view-enter">
      {/* Filter Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-[#E2E6E4]">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F0F2F1] rounded-lg w-fit max-w-full overflow-x-auto">
          <button
            type="button"
            onClick={() => setCharacterFilter('all')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              characterFilter === 'all'
                ? 'bg-white text-[#141918] border border-[#E2E6E4]'
                : 'text-[#4B5452] hover:text-[#141918] border border-transparent'
            }`}
          >
            All characters
          </button>
          {characters.map((character) => (
            <button
              key={character.id}
              type="button"
              onClick={() => setCharacterFilter(character.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                characterFilter === character.id
                  ? 'bg-white text-[#141918] border border-[#E2E6E4]'
                  : 'text-[#4B5452] hover:text-[#141918] border border-transparent'
              }`}
            >
              {character.name}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 w-full lg:w-auto">
          <div className="relative flex-1 lg:w-64">
            <Search
              className="w-4 h-4 text-[#66706E] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search entries..."
              aria-label="Search activities"
              className="w-full pl-9 pr-8 py-2 text-sm text-[#141918] bg-white border border-[#E2E6E4] rounded-md placeholder:text-[#66706E]/75 focus:border-[#0F5C5C] focus:ring-2 focus:ring-[#0F5C5C]/15 focus:outline-none transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="p-1 text-[#66706E] hover:text-[#141918] absolute right-1.5 top-1/2 -translate-y-1/2 cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => onLogActivity(characterFilter !== 'all' ? characterFilter : undefined)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-[#0F5C5C] rounded-md hover:bg-[#0B4747] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Log activity</span>
          </button>
        </div>
      </div>

      {/* Results Count */}
      {activities.length > 0 && (
        <div className="flex items-center justify-between text-xs text-[#66706E]">
          <span className="font-mono tabular-nums">
            Showing {filteredActivities.length} of {activities.length}{' '}
            {activities.length === 1 ? 'activity' : 'activities'}
            {activeFilterCharacter ? ` · ${activeFilterCharacter.name}` : ''}
          </span>
          {(characterFilter !== 'all' || searchQuery) && (
            <button
              type="button"
              onClick={() => {
                setCharacterFilter('all');
                setSearchQuery('');
              }}
              className="font-medium text-[#0F5C5C] hover:underline underline-offset-2 cursor-pointer"
            >
              Reset filters
            </button>
          )}
        </div>
      )}

      {/* Content / Empty States */}
      {characters.length === 0 ? (
        <div className="bg-white border border-[#E2E6E4] rounded-lg px-6 py-14 text-center">
          <h3 className="text-base font-semibold text-[#141918]">No characters available</h3>
          <p className="mt-2 text-sm text-[#4B5452] max-w-md mx-auto leading-relaxed">
            Activities are always recorded under a character. Create one first to begin your activity log.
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
      ) : activities.length === 0 ? (
        <div className="bg-white border border-[#E2E6E4] rounded-lg px-6 py-14 text-center">
          <h3 className="text-base font-semibold text-[#141918]">Your activity log is empty</h3>
          <p className="mt-2 text-sm text-[#4B5452] max-w-md mx-auto leading-relaxed">
            Record real actions as they happen. Entries appear chronologically, newest first, grouped by date.
          </p>
          <div className="mt-6">
            <button
              type="button"
              onClick={() => onLogActivity()}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-[#0F5C5C] rounded-md hover:bg-[#0B4747] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Log first activity</span>
            </button>
          </div>
        </div>
      ) : filteredActivities.length === 0 ? (
        <div className="bg-white border border-[#E2E6E4] rounded-lg px-6 py-12 text-center">
          <h3 className="text-base font-semibold text-[#141918]">No matching activities</h3>
          <p className="mt-2 text-sm text-[#4B5452]">
            Try adjusting your search query or switching to another character filter.
          </p>
          <div className="mt-5">
            <button
              type="button"
              onClick={() => {
                setCharacterFilter('all');
                setSearchQuery('');
              }}
              className="px-4 py-2 text-sm font-medium text-[#141918] bg-white border border-[#E2E6E4] rounded-md hover:bg-[#F0F2F1] transition-colors cursor-pointer"
            >
              Clear filters
            </button>
          </div>
        </div>
      ) : (
        <TimelineList
          activities={filteredActivities}
          charactersById={charactersById}
          onEdit={onEditActivity}
          onDelete={onDeleteActivity}
          onSelectCharacter={(charId) => onSelectCharacter(charId)}
          showCharacterName={characterFilter === 'all'}
        />
      )}
    </div>
  );
}
