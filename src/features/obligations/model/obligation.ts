import { addDays, addMonths, endOfMonth, endOfWeek, format, startOfMonth, startOfWeek } from 'date-fns';
import { ObligationStatus } from '@/shared/domain/enums';
import type { BadgeTone } from '@/shared/ui/Badge';
import type { Obligation } from '../types';

/** ObligationConstants / validators in the API. */
export const OBLIGATION_TITLE_MAX = 200;
export const OBLIGATION_DESCRIPTION_MAX = 2_000;
export const OBLIGATION_NOTE_MAX = 1_000;
export const REMINDER_DAYS = { min: 0, max: 365, default: 7 } as const;

/** How urgent an obligation looks: done or dismissed, overdue, due within a week, or later. */
export type Urgency = 'closed' | 'overdue' | 'soon' | 'later';

export const urgencyOf = (obligation: Pick<Obligation, 'status' | 'isOverdue' | 'daysLeft'>): Urgency => {
  if (obligation.status !== ObligationStatus.Open) return 'closed';
  if (obligation.isOverdue) return 'overdue';
  return obligation.daysLeft <= 7 ? 'soon' : 'later';
};

const URGENCY_TONES: Record<Urgency, BadgeTone> = {
  closed: 'neutral',
  overdue: 'danger',
  soon: 'warning',
  later: 'info',
};

export const urgencyTone = (urgency: Urgency): BadgeTone => URGENCY_TONES[urgency];

/** yyyy-MM-dd of a local date, the format of DateOnly. */
export const toDateOnly = (date: Date) => format(date, 'yyyy-MM-dd');

/** The weeks (Monday first) that show a month, with the first and last day to ask the API for. */
export const monthGrid = (month: Date) => {
  const first = startOfWeek(startOfMonth(month), { weekStartsOn: 1 });
  const last = endOfWeek(endOfMonth(month), { weekStartsOn: 1 });
  const days: Date[] = [];
  for (let day = first; day <= last; day = addDays(day, 1)) days.push(day);
  return { days, from: toDateOnly(first), to: toDateOnly(last) };
};

export const shiftMonth = (month: Date, by: number) => startOfMonth(addMonths(month, by));

/** Obligations by their due date (yyyy-MM-dd). */
export const byDueDate = (obligations: readonly Obligation[]) => {
  const map = new Map<string, Obligation[]>();
  for (const obligation of obligations) {
    const key = obligation.dueDate.slice(0, 10);
    map.set(key, [...(map.get(key) ?? []), obligation]);
  }
  return map;
};

/** Mirrors ObligationConstants on the server. */
export const OFFSET_MAX = 3_650;
export const MAX_ASSIGNEES = 10;
export const EVIDENCE_ACCEPT = '.pdf,.docx,.png,.jpg,.jpeg';

export type OffsetDirection = 'before' | 'after';

/** A signed offset as the form shows it: an amount and whether it is before or after the contract date. */
export const splitOffset = (offset: number): { amount: number; direction: OffsetDirection } => ({
  amount: Math.abs(offset),
  direction: offset < 0 ? 'before' : 'after',
});

export const joinOffset = (amount: number, direction: OffsetDirection) =>
  direction === 'before' ? -amount : amount;
