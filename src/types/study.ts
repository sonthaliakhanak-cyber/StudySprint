export type RoutePage =
  | 'dashboard'
  | 'ai-coach'
  | 'entries'
  | 'calendar'
  | 'analytics'
  | 'subjects'
  | 'weakest'
  | 'strongest';

export type ThemeMode = 'light' | 'dark' | 'system';

export type FontFamilyOption = 'plus-jakarta' | 'dm-sans' | 'lora' | 'system';

export type TextSizeOption = 'small' | 'medium' | 'large';

export type GenderOption = 'prefer-not-to-say' | 'female' | 'male' | 'non-binary' | 'other';

export interface Subject {
  id: string;
  name: string;
  color: string;
  archived: boolean;
  createdAt: string; // YYYY-MM-DD
}

export interface StudyEntry {
  id: string;
  date: string; // YYYY-MM-DD (local calendar date)
  startTime: string; // HH:mm (24h)
  endTime: string; // HH:mm (24h)
  subjectId: string;
  durationMinutes: number;
  confidence: 1 | 2 | 3 | 4 | 5;
  createdAt: number; // epoch ms for tie-breaking sort
}

export interface EntryFormInput {
  date: string;
  startTime: string;
  endTime: string;
  subjectId: string;
  confidence: number | null;
}

export interface ProfileSettings {
  displayName: string;
  className: string;
  age: string;
  gender: GenderOption;
  avatarId: string;
}

export interface AppearanceSettings {
  theme: ThemeMode;
  fontFamily: FontFamilyOption;
  textSize: TextSizeOption;
}

export interface ExamSettings {
  name: string;
  dateTime: string; // YYYY-MM-DDTHH:mm (local)
}

export interface StudySprintState {
  version: number;
  subjects: Subject[];
  entries: StudyEntry[];
  weeklyTargetHours: number;
  profile: ProfileSettings;
  appearance: AppearanceSettings;
  exam: ExamSettings | null;
  isDemoData: boolean;
}

export interface EntryFilters {
  search: string;
  subjectId: string; // '' = all
  dateFrom: string; // YYYY-MM-DD or ''
  dateTo: string; // YYYY-MM-DD or ''
  durationRange: 'all' | 'short' | 'medium' | 'long'; // <30, 30-60, >60
}

export interface ConfidenceOption {
  value: 1 | 2 | 3 | 4 | 5;
  emoji: string;
  label: string;
  shortLabel: string;
}

export const CONFIDENCE_OPTIONS: ConfidenceOption[] = [
  { value: 1, emoji: '😟', label: 'Not confident', shortLabel: 'Low' },
  { value: 2, emoji: '🙁', label: 'Need more practice', shortLabel: 'Developing' },
  { value: 3, emoji: '😐', label: 'Average', shortLabel: 'Average' },
  { value: 4, emoji: '🙂', label: 'Confident', shortLabel: 'Confident' },
  { value: 5, emoji: '🤩', label: 'Very confident', shortLabel: 'Strong' },
];

export const SUBJECT_COLORS = [
  { name: 'Dusty Blue', hex: '#627C9A' },
  { name: 'Sage Green', hex: '#91A78F' },
  { name: 'Soft Teal', hex: '#81A8A0' },
  { name: 'Dusty Lavender', hex: '#A49ABB' },
  { name: 'Muted Terracotta', hex: '#C78E78' },
  { name: 'Antique Gold', hex: '#C5A66D' },
  { name: 'Slate Blue', hex: '#758A99' },
  { name: 'Moss', hex: '#7D9177' },
  { name: 'Rose Clay', hex: '#B98C88' },
  { name: 'Warm Taupe', hex: '#9C8F7E' },
];

export interface AvatarOption {
  id: string;
  label: string;
  bg: string;
  accent: string;
  initials: string;
  motif: 'sunrise' | 'compass' | 'book' | 'star' | 'leaf' | 'waves';
}

export const AVATAR_OPTIONS: AvatarOption[] = [
  { id: 'sunrise', label: 'Horizon', bg: '#E6ECF1', accent: '#4F6885', initials: 'A', motif: 'sunrise' },
  { id: 'compass', label: 'Compass', bg: '#E3ECEA', accent: '#4C746C', initials: 'B', motif: 'compass' },
  { id: 'book', label: 'Folio', bg: '#F4EDE0', accent: '#8F7039', initials: 'C', motif: 'book' },
  { id: 'star', label: 'North Star', bg: '#EEEBF5', accent: '#6F638A', initials: 'D', motif: 'star' },
  { id: 'leaf', label: 'Botanical', bg: '#E8EDE5', accent: '#5D765B', initials: 'E', motif: 'leaf' },
  { id: 'waves', label: 'Clay', bg: '#F4E8E3', accent: '#9A624D', initials: 'F', motif: 'waves' },
];

