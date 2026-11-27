export function formatEuro(value: number): string {
  return new Intl.NumberFormat('pt-PT', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  }).format(Number.isFinite(value) ? value : 0);
}

export function formatKm(value: number): string {
  const num = new Intl.NumberFormat('pt-PT', {
    maximumFractionDigits: 0,
  }).format(Number.isFinite(value) ? value : 0);
  return `${num} km`;
}

export function formatDatePt(timestampMs: number): string {
  return new Intl.DateTimeFormat('pt-PT', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(timestampMs));
}
