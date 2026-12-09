import type { UiKey } from './ui';

/** Home-page sections, in page order. `id` is the anchor; `key` is the ui label. */
export const sections = [
  { id: 'about', key: 'about', index: '01' },
  { id: 'experience', key: 'experience', index: '02' },
  { id: 'projects', key: 'projects', index: '03' },
  { id: 'games', key: 'games', index: '04' },
  { id: 'services', key: 'services', index: '05' },
] as const satisfies ReadonlyArray<{ id: string; key: UiKey; index: string }>;

export type SectionId = (typeof sections)[number]['id'];
