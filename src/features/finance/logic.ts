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
  const expenseRatio = periodIncome > 0 ? Math.round((periodExpense / periodIncome) * 100) : periodExpense > 0 ? 100 : 0;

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
