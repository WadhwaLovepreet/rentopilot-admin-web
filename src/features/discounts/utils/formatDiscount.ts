import type { MasterDiscount } from '../types/discount.types';

export const formatPaise = (paise: number | null | undefined) => {
  if (paise == null) return '—';
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(paise / 100);
};

export const formatPercentage = (basisPoints: number | null | undefined) => {
  if (basisPoints == null) return '—';
  return `${(basisPoints / 100).toFixed(2)}%`;
};

export const formatDiscountValue = (discount: Pick<MasterDiscount, 'discountType' | 'percentageBasisPoints' | 'fixedAmountPaise'>) => {
  if (discount.discountType === 'PERCENTAGE') return formatPercentage(discount.percentageBasisPoints);
  return formatPaise(discount.fixedAmountPaise);
};

export const formatApplicationMode = (mode: string) =>
  mode === 'AUTOMATIC' ? 'Automatic' : mode === 'MANUAL_ASSIGNMENT' ? 'Manual' : mode.replace(/_/g, ' ');

export const formatDurationType = (duration: string, recurrenceCount?: number | null) => {
  if (duration === 'LIMITED_CYCLES' && recurrenceCount) return `${recurrenceCount} cycles`;
  return duration.replace(/_/g, ' ');
};

export const toDatetimeLocal = (iso: string | null | undefined) => {
  if (!iso) return '';
  const date = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

export const fromDatetimeLocal = (value: string) => (value ? new Date(value).toISOString() : null);
