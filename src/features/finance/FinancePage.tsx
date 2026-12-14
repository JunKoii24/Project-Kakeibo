import React, { useMemo, useState } from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  FilterX,
  Pencil,
  PiggyBank,
  Plus,
  Search,
  Trash2,
  Wallet,
} from 'lucide-react';
import { Badge, Button, Input, Modal, Panel, ProgressBar, Select } from '@/design-system/components';
import {
  AnimatedNumber,
  SegmentedControl,
  bentoContainerVariants,
  bentoItemVariants,
} from '@/design-system/motion';
import { formatDateVi, formatVND, todayISO } from '@/core/format';
import { buildAssetDonutData, calculateFinanceSummary, type FinancePeriod } from './logic';
import { MonthlyExpenseChart } from './MonthlyExpenseChart';
import type { Category, SavingsGoal, Transaction, TransactionInput } from '@/core/types';
import { useAppStore } from '@/core/store';

const PERIOD_LABELS: { id: FinancePeriod; label: string }[] = [
  { id: 'day', label: 'Hôm nay' },
  { id: 'week', label: 'Tuần này' },
  { id: 'month', label: 'Tháng này' },
  { id: 'all', label: 'Tất cả' },
];

export const FinancePage: React.FC = () => {
  const {
    settings,
    categories,
    transactions,
    savingsGoals,
    createTransaction,
    updateTransaction,
    deleteTransaction,
    createSavingsGoal,
    updateSavingsGoal,
    deleteSavingsGoal,
    depositSavings,
    withdrawSavings,
    completeSavingsGoal,
  } = useAppStore();

  const shouldReduceMotion = useReducedMotion();
  const [period, setPeriod] = useState<FinancePeriod>('month');
  const [chartMonthsCount, setChartMonthsCount] = useState<6 | 12>(6);
  const [selectedMonthKey, setSelectedMonthKey] = useState<string | null>(null);

  // Quick Entry state
  const [kind, setKind] = useState<'expense' | 'income'>('expense');
  const [amountInput, setAmountInput] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [date, setDate] = useState(todayISO());
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Filter / search transactions
  const [search, setSearch] = useState('');
  const [filterKind, setFilterKind] = useState<'all' | 'income' | 'expense'>('all');
  const [filterCategory, setFilterCategory] = useState('all');

  // Edit transaction modal
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [editTxForm, setEditTxForm] = useState<TransactionInput | null>(null);

  // Savings goal modals
  const [goalModalOpen, setGoalModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<SavingsGoal | null>(null);
  const [goalName, setGoalName] = useState('');
  const [goalTarget, setGoalTarget] = useState('');
  const [goalDate, setGoalDate] = useState('');

  const [transferGoal, setTransferGoal] = useState<{ goal: SavingsGoal; mode: 'deposit' | 'withdraw' } | null>(null);
  const [transferAmount, setTransferAmount] = useState('');

  const summary = useMemo(
    () => calculateFinanceSummary(settings.initialBalance, transactions, savingsGoals, period),
    [settings.initialBalance, transactions, savingsGoals, period],
  );

  const donutSlices = useMemo(
    () => buildAssetDonutData(summary.availableMoney, summary.totalSavings),
    [summary.availableMoney, summary.totalSavings],
  );

  const filteredCategories = useMemo(
    () => categories.filter((c) => c.kind === kind),
    [categories, kind],
  );

  const activeCategoryId = useMemo(() => {
    if (filteredCategories.some((c) => c.id === categoryId)) return categoryId;
    return filteredCategories[0]?.id ?? '';
  }, [filteredCategories, categoryId]);

  const categoryMap = useMemo(() => {
    const m = new Map<string, Category>();
    for (const c of categories) m.set(c.id, c);
    return m;
  }, [categories]);

  const filteredTransactions = useMemo(() => {
    const q = search.trim().toLowerCase();
    return transactions.filter((t) => {
      if (selectedMonthKey && !t.date.startsWith(selectedMonthKey)) return false;
      if (filterKind !== 'all' && t.kind !== filterKind) return false;
      if (filterCategory !== 'all' && t.categoryId !== filterCategory) return false;
      if (q) {
        const catName = categoryMap.get(t.categoryId)?.name.toLowerCase() ?? '';
        if (!t.note.toLowerCase().includes(q) && !catName.includes(q)) return false;
      }
      return true;
    });
  }, [transactions, selectedMonthKey, filterKind, filterCategory, search, categoryMap]);

  const handleQuickSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(amountInput.replace(/[^0-9]/g, ''));
    if (!numeric || numeric <= 0 || !activeCategoryId) return;
    setSubmitting(true);
    try {
      await createTransaction({
        kind,
        amount: numeric,
        categoryId: activeCategoryId,
        date,
        note: note.trim(),
      });
      setAmountInput('');
      setNote('');
    } finally {
      setSubmitting(false);
    }
  };

  const openGoalModal = (goal?: SavingsGoal) => {
    if (goal) {
      setEditingGoal(goal);
      setGoalName(goal.name);
      setGoalTarget(String(goal.targetAmount));
      setGoalDate(goal.targetDate);
    } else {
      setEditingGoal(null);
      setGoalName('');
      setGoalTarget('');
      setGoalDate(todayISO());
    }
    setGoalModalOpen(true);
  };

  const handleSaveGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    const target = Number(goalTarget.replace(/[^0-9]/g, ''));
    if (!goalName.trim() || !target || target <= 0) return;
    if (editingGoal) {
      await updateSavingsGoal(editingGoal.id, {
        name: goalName.trim(),
        targetAmount: target,
        targetDate: goalDate,
      });
    } else {
      await createSavingsGoal({
        name: goalName.trim(),
        targetAmount: target,
        targetDate: goalDate,
      });
    }
    setGoalModalOpen(false);
  };

  const handleTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!transferGoal) return;
    const amt = Number(transferAmount.replace(/[^0-9]/g, ''));
    if (!amt || amt <= 0) return;
    if (transferGoal.mode === 'deposit') {
      await depositSavings(transferGoal.goal.id, amt);
    } else {
      await withdrawSavings(transferGoal.goal.id, amt);
    }
    setTransferGoal(null);
    setTransferAmount('');
  };

  return (
    <motion.div
      variants={shouldReduceMotion ? undefined : bentoContainerVariants}
      initial={shouldReduceMotion ? false : 'hidden'}
      animate="visible"
      className="space-y-6"
    >
      {/* Header */}
      <motion.div
        variants={shouldReduceMotion ? undefined : bentoItemVariants}
        className="flex flex-wrap items-center justify-between gap-3"
      >
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Tài chính Kakeibo</h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Tổng quan tài sản, xu hướng chi tiêu từng tháng và mục tiêu tiết kiệm
          </p>
        </div>

        <SegmentedControl
          layoutId="finance-period-tab"
          options={PERIOD_LABELS}
          value={period}
          onChange={setPeriod}
        />
      </motion.div>

      {/* Bento Row 1: Tổng tiền & KPI */}
      <motion.div
        variants={shouldReduceMotion ? undefined : bentoItemVariants}
        className="grid grid-cols-1 lg:grid-cols-12 gap-5"
      >
        <Panel interactive className="lg:col-span-5 flex flex-col items-center justify-center">
          <div className="w-full flex items-center justify-between mb-2">
            <span className="text-sm font-medium flex items-center gap-2">
              <Wallet className="w-4 h-4 text-gold" /> Phân bổ tài sản
            </span>
            <Badge tone={summary.totalAssets < 0 ? 'expense' : 'gold'}>
              {summary.totalAssets < 0 ? 'Âm số dư' : 'Cân đối'}
            </Badge>
          </div>

          <div className="relative w-full h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={donutSlices}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={62}
                  outerRadius={88}
                  paddingAngle={donutSlices.length > 1 ? 3 : 0}
                  stroke="none"
                  isAnimationActive={!shouldReduceMotion}
                >
                  {donutSlices.map((s) => (
                    <Cell key={s.name} fill={s.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: number) =>
                    summary.totalAssets <= 0 && summary.totalSavings === 0
                      ? formatVND(0)
                      : formatVND(value)
                  }
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-4">
              <span className="text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">
                Tổng tài sản
              </span>
              <span
                className={`text-lg font-bold font-mono mt-0.5 ${
                  summary.totalAssets < 0 ? 'text-expense' : ''
                }`}
              >
                <AnimatedNumber value={summary.totalAssets} format={formatVND} />
              </span>
            </div>
          </div>

          <div className="w-full grid grid-cols-2 gap-3 pt-2 border-t border-[var(--border-color)] text-xs">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-[var(--text-secondary)]">
                <span className="w-2.5 h-2.5 rounded-full bg-income" />
                Khả dụng
              </span>
              <span className="font-mono font-semibold tabular-nums">
                {formatVND(summary.availableMoney)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-[var(--text-secondary)]">
                <span className="w-2.5 h-2.5 rounded-full bg-saving" />
                Tiết kiệm
              </span>
              <span className="font-mono font-semibold tabular-nums">
                {formatVND(summary.totalSavings)}
              </span>
            </div>
          </div>
        </Panel>

        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Panel interactive className="flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
              <span>Tổng thu (kỳ chọn)</span>
              <ArrowDownLeft className="w-4 h-4 text-income" />
            </div>
            <div className="text-2xl font-bold font-mono text-income mt-3">
              +<AnimatedNumber value={summary.periodIncome} format={formatVND} />
            </div>
            <div className="text-[11px] text-[var(--text-secondary)] mt-2 tabular-nums">
              Toàn thời gian: {formatVND(summary.allTimeIncome)}
            </div>
          </Panel>

          <Panel interactive className="flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
              <span>Tổng chi (kỳ chọn)</span>
              <ArrowUpRight className="w-4 h-4 text-expense" />
            </div>
            <div className="text-2xl font-bold font-mono text-expense mt-3">
              -<AnimatedNumber value={summary.periodExpense} format={formatVND} />
            </div>
            <div className="text-[11px] text-[var(--text-secondary)] mt-2 tabular-nums">
              Toàn thời gian: {formatVND(summary.allTimeExpense)}
            </div>
          </Panel>

          <Panel interactive className="sm:col-span-2 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium">Tỷ lệ chi tiêu / thu nhập</div>
                <div className="text-xs text-[var(--text-secondary)]">
                  Số dư ban đầu: {formatVND(settings.initialBalance)} · Chuyển tiết kiệm không tính là chi tiêu
                </div>
              </div>
              <span
                className={`text-lg font-mono font-semibold tabular-nums ${
                  summary.expenseRatio > 80 ? 'text-expense' : 'text-gold'
                }`}
              >
                {summary.expenseRatio}%
              </span>
            </div>
            <ProgressBar
              value={Math.min(100, summary.expenseRatio)}
              max={100}
              colorClass={summary.expenseRatio > 80 ? 'bg-expense' : 'bg-gold'}
            />
          </Panel>
        </div>
      </motion.div>

      {/* Bento Row 2: Biểu đồ cột chi tiêu từng tháng + đường nối đỉnh */}
      <motion.div variants={shouldReduceMotion ? undefined : bentoItemVariants}>
        <MonthlyExpenseChart
          transactions={transactions}
          monthsCount={chartMonthsCount}
          onChangeMonthsCount={setChartMonthsCount}
          selectedMonthKey={selectedMonthKey}
          onSelectMonthKey={setSelectedMonthKey}
        />
      </motion.div>

      {/* Bento Row 3: Ghi chép thu chi (Quick Entry + History) */}
      <motion.div variants={shouldReduceMotion ? undefined : bentoItemVariants}>
        <Panel className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold">Ghi chép thu chi nhanh</h2>
            <div className="flex items-center gap-2">
              {selectedMonthKey && (
                <Button size="sm" variant="ghost" onClick={() => setSelectedMonthKey(null)}>
                  <FilterX className="w-3.5 h-3.5" /> Đang lọc {selectedMonthKey}
                </Button>
              )}
              <span className="text-xs text-[var(--text-secondary)]">Nhấn Enter để lưu tức thì</span>
            </div>
          </div>

          <form onSubmit={handleQuickSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center">
            <div className="md:col-span-2 flex rounded-xl bg-[var(--bg-app)] border border-[var(--border-color)] p-0.5">
              <button
                type="button"
                onClick={() => setKind('expense')}
                className={`flex-1 py-1.5 text-xs font-medium rounded-lg cursor-pointer transition-colors duration-150 ${
                  kind === 'expense' ? 'bg-expense text-white' : 'text-[var(--text-secondary)]'
                }`}
              >
                Chi
              </button>
              <button
                type="button"
                onClick={() => setKind('income')}
                className={`flex-1 py-1.5 text-xs font-medium rounded-lg cursor-pointer transition-colors duration-150 ${
                  kind === 'income' ? 'bg-income text-white' : 'text-[var(--text-secondary)]'
                }`}
              >
                Thu
              </button>
            </div>

            <div className="md:col-span-2">
              <Input
                type="number"
                min={1}
                placeholder="Số tiền (VND)"
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                required
              />
            </div>

            <div className="md:col-span-2">
              <Select value={activeCategoryId} onChange={(e) => setCategoryId(e.target.value)}>
                {filteredCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </div>

            <div className="md:col-span-2">
              <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
            </div>

            <div className="md:col-span-3">
              <Input
                placeholder="Ghi chú (tùy chọn)"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>

            <div className="md:col-span-1">
              <Button type="submit" variant="primary" className="w-full" disabled={submitting}>
                <Plus className="w-4 h-4" />
                Lưu
              </Button>
            </div>
          </form>

          <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-[var(--border-color)]">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" />
              <Input
                className="pl-8"
                placeholder="Tìm theo ghi chú hoặc danh mục..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <Select
              className="w-36"
              value={filterKind}
              onChange={(e) => setFilterKind(e.target.value as 'all' | 'income' | 'expense')}
            >
              <option value="all">Tất cả loại</option>
              <option value="expense">Chỉ Chi</option>
              <option value="income">Chỉ Thu</option>
            </Select>
            <Select
              className="w-44"
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
            >
              <option value="all">Mọi danh mục</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </div>

          <div className="divide-y divide-[var(--border-color)] max-h-72 overflow-y-auto">
            {filteredTransactions.length === 0 ? (
              <div className="py-8 text-center text-xs text-[var(--text-secondary)]">
                Chưa có giao dịch phù hợp.
              </div>
            ) : (
              filteredTransactions.map((tx) => {
                const cat = categoryMap.get(tx.categoryId);
                return (
                  <div
                    key={tx.id}
                    className="flex items-center justify-between py-2.5 px-1.5 rounded-lg hover:bg-[var(--bg-subtle)]/40 transition-colors duration-150 gap-3 text-sm"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: cat?.color ?? '#D4AF72' }}
                      />
                      <div className="min-w-0">
                        <div className="font-medium truncate">
                          {cat?.name ?? 'Khác'}
                          {tx.note && (
                            <span className="font-normal text-[var(--text-secondary)]"> · {tx.note}</span>
                          )}
                        </div>
                        <div className="text-[11px] text-[var(--text-secondary)]">{formatDateVi(tx.date)}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`font-mono font-semibold tabular-nums ${
                          tx.kind === 'income' ? 'text-income' : 'text-expense'
                        }`}
                      >
                        {tx.kind === 'income' ? '+' : '-'}
                        {formatVND(tx.amount)}
                      </span>
                      <button
                        onClick={() => {
                          setEditingTx(tx);
                          setEditTxForm({
                            kind: tx.kind,
                            amount: tx.amount,
                            categoryId: tx.categoryId,
                            date: tx.date,
                            note: tx.note,
                          });
                        }}
                        className="p-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer transition-colors duration-150"
                        title="Sửa"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => deleteTransaction(tx.id)}
                        className="p-1 text-[var(--text-secondary)] hover:text-expense cursor-pointer transition-colors duration-150"
                        title="Xóa"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </Panel>
      </motion.div>

      {/* Bento Row 4: Tiết kiệm */}
      <motion.div variants={shouldReduceMotion ? undefined : bentoItemVariants}>
        <Panel className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold flex items-center gap-2">
              <PiggyBank className="w-4 h-4 text-saving" /> Mục tiêu tiết kiệm
            </h2>
            <Button variant="primary" size="sm" onClick={() => openGoalModal()}>
              <Plus className="w-3.5 h-3.5" /> Thêm mục tiêu
            </Button>
          </div>

          {savingsGoals.length === 0 ? (
            <div className="py-6 text-center text-xs text-[var(--text-secondary)]">
              Chưa có mục tiêu tiết kiệm. Tạo mục tiêu mới để tích lũy từ tiền khả dụng.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {savingsGoals.map((goal) => {
                const pct = Math.min(100, Math.round((goal.savedAmount / goal.targetAmount) * 100));
                const isDone = goal.status === 'completed';
                return (
                  <div
                    key={goal.id}
                    className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-app)] p-4 space-y-3 transition-colors duration-150 hover:border-gold/40"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-medium text-sm flex items-center gap-2">
                          {goal.name}
                          {isDone && <Badge tone="income">Hoàn thành</Badge>}
                        </div>
                        <div className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                          Dự kiến: {formatDateVi(goal.targetDate)}
                        </div>
                      </div>
                      <span className="font-mono text-xs font-semibold text-saving tabular-nums">
                        {pct}%
                      </span>
                    </div>

                    <ProgressBar
                      value={goal.savedAmount}
                      max={goal.targetAmount}
                      colorClass={isDone ? 'bg-income' : 'bg-saving'}
                    />

                    <div className="flex items-center justify-between text-xs font-mono tabular-nums">
                      <span>{formatVND(goal.savedAmount)}</span>
                      <span className="text-[var(--text-secondary)]">/ {formatVND(goal.targetAmount)}</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      {!isDone && (
                        <>
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => {
                              setTransferGoal({ goal, mode: 'deposit' });
                              setTransferAmount('');
                            }}
                          >
                            Nạp tiền
                          </Button>
                          <Button
                            size="sm"
                            variant="secondary"
                            disabled={goal.savedAmount <= 0}
                            onClick={() => {
                              setTransferGoal({ goal, mode: 'withdraw' });
                              setTransferAmount('');
                            }}
                          >
                            Rút tiền
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => completeSavingsGoal(goal.id)}
                            title="Đánh dấu hoàn thành"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 text-income" />
                          </Button>
                        </>
                      )}
                      <Button size="sm" variant="ghost" onClick={() => openGoalModal(goal)} title="Sửa">
                        <Pencil className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => deleteSavingsGoal(goal.id)}
                        title="Xóa"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-expense" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Panel>
      </motion.div>

      {/* Edit Transaction Modal */}
      <Modal
        open={!!editingTx && !!editTxForm}
        onClose={() => setEditingTx(null)}
        title="Chỉnh sửa giao dịch"
      >
        {editingTx && editTxForm && (
          <form
            className="space-y-3"
            onSubmit={async (e) => {
              e.preventDefault();
              await updateTransaction(editingTx.id, editTxForm);
              setEditingTx(null);
            }}
          >
            <div className="grid grid-cols-2 gap-3">
              <Select
                value={editTxForm.kind}
                onChange={(e) => {
                  const nextKind = e.target.value as 'income' | 'expense';
                  const firstCat = categories.find((c) => c.kind === nextKind)?.id ?? editTxForm.categoryId;
                  setEditTxForm({ ...editTxForm, kind: nextKind, categoryId: firstCat });
                }}
              >
                <option value="expense">Chi</option>
                <option value="income">Thu</option>
              </Select>
              <Input
                type="number"
                min={1}
                value={editTxForm.amount}
                onChange={(e) => setEditTxForm({ ...editTxForm, amount: Number(e.target.value) })}
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Select
                value={editTxForm.categoryId}
                onChange={(e) => setEditTxForm({ ...editTxForm, categoryId: e.target.value })}
              >
                {categories
                  .filter((c) => c.kind === editTxForm.kind)
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
              </Select>
              <Input
                type="date"
                value={editTxForm.date}
                onChange={(e) => setEditTxForm({ ...editTxForm, date: e.target.value })}
                required
              />
            </div>
            <Input
              placeholder="Ghi chú"
              value={editTxForm.note}
              onChange={(e) => setEditTxForm({ ...editTxForm, note: e.target.value })}
            />
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="ghost" onClick={() => setEditingTx(null)}>
                Hủy
              </Button>
              <Button type="submit" variant="primary">
                Lưu thay đổi
              </Button>
            </div>
          </form>
        )}
      </Modal>

      {/* Create / Edit Savings Goal Modal */}
      <Modal
        open={goalModalOpen}
        onClose={() => setGoalModalOpen(false)}
        title={editingGoal ? 'Chỉnh sửa mục tiêu tiết kiệm' : 'Tạo mục tiêu tiết kiệm'}
      >
        <form className="space-y-3" onSubmit={handleSaveGoal}>
          <div>
            <label className="text-xs text-[var(--text-secondary)]">Tên mục tiêu</label>
            <Input
              className="mt-1"
              placeholder="Ví dụ: Quỹ dự phòng, Laptop mới..."
              value={goalName}
              onChange={(e) => setGoalName(e.target.value)}
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-[var(--text-secondary)]">Số tiền mục tiêu (VND)</label>
              <Input
                className="mt-1"
                type="number"
                min={1}
                value={goalTarget}
                onChange={(e) => setGoalTarget(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="text-xs text-[var(--text-secondary)]">Ngày dự kiến</label>
              <Input
                className="mt-1"
                type="date"
                value={goalDate}
                onChange={(e) => setGoalDate(e.target.value)}
                required
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setGoalModalOpen(false)}>
              Hủy
            </Button>
            <Button type="submit" variant="primary">
              Lưu
            </Button>
          </div>
        </form>
      </Modal>

      {/* Deposit / Withdraw Modal */}
      <Modal
        open={!!transferGoal}
        onClose={() => setTransferGoal(null)}
        title={
          transferGoal?.mode === 'deposit'
            ? `Nạp vào "${transferGoal.goal.name}"`
            : `Rút từ "${transferGoal?.goal.name ?? ''}"`
        }
      >
        {transferGoal && (
          <form className="space-y-3" onSubmit={handleTransfer}>
            <div className="text-xs text-[var(--text-secondary)]">
              {transferGoal.mode === 'deposit'
                ? `Tiền khả dụng hiện tại: ${formatVND(summary.availableMoney)}`
                : `Đã tích lũy hiện tại: ${formatVND(transferGoal.goal.savedAmount)}`}
            </div>
            <Input
              type="number"
              min={1}
              placeholder="Nhập số tiền (VND)"
              value={transferAmount}
              onChange={(e) => setTransferAmount(e.target.value)}
              required
              autoFocus
            />
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="ghost" onClick={() => setTransferGoal(null)}>
                Hủy
              </Button>
              <Button type="submit" variant="primary">
                Xác nhận
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </motion.div>
  );
};
