import {
  Activity,
  BarChart2,
  CheckCircle2,
  Clock,
  Compass,
  Target,
} from 'lucide-react';
import type { CoachRecommendation } from '../types/study';

interface AiCoachViewProps {
  recommendations: CoachRecommendation[];
  hasEntries: boolean;
  onQuickAddForSubject: (subjectId: string) => void;
  onOpenAddEntry: () => void;
}

const CATEGORY_META: Record<
  CoachRecommendation['category'],
  { label: string; icon: typeof Compass; surface: string }
> = {
  confidence: {
    label: 'Confidence Focus',
    icon: Activity,
    surface: 'border-[#DFDAEA] bg-[#F3F0F8] dark:border-[#3A3544] dark:bg-[#26232D]',
  },
  balance: {
    label: 'Subject Balance',
    icon: BarChart2,
    surface: 'border-[#E5E5DD] bg-white dark:border-[#303632] dark:bg-[#202422]',
  },
  inactivity: {
    label: 'Revision Reminder',
    icon: Clock,
    surface: 'border-[#E6D5CC] bg-[#FAF3EF] dark:border-[#4A3B34] dark:bg-[#2A2320]',
  },
  goal: {
    label: 'Weekly Goal Pace',
    icon: Target,
    surface: 'border-[#E3D8BE] bg-[#FBF6EA] dark:border-[#4A412F] dark:bg-[#28241D]',
  },
  consistency: {
    label: 'Study Consistency',
    icon: CheckCircle2,
    surface: 'border-[#D4DEC9] bg-[#EBF0E8] dark:border-[#394538] dark:bg-[#232A23]',
  },
};

export function AiCoachView({
  recommendations,
  hasEntries,
  onQuickAddForSubject,
  onOpenAddEntry,
}: AiCoachViewProps) {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-heading text-[28px] font-semibold tracking-tight text-[#29332F] dark:text-[#ECE9E2]">
          AI Coach
        </h1>
        <p className="mt-1 text-sm text-[#5B655F] dark:text-[#B9B4A9]">
          Practical, manageable study suggestions based on your recorded sessions.
        </p>
      </header>

      {!hasEntries || recommendations.length === 0 ? (
        <section className="rounded-xl border border-[#E5E5DD] bg-white px-6 py-14 text-center dark:border-[#303632] dark:bg-[#202422]">
          <Compass className="mx-auto h-9 w-9 text-[#A49ABB] dark:text-[#7E7691]" aria-hidden="true" />
          <h2 className="mt-3 font-heading text-lg font-semibold text-[#29332F] dark:text-[#ECE9E2]">
            Keep logging your sessions to unlock personalised insights.
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-[#69736D] dark:text-[#9E998F]">
            Your study journey starts here. Log your first session with a subject and confidence rating to receive tailored study suggestions.
          </p>
          <button
            type="button"
            onClick={onOpenAddEntry}
            className="mt-5 rounded-lg bg-[#56708E] px-4 py-2 text-sm font-medium text-white hover:bg-[#475F7B] dark:bg-[#6D88A6] dark:text-[#141716]"
          >
            Log First Entry
          </button>
        </section>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {recommendations.map((rec) => {
            const meta = CATEGORY_META[rec.category];
            const Icon = meta.icon;
            const iconTone =
              rec.priority === 'high'
                ? 'text-[#A0644E] bg-white/85 border-[#DFC4B8] dark:text-[#D9A28C] dark:bg-[#1C1816] dark:border-[#59443B]'
                : rec.priority === 'positive'
                  ? 'text-[#557054] bg-white/85 border-[#CBD6C7] dark:text-[#A3BBA0] dark:bg-[#191E19] dark:border-[#3E4C3D]'
                  : 'text-[#74698E] bg-white/85 border-[#DAD4E6] dark:text-[#B9B0CF] dark:bg-[#1B1921] dark:border-[#433D52]';

            return (
              <article
                key={rec.id}
                className={`flex flex-col justify-between rounded-xl border p-5 shadow-[0_1px_2px_rgba(41,51,47,0.025)] ${meta.surface}`}
              >
                <div>
                  <div className="mb-3 flex items-center gap-2 text-xs text-[#69736D] dark:text-[#B2AEA4]">
                    <span className={`inline-flex h-7 w-7 items-center justify-center rounded-lg border ${iconTone}`}>
                      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <span className="font-semibold text-[#3C4640] dark:text-[#DFDBD2]">
                      {meta.label}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {rec.priority === 'high'
                        ? 'Priority focus'
                        : rec.priority === 'positive'
                          ? 'On track'
                          : 'Suggestion'}
                    </span>
                  </div>

                  <h2 className="font-heading text-base font-semibold text-[#29332F] dark:text-[#ECE9E2]">
                    {rec.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#4F5A54] dark:text-[#C8C3B9]">
                    {rec.suggestion}
                  </p>
                </div>

                <div className="mt-4 border-t border-black/5 pt-3 dark:border-white/10">
                  <p className="text-xs text-[#69736D] dark:text-[#A9A49A]">
                    <span className="font-semibold text-[#3C4640] dark:text-[#DFDBD2]">Why this appeared:</span>{' '}
                    {rec.evidence}
                  </p>
                  {rec.relatedSubjectId && (
                    <button
                      type="button"
                      onClick={() => onQuickAddForSubject(rec.relatedSubjectId!)}
                      className="mt-2.5 text-xs font-semibold text-[#4F6885] hover:text-[#3A4E66] dark:text-[#9BB5D1] dark:hover:text-[#B8CBE0]"
                    >
                      Log a session now →
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
