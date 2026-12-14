import type { SavingsGoal, Transaction } from '@/core/types';

export type FinancePeriod = 'day' | 'week' | 'month' | 'all';

export interface FinanceSummary {
  totalAssets: number;
  totalSavings: number;
  availableMoney: number;
  periodIncome: number;
  periodExpense: number;
  expenseRatio: number; // % of periodIncome spent
  allTimeIncome: number;
  allTimeExpense: number;
}

export function isDateInPeriod(dateStr: string, period: FinancePeriod, now = new Date()): boolean {
  if (period === 'all') return true;
  if (!dateStr) return false;
  const target = new Date(`${dateStr.slice(0, 10)}T00:00:00`);
  if (Number.isNaN(target.getTime())) return false;

  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  if (period === 'day') {
    return target.getTime() === today.getTime();
  }
  if (period === 'week') {
    const dayOfWeek = today.getDay() === 0 ? 7 : today.getDay(); // Mon=1 .. Sun=7
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - (dayOfWeek - 1));
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);
    return target >= startOfWeek && target <= endOfWeek;
  }
  if (period === 'month') {
    return target.getFullYear() === today.getFullYear() && target.getMonth() === today.getMonth();
  }
  return true;
}

export function calculateFinanceSummary(
  initialBalance: number,
  transactions: Transaction[],
  savingsGoals: SavingsGoal[],
  period: FinancePeriod,
  now = new Date(),
): FinanceSummary {
  let allTimeIncome = 0;
  let allTimeExpense = 0;
  let periodIncome = 0;
  let periodExpense = 0;

  for (const t of transactions) {
    if (t.kind === 'income') {
      allTimeIncome += t.amount;
      if (isDateInPeriod(t.date, period, now)) periodIncome += t.amount;
    } else {
      allTimeExpense += t.amount;
      if (isDateInPeriod(t.date, period, now)) periodExpense += t.amount;
    }
  }

  const totalAssets = initialBalance + allTimeIncome - allTimeExpense;
  const totalSavings = savingsGoals.reduce((sum, g) => sum + g.savedAmount, 0);
  const availableMoney = totalAssets - totalSavings;
  const expenseRatio =
    periodIncome > 0
      ? Math.round((periodExpense / periodIncome) * 100)
      : periodExpense > 0
        ? 100
        : 0;

  return {
    totalAssets,
    totalSavings,
    availableMoney,
    periodIncome,
    periodExpense,
    expenseRatio,
    allTimeIncome,
    allTimeExpense,
  };
}

export interface DonutSlice {
  name: string;
  value: number;
  color: string;
  pct: number;
}

export function buildAssetDonutData(availableMoney: number, totalSavings: number): DonutSlice[] {
  const safeAvail = Math.max(0, availableMoney);
  const safeSaving = Math.max(0, totalSavings);
  const total = safeAvail + safeSaving;

  if (total === 0) {
    return [{ name: 'Chưa có số dư', value: 1, color: '#3b404d', pct: 0 }];
  }

  const slices: DonutSlice[] = [];
  if (safeAvail > 0) {
    slices.push({
      name: 'Tiền khả dụng',
      value: safeAvail,
      color: '#43B581',
      pct: Math.round((safeAvail / total) * 100),
    });
  }
  if (safeSaving > 0) {
    slices.push({
      name: 'Tiền tiết kiệm',
      value: safeSaving,
      color: '#6495ED',
      pct: Math.round((safeSaving / total) * 100),
    });
  }
  return slices;
}

export interface MonthlyExpensePoint {
  monthKey: string; // 'YYYY-MM'
  label: string; // 'T12', 'T1', ...
  fullLabel: string; // 'Tháng 12/2026'
  expense: number;
  income: number;
  txCount: number;
  isCurrentMonth: boolean;
  isHighSpend: boolean;
  overThresholdPct: number;
}

export interface MonthlyExpenseSeries {
  points: MonthlyExpensePoint[];
  totalShownExpense: number;
  averageExpense: number;
  peakMonth: MonthlyExpensePoint | null;
  warningThreshold: number;
  isCustomThreshold: boolean;
  highSpendMonths: MonthlyExpensePoint[];
}

export function buildMonthlyExpenseSeries(
  transactions: Transaction[],
  monthsCount: 6 | 12,
  now = new Date(),
  customThreshold?: number | null,
): MonthlyExpenseSeries {
  const points: MonthlyExpensePoint[] = [];
  const byKey = new Map<string, MonthlyExpensePoint>();

  for (let offset = monthsCount - 1; offset >= 0; offset--) {
    const d = new Date(now.getFullYear(), now.getMonth() - offset, 1);
    const year = d.getFullYear();
    const monthNum = d.getMonth() + 1;
    const monthKey = `${year}-${String(monthNum).padStart(2, '0')}`;
    const point: MonthlyExpensePoint = {
      monthKey,
      label: `T${monthNum}`,
      fullLabel: `Tháng ${monthNum}/${year}`,
      expense: 0,
      income: 0,
      txCount: 0,
      isCurrentMonth: offset === 0,
      isHighSpend: false,
      overThresholdPct: 0,
    };
    points.push(point);
    byKey.set(monthKey, point);
  }

  for (const t of transactions) {
    if (!t.date || t.date.length < 7) continue;
    const monthKey = t.date.slice(0, 7);
    const bucket = byKey.get(monthKey);
    if (!bucket) continue;
    if (t.kind === 'expense') {
      bucket.expense += t.amount;
      bucket.txCount += 1;
    } else {
      bucket.income += t.amount;
    }
  }

  let totalShownExpense = 0;
  let activeCount = 0;
  let peakMonth: MonthlyExpensePoint | null = null;

  for (const p of points) {
    totalShownExpense += p.expense;
    if (p.expense > 0) activeCount += 1;
    if (p.expense > 0 && (!peakMonth || p.expense > peakMonth.expense)) {
      peakMonth = p;
    }
  }

  const averageExpense = points.length > 0 ? Math.round(totalShownExpense / points.length) : 0;
  const activeAvg = activeCount > 0 ? Math.round(totalShownExpense / activeCount) : 0;

  const hasCustom = typeof customThreshold === 'number' && customThreshold > 0;
  const warningThreshold = hasCustom
    ? Math.round(customThreshold)
    : activeCount >= 2
      ? Math.round(activeAvg * 1.35)
      : 0;

  const highSpendMonths: MonthlyExpensePoint[] = [];
  for (const p of points) {
    const exceeded =
      warningThreshold > 0 &&
      (hasCustom ? p.expense >= warningThreshold : p.expense > warningThreshold);
    if (exceeded) {
      p.isHighSpend = true;
      p.overThresholdPct = Math.round(((p.expense - warningThreshold) / warningThreshold) * 100);
      highSpendMonths.push(p);
    }
  }

  return {
    points,
    totalShownExpense,
    averageExpense,
    peakMonth,
    warningThreshold,
    isCustomThreshold: hasCustom,
    highSpendMonths,
  };
}
