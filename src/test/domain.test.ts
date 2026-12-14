import { describe, expect, it } from 'vitest';
import {
  buildAssetDonutData,
  calculateFinanceSummary,
  isDateInPeriod,
} from '@/features/finance/logic';
import {
  classifyAssignmentBucket,
  expandEventsForCalendar,
  groupAssignmentsByBucket,
} from '@/features/planner/logic';
import { computeRemainingSeconds, isPomodoroCompleted } from '@/features/pomodoro/logic';
import {
  calculateCityMetrics,
  canPlaceBuilding,
  evaluateChapterProgress,
  getActiveChapterDefinition,
} from '@/features/city/logic';
import type { ActivePomodoro, Assignment, CalendarEvent, CityState, SavingsGoal, Transaction } from '@/core/types';

describe('Finance Domain Logic', () => {
  it('computes totalAssets, availableMoney, and expenseRatio accurately without double-counting savings', () => {
    const txs: Transaction[] = [
      { id: '1', kind: 'income', amount: 5_000_000, categoryId: 'cat_income_salary', date: '2026-12-10', note: 'Lương', createdAt: '' },
      { id: '2', kind: 'expense', amount: 1_500_000, categoryId: 'cat_food', date: '2026-12-11', note: 'Ăn uống', createdAt: '' },
    ];
    const goals: SavingsGoal[] = [
      { id: 'g1', name: 'Quỹ dự phòng', targetAmount: 10_000_000, savedAmount: 1_000_000, targetDate: '2027-01-01', status: 'active', createdAt: '' },
    ];
    const summary = calculateFinanceSummary(2_000_000, txs, goals, 'month', new Date('2026-12-14T12:00:00'));

    expect(summary.totalAssets).toBe(5_500_000); // 2M + 5M - 1.5M
    expect(summary.totalSavings).toBe(1_000_000);
    expect(summary.availableMoney).toBe(4_500_000); // 5.5M - 1M
    expect(summary.expenseRatio).toBe(30); // 1.5M / 5M = 30%
  });

  it('handles zero and negative balance cleanly', () => {
    const txs: Transaction[] = [
      { id: '1', kind: 'expense', amount: 500_000, categoryId: 'cat_food', date: '2026-12-14', note: '', createdAt: '' },
    ];
    const summary = calculateFinanceSummary(0, txs, [], 'day', new Date('2026-12-14T12:00:00'));
    expect(summary.totalAssets).toBe(-500_000);
    expect(summary.availableMoney).toBe(-500_000);

    const slices = buildAssetDonutData(summary.availableMoney, summary.totalSavings);
    expect(slices[0].name).toBe('Chưa có số dư');
    expect(isDateInPeriod('2026-12-14', 'day', new Date('2026-12-14T08:00:00'))).toBe(true);
  });
});

