import { AVATAR_OPTIONS } from '../types/study';

interface AvatarIconProps {
  avatarId: string;
  size?: 'sm' | 'md' | 'lg';
}

export function AvatarIcon({ avatarId, size = 'md' }: AvatarIconProps) {
  const avatar = AVATAR_OPTIONS.find((a) => a.id === avatarId) ?? AVATAR_OPTIONS[0];
  const dims =
    size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-12 w-12' : 'h-10 w-10';

  return (
    <span
      className={`${dims} inline-flex shrink-0 items-center justify-center rounded-full border border-black/5 dark:border-white/10`}
      style={{ backgroundColor: avatar.bg, color: avatar.accent }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 36 36" className="h-[68%] w-[68%]" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        {avatar.motif === 'sunrise' && (
          <>
            <path d="M8 24h20" />
            <path d="M12 24a6 6 0 0 1 12 0" />
            <path d="M18 11v3" />
            <path d="M10.5 14.5l2 2" />
            <path d="M25.5 14.5l-2 2" />
          </>
        )}
        {avatar.motif === 'compass' && (
          <>
            <circle cx="18" cy="18" r="10" />
            <polygon points="22,14 19.5,19.5 14,22 16.5,16.5" fill="currentColor" opacity="0.85" />
          </>
        )}
        {avatar.motif === 'book' && (
          <>
            <path d="M8 11.5h7a3 3 0 0 1 3 3v11a2.5 2.5 0 0 0-2.5-2.5H8z" />
            <path d="M28 11.5h-7a3 3 0 0 0-3 3v11a2.5 2.5 0 0 1 2.5-2.5H28z" />
          </>
        )}
        {avatar.motif === 'star' && (
          <path d="M18 8l2.6 6.8L27.5 18l-6.9 3.2L18 28l-2.6-6.8L8.5 18l6.9-3.2L18 8z" fill="currentColor" fillOpacity="0.2" />
        )}
        {avatar.motif === 'leaf' && (
          <>
            <path d="M10 26c0-10 7-16 16-16 0 9-6 16-16 16z" fill="currentColor" fillOpacity="0.18" />
            <path d="M10 26l10-10" />
          </>
        )}
        {avatar.motif === 'waves' && (
          <>
            <path d="M7 15c2.5-3 5.5-3 8 0s5.5 3 8 0 3.5-2 6 0" />
            <path d="M7 22c2.5-3 5.5-3 8 0s5.5 3 8 0 3.5-2 6 0" />
          </>
        )}
      </svg>
    </span>
  );
}
