import { Pencil, Trash2 } from 'lucide-react';
import type { Activity, Character } from '../types';
import { formatTime, groupActivitiesByDate } from '../lib/date';

interface TimelineListProps {
  activities: Activity[];
  charactersById: Map<string, Character>;
  onEdit: (activity: Activity) => void;
  onDelete: (activity: Activity) => void;
  onSelectCharacter?: (characterId: string) => void;
  showCharacterName?: boolean;
}

export function TimelineList({
  activities,
  charactersById,
  onEdit,
  onDelete,
  onSelectCharacter,
  showCharacterName = true,
}: TimelineListProps) {
  const groups = groupActivitiesByDate(activities);

  return (
    <div className="space-y-8">
      {groups.map((group) => (
        <section key={group.dateKey} aria-label={group.heading}>
          <div className="flex items-baseline justify-between gap-4 pb-2.5 border-b border-[#E2E6E4]">
            <h3 className="text-sm font-semibold text-[#141918]">{group.heading}</h3>
            <span className="text-xs font-mono tabular-nums text-[#66706E] whitespace-nowrap shrink-0">
              {group.activities.length} {group.activities.length === 1 ? 'entry' : 'entries'}
            </span>
          </div>

          <ul className="divide-y divide-[#E2E6E4]">
            {group.activities.map((activity) => {
              const character = charactersById.get(activity.character_id);
              const charName = character?.name ?? 'Unknown character';

              return (
                <li
                  key={activity.id}
                  className="group py-4 flex items-start justify-between gap-4"
                >
                  <div className="flex items-start gap-4 sm:gap-6 min-w-0 flex-1">
                    <time
                      dateTime={activity.activity_date.toISOString()}
                      className="text-xs font-mono tabular-nums text-[#66706E] pt-1 w-12 shrink-0"
                    >
                      {formatTime(activity.activity_date)}
                    </time>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                        <p className="text-[15px] font-medium text-[#141918] leading-snug">
                          {activity.title}
                        </p>
                        {showCharacterName && (
                          <>
                            <span className="text-xs text-[#66706E]" aria-hidden="true">
                              ·
                            </span>
                            {onSelectCharacter && character ? (
                              <button
                                type="button"
                                onClick={() => onSelectCharacter(character.id)}
                                className="text-xs font-medium text-[#0F5C5C] hover:underline underline-offset-2 cursor-pointer"
                              >
                                {charName}
                              </button>
                            ) : (
                              <span className="text-xs text-[#4B5452]">{charName}</span>
                            )}
                          </>
                        )}
                      </div>

                      {activity.description && (
                        <p className="mt-1.5 text-sm text-[#4B5452] leading-relaxed whitespace-pre-line max-w-2xl">
                          {activity.description}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0 pt-0.5 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100 transition-opacity">
                    <button
                      type="button"
                      onClick={() => onEdit(activity)}
                      className="p-2 text-[#66706E] hover:text-[#141918] hover:bg-[#F0F2F1] rounded-md transition-colors cursor-pointer"
                      aria-label={`Edit ${activity.title}`}
                      title="Edit activity"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(activity)}
                      className="p-2 text-[#66706E] hover:text-[#B42318] hover:bg-[#FEF3F2] rounded-md transition-colors cursor-pointer"
                      aria-label={`Delete ${activity.title}`}
                      title="Delete activity"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
