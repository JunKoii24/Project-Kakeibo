import type { Assignment, CalendarEvent } from '@/core/types';

export type AssignmentBucket =
  | 'overdue'
  | 'today'
  | 'tomorrow'
  | 'next_7_days'
  | 'upcoming'
  | 'done';

export const BUCKET_META: Record<AssignmentBucket, { label: string; tone: 'expense' | 'gold' | 'saving' | 'neutral' | 'income' }> = {
  overdue: { label: 'Quá hạn', tone: 'expense' },
  today: { label: 'Đến hạn hôm nay', tone: 'gold' },
  tomorrow: { label: 'Đến hạn ngày mai', tone: 'saving' },
  next_7_days: { label: 'Trong 7 ngày tới', tone: 'neutral' },
  upcoming: { label: 'Sắp tới', tone: 'neutral' },
  done: { label: 'Đã hoàn thành', tone: 'income' },
};

export function classifyAssignmentBucket(assignment: Assignment, now = new Date()): AssignmentBucket {
  if (assignment.status === 'done') return 'done';

  const deadlineDate = new Date(assignment.deadline);
  if (Number.isNaN(deadlineDate.getTime())) return 'upcoming';

  const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startDeadlineDay = new Date(
    deadlineDate.getFullYear(),
    deadlineDate.getMonth(),
    deadlineDate.getDate(),
  );

  // If exact time passed on today or earlier day, mark overdue
  if (deadlineDate.getTime() < now.getTime()) return 'overdue';

  const diffDays = Math.round(
    (startDeadlineDay.getTime() - startToday.getTime()) / (1000 * 60 * 60 * 24),
  );

  if (diffDays <= 0) return 'today';
  if (diffDays === 1) return 'tomorrow';
  if (diffDays <= 7) return 'next_7_days';
  return 'upcoming';
}

export function groupAssignmentsByBucket(
  assignments: Assignment[],
  now = new Date(),
): Record<AssignmentBucket, Assignment[]> {
  const groups: Record<AssignmentBucket, Assignment[]> = {
    overdue: [],
    today: [],
    tomorrow: [],
    next_7_days: [],
    upcoming: [],
    done: [],
  };

  for (const item of assignments) {
    groups[classifyAssignmentBucket(item, now)].push(item);
  }
  return groups;
}

export interface ExpandedCalendarItem {
  id: string;
  sourceEventId?: string;
  assignmentId?: string;
  title: string;
  start: string;
  end?: string;
  allDay: boolean;
  backgroundColor: string;
  borderColor: string;
  textColor?: string;
  editable: boolean;
  extendedProps: {
    kind: 'event' | 'assignment';
    location?: string;
    note?: string;
    category?: string;
  };
}

export function expandEventsForCalendar(
  events: CalendarEvent[],
  assignments: Assignment[],
  rangeStart = new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1),
  rangeEnd = new Date(new Date().getFullYear(), new Date().getMonth() + 2, 0),
): ExpandedCalendarItem[] {
  const items: ExpandedCalendarItem[] = [];

  for (const ev of events) {
    const baseStart = new Date(ev.start);
    const baseEnd = ev.end ? new Date(ev.end) : new Date(baseStart.getTime() + 3600_000);
    const durationMs = Math.max(15 * 60_000, baseEnd.getTime() - baseStart.getTime());

    if (ev.recurrence === 'none' || Number.isNaN(baseStart.getTime())) {
      items.push({
        id: ev.id,
        sourceEventId: ev.id,
        title: ev.title,
        start: ev.start,
        end: ev.end || undefined,
        allDay: ev.allDay,
        backgroundColor: ev.color || '#D4AF72',
        borderColor: ev.color || '#D4AF72',
        textColor: '#111318',
        editable: true,
        extendedProps: { kind: 'event', location: ev.location, note: ev.note, category: ev.category },
      });
      continue;
    }

    // Expand recurring events cleanly inside visible window (cap 90 occurrences for safety)
    let cursor = new Date(baseStart);
    let count = 0;
    while (cursor <= rangeEnd && count < 90) {
      if (cursor >= rangeStart) {
        const occEnd = new Date(cursor.getTime() + durationMs);
        items.push({
          id: `${ev.id}::${cursor.toISOString()}`,
          sourceEventId: ev.id,
          title: ev.title,
          start: cursor.toISOString(),
          end: occEnd.toISOString(),
          allDay: ev.allDay,
          backgroundColor: ev.color || '#D4AF72',
          borderColor: ev.color || '#D4AF72',
          textColor: '#111318',
          editable: count === 0,
          extendedProps: { kind: 'event', location: ev.location, note: ev.note, category: ev.category },
        });
      }
      count++;
      if (ev.recurrence === 'daily') cursor.setDate(cursor.getDate() + 1);
      else if (ev.recurrence === 'weekly') cursor.setDate(cursor.getDate() + 7);
      else if (ev.recurrence === 'monthly') cursor.setMonth(cursor.getMonth() + 1);
      else break;
    }
  }

  for (const a of assignments) {
    if (!a.deadline) continue;
    const isDone = a.status === 'done';
    const color = isDone ? '#43B581' : a.priority === 'high' ? '#E57373' : '#6495ED';
    items.push({
      id: `assignment::${a.id}`,
      assignmentId: a.id,
      title: `[Bài tập] ${a.title}`,
      start: a.deadline,
      allDay: false,
      backgroundColor: color,
      borderColor: color,
      textColor: '#ffffff',
      editable: false,
      extendedProps: {
        kind: 'assignment',
        note: a.description,
        category: a.subject,
      },
    });
  }

  return items;
}
