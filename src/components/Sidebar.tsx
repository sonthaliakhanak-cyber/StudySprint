import {
  BarChart3,
  CalendarDays,
  Compass,
  LayoutDashboard,
  ListOrdered,
  Settings,
  X,
} from 'lucide-react';
import type { ProfileSettings, RoutePage } from '../types/study';
import { AvatarIcon } from './AvatarIcon';

interface SidebarProps {
  activePage: RoutePage;
  onNavigate: (page: RoutePage) => void;
  currentStreak: number;
  onOpenStreak: () => void;
  onOpenSettings: () => void;
  profile: ProfileSettings;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: Array<{
  page: RoutePage;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { page: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { page: 'ai-coach', label: 'AI Coach', icon: Compass },
  { page: 'entries', label: 'All Entries', icon: ListOrdered },
  { page: 'calendar', label: 'Calendar', icon: CalendarDays },
  { page: 'analytics', label: 'Analytics', icon: BarChart3 },
];

export function Sidebar({
  activePage,
  onNavigate,
  currentStreak,
  onOpenStreak,
  onOpenSettings,
  profile,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const isSubActive = (page: RoutePage) => {
    if (page === 'dashboard') {
      return activePage === 'dashboard' || activePage === 'subjects' || activePage === 'weakest' || activePage === 'strongest';
    }
    return activePage === page;
  };

  const handleNavClick = (page: RoutePage) => {
    onNavigate(page);
    onCloseMobile();
  };

  const content = (
    <div className="flex h-full flex-col justify-between bg-[#F0EFE7] px-3.5 py-6 dark:bg-[#1C1F1D]">
      <div>
        <div className="mb-8 flex items-center justify-between px-2">
          <button
            type="button"
            onClick={() => handleNavClick('dashboard')}
            className="flex items-center gap-2.5 text-left focus-visible:outline-none"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#688066] font-heading text-sm font-semibold text-[#F7F6F1] shadow-xs dark:bg-[#7D967A] dark:text-[#171918]">
              S
            </span>
            <span className="font-heading text-[18px] font-semibold tracking-tight text-[#29332F] whitespace-nowrap dark:text-[#ECE9E2]">
              StudySprint
            </span>
          </button>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#5B655F] hover:bg-[#E5E5DD]/70 lg:hidden dark:text-[#B9B4A9] dark:hover:bg-[#2A302C]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav aria-label="Main navigation" className="space-y-1">
          {NAV_ITEMS.map(({ page, label, icon: Icon }) => {
            const active = isSubActive(page);
            return (
              <button
                key={page}
                type="button"
                onClick={() => handleNavClick(page)}
                aria-current={active ? 'page' : undefined}
                className={`flex min-h-[42px] w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#E2E8DF] text-[#29332F] shadow-[inset_0_0_0_1px_rgba(104,128,102,0.22)] dark:bg-[#2B332C] dark:text-[#ECE9E2] dark:shadow-[inset_0_0_0_1px_rgba(155,178,152,0.28)]'
                    : 'text-[#5B655F] hover:bg-[#E5E5DD]/60 hover:text-[#29332F] dark:text-[#B9B4A9] dark:hover:bg-[#262B28] dark:hover:text-[#ECE9E2]'
                }`}
              >
                <Icon
                  className={`h-[18px] w-[18px] shrink-0 ${
                    active ? 'text-[#557054] dark:text-[#A3BBA0]' : 'text-[#768079] dark:text-[#938E84]'
                  }`}
                />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2 border-t border-[#E0DFD6] pt-4 dark:border-[#303632]">
        <button
          type="button"
          onClick={() => {
            onOpenStreak();
            onCloseMobile();
          }}
          className="flex min-h-[44px] w-full items-center justify-between rounded-lg border border-[#DCCBA6] bg-[#F5EFE0] px-3 py-2 text-sm font-medium text-[#5A4824] transition-colors hover:bg-[#EEE5CF] dark:border-[#5D4F35] dark:bg-[#2E291F] dark:text-[#E5CFA0] dark:hover:bg-[#383124]"
          aria-label={`Open study streak: ${currentStreak} ${currentStreak === 1 ? 'day' : 'days'}`}
        >
          <span className="flex items-center gap-2 whitespace-nowrap">
            <span role="img" aria-hidden="true">🔥</span>
            <span>Streak</span>
          </span>
          <span className="font-mono text-sm font-semibold tabular-nums">
            {currentStreak}
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            onOpenSettings();
            onCloseMobile();
          }}
          className="flex min-h-[44px] w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm font-medium text-[#29332F] transition-colors hover:bg-[#E5E5DD]/65 dark:text-[#ECE9E2] dark:hover:bg-[#262B28]"
        >
          <span className="flex min-w-0 items-center gap-2.5">
            <AvatarIcon avatarId={profile.avatarId} size="sm" />
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold text-[#29332F] dark:text-[#ECE9E2]">
                {profile.displayName || 'Student'}
              </span>
              <span className="block truncate text-xs font-normal text-[#69736D] dark:text-[#9E998F]">
                Settings
              </span>
            </span>
          </span>
          <Settings className="h-4 w-4 shrink-0 text-[#768079] dark:text-[#938E84]" aria-hidden="true" />
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden border-r border-[#E5E5DD] lg:sticky lg:top-0 lg:block lg:h-screen dark:border-[#303632]">
        {content}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <div
            className="fixed inset-0 bg-[#171918]/45 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-64 max-w-[82vw] border-r border-[#E5E5DD] shadow-xl dark:border-[#303632]">
            {content}
          </aside>
        </div>
      )}
    </>
  );
}
