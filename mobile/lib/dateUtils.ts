import { format, differenceInDays, parseISO } from 'date-fns';
import type { UrgencyLevel } from '../constants/theme';

export function daysUntilExpiry(expiryDateStr: string): number {
  const expiry = parseISO(expiryDateStr);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return differenceInDays(expiry, today);
}

export function formatExpiry(expiryDateStr: string): string {
  return format(parseISO(expiryDateStr), 'MMM d, yyyy');
}

export function urgencyLevel(days: number): UrgencyLevel {
  if (days < 0) return 'expired';
  if (days <= 3) return 'soon';
  return 'ok';
}

export function expiryLabel(days: number): string {
  if (days < 0) return `Expired ${Math.abs(days)}d ago`;
  if (days === 0) return 'Expires today';
  if (days === 1) return 'Expires tomorrow';
  return `Expires in ${days}d`;
}