export interface VerifiedQuote {
  text: string;
  author: string;
  source: string;
}

export const VERIFIED_QUOTES: VerifiedQuote[] = [
  {
    text: 'An investment in knowledge pays the best interest.',
    author: 'Benjamin Franklin',
    source: 'The Way to Wealth (1758)',
  },
  {
    text: 'Learning is not attained by chance, it must be sought for with ardor and attended to with diligence.',
    author: 'Abigail Adams',
    source: 'Letter to John Quincy Adams (May 8, 1780)',
  },
  {
    text: 'Reading maketh a full man; conference a ready man; and writing an exact man.',
    author: 'Francis Bacon',
    source: 'Essays: Of Studies (1625)',
  },
  {
    text: 'It is not enough to have a good mind; the main thing is to use it well.',
    author: 'René Descartes',
    source: 'Discourse on the Method (1637)',
  },
  {
    text: 'Well begun is half done.',
    author: 'Aristotle',
    source: 'Politics, Book V (4th century BCE)',
  },
  {
    text: 'He who learns but does not think, is lost! He who thinks but does not learn is in great danger.',
    author: 'Confucius',
    source: 'Analects 2.15 (trans. James Legge, 1861)',
  },
  {
    text: 'Diligence is the mother of good fortune.',
    author: 'Miguel de Cervantes',
    source: 'Don Quixote, Part II, Ch. 43 (1615)',
  },
];

export interface BadgeMilestone {
  days: number;
  id: string;
  title: string;
  requirement: string;
  description: string;
}

export const BADGE_MILESTONES: BadgeMilestone[] = [
  {
    days: 1,
    id: 'streak-1',
    title: 'First Step',
    requirement: 'Study on 1 calendar day',
    description: 'Every strong study habit begins with a single logged session.',
  },
  {
    days: 3,
    id: 'streak-3',
    title: 'Momentum Builder',
    requirement: 'Study on 3 consecutive days',
    description: 'Three steady days in a row show real commitment to your routine.',
  },
  {
    days: 7,
    id: 'streak-7',
    title: 'Full Week',
    requirement: 'Study on 7 consecutive days',
    description: 'A complete week of daily practice builds lasting recall.',
  },
  {
    days: 14,
    id: 'streak-14',
    title: 'Fortnight Focus',
    requirement: 'Study on 14 consecutive days',
    description: 'Two uninterrupted weeks of consistent learning and progress.',
  },
  {
    days: 30,
    id: 'streak-30',
    title: 'Monthly Rhythm',
    requirement: 'Study on 30 consecutive days',
    description: 'A full month of showing up day after day for your goals.',
  },
  {
    days: 60,
    id: 'streak-60',
    title: 'Steady Scholar',
    requirement: 'Study on 60 consecutive days',
    description: 'Two months of remarkable consistency and disciplined study.',
  },
];

export interface SubjectInactivityAlert {
  subjectId: string;
  subjectName: string;
  subjectColor: string;
  type: 'inactive' | 'never_studied';
  daysSinceLastStudy: number | null;
  lastStudyDate: string | null;
  message: string;
}

export interface WeeklyGoalAlert {
  achieved: boolean;
  weeklyHours: number;
  weeklyTargetHours: number;
  remainingHours: number;
  message: string;
}

export interface WeeklyProgressData {
  weeklyMinutes: number;
  weeklyHours: number;
  weeklyTargetHours: number;
  rawPercentage: number;
  cappedPercentage: number;
  remainingHours: number;
  exceededHours: number;
  achieved: boolean;
}

export interface SubjectConfidenceRanking {
  subjectId: string;
  subjectName: string;
  subjectColor: string;
  archived: boolean;
  averageConfidence: number;
  sessionCount: number;
  totalMinutes: number;
  rank: number;
  isTied: boolean;
}

export interface BadgeStatus extends BadgeMilestone {
  unlocked: boolean;
  progressDays: number;
}

export interface StreakData {
  currentStreak: number;
  longestStreak: number;
  studiedToday: boolean;
  activeDateCount: number;
  badges: BadgeStatus[];
}

export interface CoachRecommendation {
  id: string;
  category: 'confidence' | 'balance' | 'inactivity' | 'goal' | 'consistency';
  priority: 'high' | 'medium' | 'positive';
  title: string;
  suggestion: string;
  evidence: string;
  relatedSubjectId?: string;
}

export interface SevenDayRow {
  date: string;
  shortLabel: string;
  dayName: string;
  totalHours: number;
  [key: string]: string | number;
}

export interface SevenDaySubjectTotal {
  subjectId: string;
  subjectName: string;
  subjectColor: string;
  totalMinutes: number;
  totalHours: number;
}
