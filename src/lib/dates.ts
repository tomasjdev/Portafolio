import type { Lang } from './i18n';

const MONTHS: Record<Lang, string[]> = {
  es: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
};

const OPEN_END: Record<Lang, string> = { es: 'Actualidad', en: 'Present' };

function formatMonth(value: string, lang: Lang): string {
  const [year, month] = value.split('-');
  return `${MONTHS[lang][Number(month) - 1]} ${year}`;
}

export function formatPeriod(start: string, end: string | undefined, lang: Lang): string {
  const from = formatMonth(start, lang);
  if (end === start) return from;
  return `${from} — ${end ? formatMonth(end, lang) : OPEN_END[lang]}`;
}
