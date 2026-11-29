export const STATUSES = ['Playing', 'Completed', 'Planned', 'Dropped'] as const;

export const GENRES = [
  'Action',
  'Adventure',
  'RPG',
  'Shooter',
  'Strategy',
  'Simulation',
  'Sports',
  'Racing',
  'Puzzle',
  'Horror',
  'Platformer',
  'Fighting',
  'Other',
] as const;

export const PLATFORMS = [
  'PC',
  'PlayStation 5',
  'PlayStation 4',
  'Xbox Series X/S',
  'Xbox One',
  'Nintendo Switch',
  'Mobile',
  'Other',
] as const;

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Recently added' },
  { value: 'oldest', label: 'Oldest added' },
  { value: 'title_asc', label: 'Title A-Z' },
  { value: 'title_desc', label: 'Title Z-A' },
  { value: 'rating_desc', label: 'Highest rated' },
  { value: 'year_desc', label: 'Newest release' },
  { value: 'year_asc', label: 'Oldest release' },
] as const;
