import { useEffect, useState } from 'react';
import { Monitor, Moon, RotateCcw, Sun, Trash2, X } from 'lucide-react';
import {
  AVATAR_OPTIONS,
  type AppearanceSettings,
  type FontFamilyOption,
  type GenderOption,
  type ProfileSettings,
  type TextSizeOption,
  type ThemeMode,
} from '../types/study';
import { AvatarIcon } from './AvatarIcon';

interface SettingsModalProps {
  open: boolean;
  appearance: AppearanceSettings;
  profile: ProfileSettings;
  onClose: () => void;
  onSave: (appearance: AppearanceSettings, profile: ProfileSettings) => void;
  onClearAllRecords: () => void;
  onRestoreDemoData: () => void;
  onStartEmptyHistory: () => void;
}

const FONT_OPTIONS: Array<{ value: FontFamilyOption; label: string; preview: string }> = [
  { value: 'plus-jakarta', label: 'Lora + Plus Jakarta', preview: 'Academic serif & clean sans' },
  { value: 'dm-sans', label: 'DM Sans', preview: 'Compact modern sans' },
  { value: 'lora', label: 'Lora', preview: 'Full editorial serif' },
  { value: 'system', label: 'System Default', preview: 'Native OS face' },
];

const SIZE_OPTIONS: Array<{ value: TextSizeOption; label: string }> = [
  { value: 'small', label: 'Small' },
  { value: 'medium', label: 'Medium' },
  { value: 'large', label: 'Large' },
];

