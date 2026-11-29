export function formatDate(iso: string | null | undefined, locale = 'uk-UA'): string {
  if (!iso) return 'Дата не вказана';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Некоректна дата';
  return new Intl.DateTimeFormat(locale, { dateStyle: 'long' }).format(date);
}

export function formatRating(rating: number | null | undefined): string {
  if (rating === null || rating === undefined || Number.isNaN(rating)) return '0.0 / 10';
  return `${rating.toFixed(1)} / 10`;
}

export function formatHours(hours: number): string {
  return `${new Intl.NumberFormat('uk-UA').format(hours)} год.`;
}

export function truncateText(text: string, maxLength = 120): string {
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength).trimEnd()}...`;
}