describe('Planner & Assignment Tracker Logic', () => {
  it('classifies overdue, today, tomorrow, next_7_days, upcoming, and done assignments', () => {
    const now = new Date('2026-12-14T10:00:00');
    const make = (id: string, deadline: string, status: Assignment['status'] = 'todo'): Assignment => ({
      id,
      title: id,
      subject: 'CS',
      deadline,
      priority: 'medium',
      status,
      description: '',
      estimatedMinutes: 60,
      focusedMinutes: 0,
      createdAt: '',
    });

    const list = [
      make('a_overdue', '2026-12-14T09:00:00'),
      make('a_today', '2026-12-14T23:00:00'),
      make('a_tomorrow', '2026-12-15T18:00:00'),
      make('a_week', '2026-12-19T12:00:00'),
      make('a_later', '2026-12-30T12:00:00'),
      make('a_done', '2026-12-10T12:00:00', 'done'),
    ];

    expect(classifyAssignmentBucket(list[0], now)).toBe('overdue');
    expect(classifyAssignmentBucket(list[1], now)).toBe('today');
    expect(classifyAssignmentBucket(list[2], now)).toBe('tomorrow');
    expect(classifyAssignmentBucket(list[3], now)).toBe('next_7_days');
    expect(classifyAssignmentBucket(list[4], now)).toBe('upcoming');
    expect(classifyAssignmentBucket(list[5], now)).toBe('done');

    const grouped = groupAssignmentsByBucket(list, now);
    expect(grouped.overdue).toHaveLength(1);
    expect(grouped.done).toHaveLength(1);
  });

  it('expands recurring calendar events and projects assignment deadlines', () => {
    const events: CalendarEvent[] = [
      {
        id: 'ev1',
        title: 'Học thuật toán',
        start: '2026-12-01T08:00:00',
        end: '2026-12-01T09:00:00',
        allDay: false,
        category: 'Học tập',
        color: '#D4AF72',
        location: '',
        note: '',
        recurrence: 'weekly',
        reminderMinutes: 15,
      },
    ];
    const assignments: Assignment[] = [
      {
        id: 'as1',
        title: 'Nộp báo cáo',
        subject: 'SE',
        deadline: '2026-12-15T23:59',
        priority: 'high',
        status: 'todo',
        description: '',
        estimatedMinutes: 60,
        focusedMinutes: 0,
        createdAt: '',
      },
    ];

    const expanded = expandEventsForCalendar(
      events,
      assignments,
      new Date('2026-12-01T00:00:00'),
      new Date('2026-12-20T23:59:59'),
    );
    expect(expanded.filter((i) => i.extendedProps.kind === 'event').length).toBe(3); // Dec 1, 8, 15
    expect(expanded.some((i) => i.extendedProps.kind === 'assignment')).toBe(true);
  });
});

describe('Pomodoro Wall-Clock Engine', () => {
  it('computes accurate remaining seconds across pause and background elapsed time', () => {
    const startMs = 1_000_000;
    const session: ActivePomodoro = {
      sessionId: 's1',
      mode: 'focus',
      durationMinutes: 25,
      startedAtMs: startMs,
      accumulatedPausedMs: 0,
      pausedAtMs: null,
      status: 'running',
      linkedAssignmentId: null,
    };

    // After 10 minutes
    expect(computeRemainingSeconds(session, startMs + 10 * 60_000)).toBe(15 * 60);
    expect(isPomodoroCompleted(session, startMs + 25 * 60_000)).toBe(true);

    // Paused session freezes remaining seconds
    const paused: ActivePomodoro = {
      ...session,
      status: 'paused',
      pausedAtMs: startMs + 5 * 60_000,
    };
    expect(computeRemainingSeconds(paused, startMs + 40 * 60_000)).toBe(20 * 60);
  });
});

describe('Focus City Grid, Metrics & Chapter Progression', () => {
  it('prevents overlapping placement and evaluates Chapter 1 completion', () => {
    const city: CityState = {
      energy: 100,
      coins: 500,
      xp: 0,
      currentChapter: 1,
      completedChapters: [],
      buildings: [
        { id: 'b1', buildingType: 'machiya_house', gridX: 2, gridZ: 2, rotation: 0, level: 1, createdAt: '' },
        { id: 'b2', buildingType: 'road_tile', gridX: 3, gridZ: 2, rotation: 0, level: 1, createdAt: '' },
        { id: 'b3', buildingType: 'road_tile', gridX: 4, gridZ: 2, rotation: 0, level: 1, createdAt: '' },
        { id: 'b4', buildingType: 'sakura_tree', gridX: 5, gridZ: 2, rotation: 0, level: 1, createdAt: '' },
      ],
    };

    expect(canPlaceBuilding(city.buildings, 2, 2, 1, 1)).toBe(false);
    expect(canPlaceBuilding(city.buildings, 15, 15, 2, 2)).toBe(false);
    expect(canPlaceBuilding(city.buildings, 0, 0, 2, 2)).toBe(true);

    const metrics = calculateCityMetrics(city.buildings);
    expect(metrics.population).toBe(12);
    expect(metrics.infrastructure).toBe(9); // 1 + 4 + 4

    const ch1 = getActiveChapterDefinition(1);
    const evalRes = evaluateChapterProgress(city, ch1);
    expect(evalRes.allCompleted).toBe(true);
  });
});