export function SettingsModal({
  open,
  appearance,
  profile,
  onClose,
  onSave,
  onClearAllRecords,
  onRestoreDemoData,
  onStartEmptyHistory,
}: SettingsModalProps) {
  const [tab, setTab] = useState<'appearance' | 'profile'>('appearance');
  const [draftAppearance, setDraftAppearance] = useState<AppearanceSettings>(appearance);
  const [draftProfile, setDraftProfile] = useState<ProfileSettings>(profile);
  const [confirmAction, setConfirmAction] = useState<'clear' | 'restore' | 'empty' | null>(null);

  useEffect(() => {
    if (!open) return;
    setDraftAppearance(appearance);
    setDraftProfile(profile);
    setConfirmAction(null);
  }, [open, appearance, profile]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(draftAppearance, {
      ...draftProfile,
      displayName: draftProfile.displayName.trim() || 'Student',
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#171918]/50 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form
        onSubmit={handleSave}
        className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#E5E5DD] bg-[#FBFBF8] p-6 shadow-xl dark:border-[#363D38] dark:bg-[#202422]"
      >
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <h2 id="settings-modal-title" className="font-heading text-2xl font-semibold text-[#29332F] dark:text-[#ECE9E2]">
              Settings
            </h2>
            <p className="mt-0.5 text-xs text-[#69736D] dark:text-[#9E998F]">
              All preferences are stored locally in your browser.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings modal"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#69736D] hover:bg-[#ECEBE3] dark:text-[#B9B4A9] dark:hover:bg-[#2D332F]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div
          role="tablist"
          aria-label="Settings sections"
          className="mb-5 inline-flex rounded-lg bg-[#EAE9E0] p-1 dark:bg-[#2A302C]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'appearance'}
            onClick={() => setTab('appearance')}
            className={`min-h-[36px] rounded-md px-4 py-1.5 text-sm font-medium transition-colors ${
              tab === 'appearance'
                ? 'bg-white text-[#29332F] shadow-xs dark:bg-[#383F3A] dark:text-[#ECE9E2]'
                : 'text-[#5B655F] hover:text-[#29332F] dark:text-[#A9A49A] dark:hover:text-[#ECE9E2]'
            }`}
          >
            Appearance
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'profile'}
            onClick={() => setTab('profile')}
            className={`min-h-[36px] rounded-md px-4 py-1.5 text-sm font-medium transition-colors ${
              tab === 'profile'
                ? 'bg-white text-[#29332F] shadow-xs dark:bg-[#383F3A] dark:text-[#ECE9E2]'
                : 'text-[#5B655F] hover:text-[#29332F] dark:text-[#A9A49A] dark:hover:text-[#ECE9E2]'
            }`}
          >
            Profile & Data
          </button>
        </div>

        {tab === 'appearance' ? (
          <div className="space-y-6">
            <div>
              <span className="mb-2 block text-xs font-semibold text-[#4F5A54] dark:text-[#CFCBC1]">
                Theme
              </span>
              <div className="grid grid-cols-3 gap-2.5">
                {([
                  { value: 'light', label: 'Light', icon: Sun },
                  { value: 'dark', label: 'Dark', icon: Moon },
                  { value: 'system', label: 'System', icon: Monitor },
                ] as Array<{ value: ThemeMode; label: string; icon: typeof Sun }>).map(
                  ({ value, label, icon: Icon }) => {
                    const selected = draftAppearance.theme === value;
                    return (
                      <button
                        key={value}
                        type="button"
                        onClick={() =>
                          setDraftAppearance({ ...draftAppearance, theme: value })
                        }
                        aria-pressed={selected}
                        className={`flex min-h-[52px] items-center justify-center gap-2 rounded-xl border px-3 py-2 text-sm font-medium transition-colors ${
                          selected
                            ? 'border-[#627C9A] bg-[#E8EEF4] text-[#29332F] dark:border-[#829DB9] dark:bg-[#27313C] dark:text-[#ECE9E2]'
                            : 'border-[#E0DFD6] bg-white text-[#4F5A54] hover:bg-[#F5F4EE] dark:border-[#39403C] dark:bg-[#191C1A] dark:text-[#B9B4A9] dark:hover:bg-[#262B28]'
                        }`}
                      >
                        <Icon className="h-4 w-4" aria-hidden="true" />
                        <span>{label}</span>
                      </button>
                    );
                  },
                )}
              </div>
            </div>

            <div>
              <span className="mb-2 block text-xs font-semibold text-[#4F5A54] dark:text-[#CFCBC1]">
                Font family
              </span>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {FONT_OPTIONS.map((f) => {
                  const selected = draftAppearance.fontFamily === f.value;
                  return (
                    <button
                      key={f.value}
                      type="button"
                      onClick={() =>
                        setDraftAppearance({ ...draftAppearance, fontFamily: f.value })
                      }
                      aria-pressed={selected}
                      className={`flex flex-col items-start rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                        selected
                          ? 'border-[#627C9A] bg-[#E8EEF4] text-[#29332F] dark:border-[#829DB9] dark:bg-[#27313C] dark:text-[#ECE9E2]'
                          : 'border-[#E0DFD6] bg-white text-[#29332F] hover:bg-[#F5F4EE] dark:border-[#39403C] dark:bg-[#191C1A] dark:text-[#D5D1C7] dark:hover:bg-[#262B28]'
                      }`}
                    >
                      <span className="text-sm font-semibold">{f.label}</span>
                      <span className="text-xs opacity-75">{f.preview}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <span className="mb-2 block text-xs font-semibold text-[#4F5A54] dark:text-[#CFCBC1]">
                Text size
              </span>
              <div className="grid grid-cols-3 gap-2.5">
                {SIZE_OPTIONS.map((s) => {
                  const selected = draftAppearance.textSize === s.value;
                  return (
                    <button
                      key={s.value}
                      type="button"
                      onClick={() =>
                        setDraftAppearance({ ...draftAppearance, textSize: s.value })
                      }
                      aria-pressed={selected}
                      className={`min-h-[44px] rounded-xl border px-3 py-2 text-sm font-medium transition-colors ${
                        selected
                          ? 'border-[#627C9A] bg-[#E8EEF4] text-[#29332F] dark:border-[#829DB9] dark:bg-[#27313C] dark:text-[#ECE9E2]'
                          : 'border-[#E0DFD6] bg-white text-[#4F5A54] hover:bg-[#F5F4EE] dark:border-[#39403C] dark:bg-[#191C1A] dark:text-[#B9B4A9] dark:hover:bg-[#262B28]'
                      }`}
                    >
                      {s.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            <div>
              <span className="mb-2 block text-xs font-semibold text-[#4F5A54] dark:text-[#CFCBC1]">
                Avatar
              </span>
              <div className="flex flex-wrap gap-2.5">
                {AVATAR_OPTIONS.map((avatar) => {
                  const selected = draftProfile.avatarId === avatar.id;
                  return (
                    <button
                      key={avatar.id}
                      type="button"
                      onClick={() =>
                        setDraftProfile({ ...draftProfile, avatarId: avatar.id })
                      }
                      aria-label={`Select ${avatar.label} avatar`}
                      aria-pressed={selected}
                      className={`flex flex-col items-center gap-1 rounded-xl border p-2 transition-colors ${
                        selected
                          ? 'border-[#627C9A] bg-[#E8EEF4] dark:border-[#829DB9] dark:bg-[#27313C]'
                          : 'border-[#E0DFD6] bg-white hover:bg-[#F5F4EE] dark:border-[#39403C] dark:bg-[#191C1A] dark:hover:bg-[#262B28]'
                      }`}
                    >
                      <AvatarIcon avatarId={avatar.id} size="md" />
                      <span className="text-[10px] font-medium text-[#5B655F] dark:text-[#B9B4A9]">
                        {avatar.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="profile-name" className="mb-1 block text-xs font-semibold text-[#4F5A54] dark:text-[#CFCBC1]">
                  Display name
                </label>
                <input
                  id="profile-name"
                  type="text"
                  value={draftProfile.displayName}
                  onChange={(e) =>
                    setDraftProfile({ ...draftProfile, displayName: e.target.value })
                  }
                  placeholder="Alex"
                  className="w-full rounded-lg border border-[#D4D3C9] bg-white px-3 py-2 text-sm text-[#29332F] focus:border-[#627C9A] focus:outline-none dark:border-[#3E4541] dark:bg-[#191C1A] dark:text-[#ECE9E2]"
                />
              </div>
              <div>
                <label htmlFor="profile-class" className="mb-1 block text-xs font-semibold text-[#4F5A54] dark:text-[#CFCBC1]">
                  Class / Year
                </label>
                <input
                  id="profile-class"
                  type="text"
                  value={draftProfile.className}
                  onChange={(e) =>
                    setDraftProfile({ ...draftProfile, className: e.target.value })
                  }
                  placeholder="e.g., Grade 11"
                  className="w-full rounded-lg border border-[#D4D3C9] bg-white px-3 py-2 text-sm text-[#29332F] focus:border-[#627C9A] focus:outline-none dark:border-[#3E4541] dark:bg-[#191C1A] dark:text-[#ECE9E2]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="profile-age" className="mb-1 block text-xs font-semibold text-[#4F5A54] dark:text-[#CFCBC1]">
                  Age <span className="font-normal text-[#919890]">(optional)</span>
                </label>
                <input
                  id="profile-age"
                  type="number"
                  min="5"
                  max="120"
                  value={draftProfile.age}
                  onChange={(e) =>
                    setDraftProfile({ ...draftProfile, age: e.target.value })
                  }
                  placeholder="Optional"
                  className="w-full rounded-lg border border-[#D4D3C9] bg-white px-3 py-2 text-sm text-[#29332F] focus:border-[#627C9A] focus:outline-none dark:border-[#3E4541] dark:bg-[#191C1A] dark:text-[#ECE9E2]"
                />
              </div>
              <div>
                <label htmlFor="profile-gender" className="mb-1 block text-xs font-semibold text-[#4F5A54] dark:text-[#CFCBC1]">
                  Gender <span className="font-normal text-[#919890]">(optional)</span>
                </label>
                <select
                  id="profile-gender"
                  value={draftProfile.gender}
                  onChange={(e) =>
                    setDraftProfile({
                      ...draftProfile,
                      gender: e.target.value as GenderOption,
                    })
                  }
                  className="w-full rounded-lg border border-[#D4D3C9] bg-white px-3 py-2 text-sm text-[#29332F] focus:border-[#627C9A] focus:outline-none dark:border-[#3E4541] dark:bg-[#191C1A] dark:text-[#ECE9E2]"
                >
                  <option value="prefer-not-to-say">Prefer Not to Say</option>
                  <option value="female">Female</option>
                  <option value="male">Male</option>
                  <option value="non-binary">Non-binary</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>

            <div className="border-t border-[#E5E5DD] pt-4 dark:border-[#303632]">
              <h3 className="text-xs font-semibold text-[#4F5A54] dark:text-[#CFCBC1]">
                Data & Storage
              </h3>
              <p className="mt-1 text-xs text-[#69736D] dark:text-[#9E998F]">
                Reset or clear your locally saved study records at any time.
              </p>

              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmAction('restore')}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#E0DFD6] bg-white px-3 py-1.5 text-xs font-medium text-[#29332F] hover:bg-[#F0EFE7] dark:border-[#39403C] dark:bg-[#272C29] dark:text-[#ECE9E2] dark:hover:bg-[#313834]"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Restore default records</span>
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmAction('empty')}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#E0DFD6] bg-white px-3 py-1.5 text-xs font-medium text-[#29332F] hover:bg-[#F0EFE7] dark:border-[#39403C] dark:bg-[#272C29] dark:text-[#ECE9E2] dark:hover:bg-[#313834]"
                >
                  <span>Start with empty history</span>
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmAction('clear')}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#E2C9BE] bg-white px-3 py-1.5 text-xs font-medium text-[#8C5642] hover:bg-[#F9EFEA] dark:border-[#5D4339] dark:bg-[#272C29] dark:text-[#DFAC97] dark:hover:bg-[#312622]"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Clear all records</span>
                </button>
              </div>

              {confirmAction && (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E5CEC4] bg-[#F7ECE7] px-3 py-2.5 text-xs text-[#5B382A] dark:border-[#553F37] dark:bg-[#312622] dark:text-[#E8CEC2]">
                  <span>
                    {confirmAction === 'restore'
                      ? 'Replace current records with the default study records?'
                      : confirmAction === 'empty'
                        ? 'Clear all study entries and start fresh with default subjects?'
                        : 'Permanently delete all saved study entries?'}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmAction(null)}
                      className="rounded-md px-2.5 py-1 font-medium hover:bg-black/5 dark:hover:bg-white/10"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (confirmAction === 'restore') onRestoreDemoData();
                        else if (confirmAction === 'empty') onStartEmptyHistory();
                        else onClearAllRecords();
                        setConfirmAction(null);
                        onClose();
                      }}
                      className="rounded-md bg-[#A86D57] px-2.5 py-1 font-medium text-white hover:bg-[#935B46]"
                    >
                      Confirm
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-[#E5E5DD] pt-4 dark:border-[#303632]">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] rounded-lg border border-[#E0DFD6] bg-white px-4 py-2 text-sm font-medium text-[#4F5A54] hover:bg-[#F0EFE7] dark:border-[#39403C] dark:bg-[#272C29] dark:text-[#D1CCC1] dark:hover:bg-[#313834]"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="min-h-[40px] rounded-lg bg-[#56708E] px-5 py-2 text-sm font-medium text-white hover:bg-[#475F7B] dark:bg-[#6D88A6] dark:text-[#141716] dark:hover:bg-[#829DB9]"
          >
            Save Settings
          </button>
        </div>
      </form>
    </div>
  );
}
