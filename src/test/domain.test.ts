import { describe, expect, it } from 'vitest';
import {
  buildAssetDonutData,
  buildMonthlyExpenseSeries,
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

  it('builds 6M/12M monthly expense series across year boundaries and sums only displayed columns', () => {
    const now = new Date('2026-02-14T12:00:00');
    const txs: Transaction[] = [
      { id: 'old', kind: 'expense', amount: 9_000_000, categoryId: 'cat_food', date: '2025-05-01', note: 'Ngoài khung 6T', createdAt: '' },
      { id: 'inc', kind: 'income', amount: 5_000_000, categoryId: 'cat_income_salary', date: '2025-12-10', note: 'Thu không tính chi', createdAt: '' },
      { id: 'e1', kind: 'expense', amount: 1_200_000, categoryId: 'cat_food', date: '2025-11-15', note: '', createdAt: '' },
      { id: 'e2', kind: 'expense', amount: 2_500_000, categoryId: 'cat_shopping', date: '2025-12-20', note: '', createdAt: '' },
      { id: 'e3', kind: 'expense', amount: 800_000, categoryId: 'cat_living', date: '2026-02-03', note: '', createdAt: '' },
    ];

    const series6 = buildMonthlyExpenseSeries(txs, 6, now);
    expect(series6.points).toHaveLength(6);
    expect(series6.points[0].monthKey).toBe('2025-09');
    expect(series6.points[5].monthKey).toBe('2026-02');
    expect(series6.points[5].isCurrentMonth).toBe(true);
    expect(series6.totalShownExpense).toBe(4_500_000); // excludes 2025-05 and income
    expect(series6.averageExpense).toBe(750_000);
    expect(series6.peakMonth?.monthKey).toBe('2025-12');

    const series12 = buildMonthlyExpenseSeries(txs, 12, now);
    expect(series12.points).toHaveLength(12);
    expect(series12.totalShownExpense).toBe(13_500_000); // includes 2025-05

    // Auto threshold: active months in 6M = [1.2M, 2.5M, 0.8M], activeAvg = 1.5M, threshold = 2.025M
    expect(series6.warningThreshold).toBe(2_025_000);
    expect(series6.highSpendMonths.map((m) => m.monthKey)).toEqual(['2025-12']);
    expect(series6.points.find((p) => p.monthKey === '2025-12')?.isHighSpend).toBe(true);
    expect(series6.points.find((p) => p.monthKey === '2025-11')?.isHighSpend).toBe(false);

    // Custom threshold override flags >= 1.000.000
    const customSeries = buildMonthlyExpenseSeries(txs, 6, now, 1_000_000);
    expect(customSeries.isCustomThreshold).toBe(true);
    expect(customSeries.highSpendMonths.map((m) => m.monthKey)).toEqual(['2025-11', '2025-12']);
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
