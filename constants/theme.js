export const colors = {
  bg: '#F4F3F8',
  white: '#FFFFFF',
  ink: '#1C1B2E',
  inkSoft: '#5C5A72',
  muted: '#9B98B0',
  line: '#E8E6F0',
  purple: '#8B7CFF',
  purpleSoft: '#EDE9FF',
  purpleDeep: '#6C5CE7',
  mint: '#C8F5E4',
  mintText: '#1F7A5C',
  peach: '#FFE1C7',
  peachText: '#C56A2B',
  lilac: '#E4D9FF',
  lilacText: '#6B4FD6',
  nav: '#1F1E2E',
  danger: '#E05B5B',
  success: '#2F9E6B',
};

export const daysOfWeek = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

export const dayShort = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const priorities = ['Low', 'Medium', 'High'];

export const SCHEMA_VERSION = 1;

export const priorityMeta = {
  High: { label: 'In progress', bg: colors.peach, text: colors.peachText },
  Medium: { label: 'To do', bg: colors.lilac, text: colors.lilacText },
  Low: { label: 'To do', bg: colors.purpleSoft, text: colors.purpleDeep },
  Done: { label: 'Done', bg: colors.mint, text: colors.mintText },
};
