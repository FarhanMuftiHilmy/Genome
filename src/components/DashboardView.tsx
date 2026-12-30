import { ArrowRight, Plus } from 'lucide-react';
import type { Activity, Character } from '../types';
import { formatTime, getDateKey } from '../lib/date';

interface DashboardViewProps {
  characters: Character[];
  activities: Activity[];
  activityCountsByCharacter: Map<string, number>;
  charactersById: Map<string, Character>;
  onCreateCharacter: () => void;
  onLogActivity: (characterId?: string) => void;
  onOpenCharacter: (characterId: string) => void;
  onViewAllActivities: () => void;
  onViewAllCharacters: () => void;
}

export function DashboardView({
  characters,
  activities,
  activityCountsByCharacter,
  charactersById,
  onCreateCharacter,
  onLogActivity,
  onOpenCharacter,
  onViewAllActivities,
  onViewAllCharacters,
}: DashboardViewProps) {
  const todayKey = getDateKey(new Date());
  const actionsToday = activities.filter((a) => getDateKey(a.activity_date) === todayKey).length;
  const recentActivities = activities.slice(0, 6);

  return (
    <div className="space-y-12 animate-view-enter">
      {/* Intro & Summary Ledger */}
      <section aria-label="Journal summary">
        <p className="text-sm text-[#4B5452]">
          One identity. Multiple characters. Every action recorded.
        </p>

        <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 border-t border-b border-[#E2E6E4] divide-y sm:divide-y-0 sm:divide-x divide-[#E2E6E4]">
          <div className="py-5 sm:pr-8">
            <p className="text-xs font-medium text-[#66706E]">Total actions logged</p>
            <p className="mt-1.5 text-3xl font-semibold font-mono tabular-nums tracking-tight text-[#141918]">
              {activities.length}
            </p>
          </div>
          <div className="py-5 sm:px-8">
            <p className="text-xs font-medium text-[#66706E]">Characters</p>
            <p className="mt-1.5 text-3xl font-semibold font-mono tabular-nums tracking-tight text-[#141918]">
              {characters.length}
            </p>
          </div>
          <div className="py-5 sm:pl-8">
            <p className="text-xs font-medium text-[#66706E]">Recorded today</p>
            <p className="mt-1.5 text-3xl font-semibold font-mono tabular-nums tracking-tight text-[#141918]">
              {actionsToday}
            </p>
          </div>
        </div>
      </section>

      {/* Characters Overview */}
      <section aria-labelledby="dashboard-characters-heading">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
          <div>
            <h2
              id="dashboard-characters-heading"
              className="text-lg font-semibold tracking-tight text-[#141918]"
            >
              Characters
            </h2>
            <p className="mt-0.5 text-sm text-[#4B5452]">
              Each dimension maintains its own independent activity history.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {characters.length > 0 && (
              <button
                type="button"
                onClick={onViewAllCharacters}
                className="text-sm font-medium text-[#4B5452] hover:text-[#141918] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Manage
              </button>
            )}
            <button
              type="button"
              onClick={onCreateCharacter}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-[#141918] bg-white border border-[#E2E6E4] rounded-md hover:border-[#C9D0CE] hover:bg-[#F0F2F1] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4 text-[#0F5C5C]" />
              <span>New character</span>
            </button>
          </div>
        </div>

        {characters.length === 0 ? (
          <div className="bg-white border border-[#E2E6E4] rounded-lg px-6 py-12 text-center">
            <h3 className="text-base font-semibold text-[#141918]">No characters created yet</h3>
            <p className="mt-2 text-sm text-[#4B5452] max-w-md mx-auto leading-relaxed">
              Start by defining the characters that make up your real life—such as Engineer, Entrepreneur, Athlete, or Scholar.
            </p>
            <div className="mt-6">
              <button
                type="button"
                onClick={onCreateCharacter}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-[#0F5C5C] rounded-md hover:bg-[#0B4747] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Create your first character</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {characters.map((character) => {
              const count = activityCountsByCharacter.get(character.id) ?? 0;
              return (
                <article
                  key={character.id}
                  className="bg-white border border-[#E2E6E4] rounded-lg p-5 flex flex-col justify-between hover:border-[#C9D0CE] transition-colors"
                >
                  <div>
                    <div className="flex items-baseline justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => onOpenCharacter(character.id)}
                        className="text-left text-base font-semibold text-[#141918] hover:text-[#0F5C5C] transition-colors cursor-pointer truncate"
                      >
                        {character.name}
                      </button>
                      <span className="text-xs font-mono tabular-nums text-[#66706E] whitespace-nowrap shrink-0">
                        {count} {count === 1 ? 'action' : 'actions'}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-[#4B5452] leading-relaxed line-clamp-2 min-h-[2.75rem]">
                      {character.description || 'No description added yet.'}
                    </p>
                  </div>

                  <div className="mt-5 pt-3.5 border-t border-[#E2E6E4] flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => onOpenCharacter(character.id)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#4B5452] hover:text-[#141918] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>View history</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onLogActivity(character.id)}
                      className="text-xs font-medium text-[#0F5C5C] hover:underline underline-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Log action
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Latest Activities */}
      <section aria-labelledby="dashboard-recent-heading">
        <div className="flex flex-wrap items-end justify-between gap-4 pb-3 border-b border-[#E2E6E4]">
          <div>
            <h2
              id="dashboard-recent-heading"
              className="text-lg font-semibold tracking-tight text-[#141918]"
            >
              Latest activity
            </h2>
          </div>

          {activities.length > 0 && (
            <button
              type="button"
              onClick={onViewAllActivities}
              className="inline-flex items-center gap-1 text-sm font-medium text-[#0F5C5C] hover:underline underline-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>View full timeline</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {recentActivities.length === 0 ? (
          <div className="py-10 text-center border-b border-[#E2E6E4]">
            <p className="text-sm text-[#4B5452]">
              No activities recorded yet.
              {characters.length > 0
                ? ' Log your first action to begin building your chronological history.'
                : ' Create a character first to start recording entries.'}
            </p>
            {characters.length > 0 && (
              <div className="mt-4">
                <button
                  type="button"
                  onClick={() => onLogActivity()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-[#0F5C5C] rounded-md hover:bg-[#0B4747] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Log first activity</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          <ul className="divide-y divide-[#E2E6E4] border-b border-[#E2E6E4]">
            {recentActivities.map((activity) => {
              const character = charactersById.get(activity.character_id);
              const dateLabel = new Intl.DateTimeFormat('en-US', {
                month: 'short',
                day: 'numeric',
              }).format(activity.activity_date);

              return (
                <li
                  key={activity.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 sm:gap-6"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                      <span className="text-sm font-medium text-[#141918]">{activity.title}</span>
                      {character && (
                        <>
                          <span className="text-xs text-[#66706E]" aria-hidden="true">
                            ·
                          </span>
                          <button
                            type="button"
                            onClick={() => onOpenCharacter(character.id)}
                            className="text-xs font-medium text-[#0F5C5C] hover:underline underline-offset-2 cursor-pointer"
                          >
                            {character.name}
                          </button>
                        </>
                      )}
                    </div>
                    {activity.description && (
                      <p className="mt-1 text-sm text-[#4B5452] line-clamp-1">
                        {activity.description}
                      </p>
                    )}
                  </div>

                  <span className="text-xs font-mono tabular-nums text-[#66706E] whitespace-nowrap shrink-0">
                    {dateLabel} · {formatTime(activity.activity_date)}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
