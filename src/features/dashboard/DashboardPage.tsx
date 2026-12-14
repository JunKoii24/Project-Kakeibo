import React, { useMemo } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  BookOpen,
  Building2,
  Calendar,
  Coins,
  Plus,
  Timer,
  Wallet,
  Zap,
} from 'lucide-react';
import { Badge, Button, Panel, ProgressBar } from '@/design-system/components';
import {
  AnimatedNumber,
  bentoContainerVariants,
  bentoItemVariants,
} from '@/design-system/motion';
import { formatDateTimeVi, formatVND, todayISO } from '@/core/format';
import { useAppStore } from '@/core/store';
import { calculateFinanceSummary } from '@/features/finance/logic';
import { BUCKET_META, classifyAssignmentBucket } from '@/features/planner/logic';
import {
  calculateCityMetrics,
  evaluateChapterProgress,
  getActiveChapterDefinition,
} from '@/features/city/logic';

export const DashboardPage: React.FC = () => {
  const {
    settings,
    transactions,
    savingsGoals,
    events,
    assignments,
    pomodoroSessions,
    activePomodoro,
    cityState,
    setActiveTab,
    startPomodoro,
  } = useAppStore();

  const shouldReduceMotion = useReducedMotion();

  const finance = useMemo(
    () => calculateFinanceSummary(settings.initialBalance, transactions, savingsGoals, 'month'),
    [settings.initialBalance, transactions, savingsGoals],
  );

  const todayStr = todayISO();
  const todayEvents = useMemo(
    () => events.filter((e) => e.start.slice(0, 10) === todayStr),
    [events, todayStr],
  );

  const urgentAssignments = useMemo(
    () =>
      assignments
        .filter((a) => a.status !== 'done')
        .sort((a, b) => a.deadline.localeCompare(b.deadline))
        .slice(0, 5),
    [assignments],
  );

  const todayFocusMinutes = useMemo(
    () =>
      pomodoroSessions
        .filter(
          (s) =>
            s.completedAt.slice(0, 10) === todayStr &&
            (s.mode === 'focus' || s.mode === 'deep_focus' || s.mode === 'custom'),
        )
        .reduce((sum, s) => sum + s.durationMinutes, 0),
    [pomodoroSessions, todayStr],
  );

  const chapterDef = useMemo(
    () => getActiveChapterDefinition(cityState.currentChapter),
    [cityState.currentChapter],
  );
  const chapterEval = useMemo(
    () => evaluateChapterProgress(cityState, chapterDef),
    [cityState, chapterDef],
  );
  const metrics = useMemo(() => calculateCityMetrics(cityState.buildings), [cityState.buildings]);
  const completedQuests = chapterEval.quests.filter((q) => q.completed).length;

  return (
    <motion.div
      variants={shouldReduceMotion ? undefined : bentoContainerVariants}
      initial={shouldReduceMotion ? false : 'hidden'}
      animate="visible"
      className="space-y-6"
    >
      {/* Header + Quick Actions */}
      <motion.div
        variants={shouldReduceMotion ? undefined : bentoItemVariants}
        className="flex flex-wrap items-center justify-between gap-3"
      >
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Tổng quan hôm nay</h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Một chút ngăn nắp. Thêm nhiều thời gian cho bạn.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" variant="secondary" onClick={() => setActiveTab('finance')}>
            <Plus className="w-3.5 h-3.5" /> Ghi thu chi
          </Button>
          <Button size="sm" variant="secondary" onClick={() => setActiveTab('planner')}>
            <Calendar className="w-3.5 h-3.5" /> Thêm lịch / bài tập
          </Button>
          <Button
            size="sm"
            variant="primary"
            onClick={async () => {
              if (!activePomodoro) await startPomodoro('focus');
              setActiveTab('city');
            }}
          >
            <Timer className="w-3.5 h-3.5" />
            {activePomodoro ? 'Mở Focus City' : 'Bắt đầu Focus 25p'}
          </Button>
        </div>
      </motion.div>

      {/* Top Bento KPI Row */}
      <motion.div
        variants={shouldReduceMotion ? undefined : bentoItemVariants}
        className="grid grid-cols-1 md:grid-cols-3 gap-4"
      >
        <Panel interactive className="overview-stat overview-stat-highlight space-y-2">
          <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
            <span className="flex items-center gap-1.5">
              <Wallet className="w-4 h-4 text-gold" /> Tổng tài sản
            </span>
            <button
              onClick={() => setActiveTab('finance')}
              className="text-gold hover:underline cursor-pointer flex items-center gap-0.5"
            >
              Chi tiết <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          <div
            className={`text-2xl font-bold font-mono ${
              finance.totalAssets < 0 ? 'text-expense' : ''
            }`}
          >
            <AnimatedNumber value={finance.totalAssets} format={formatVND} />
          </div>
          <div className="text-xs text-[var(--text-secondary)] flex justify-between pt-1 tabular-nums">
            <span>Khả dụng: {formatVND(finance.availableMoney)}</span>
            <span>Tiết kiệm: {formatVND(finance.totalSavings)}</span>
          </div>
        </Panel>

        <Panel interactive className="overview-stat space-y-2">
          <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
            <span className="flex items-center gap-1.5">
              <Timer className="w-4 h-4 text-income" /> Tập trung hôm nay
            </span>
            <Badge tone={activePomodoro ? 'gold' : 'neutral'}>
              {activePomodoro ? 'Đang chạy' : 'Sẵn sàng'}
            </Badge>
          </div>
          <div className="text-2xl font-bold font-mono">
            <AnimatedNumber value={todayFocusMinutes} format={(n) => `${n} phút`} />
          </div>
          <div className="text-xs text-[var(--text-secondary)] pt-1 tabular-nums">
            Tổng phiên hoàn thành: {pomodoroSessions.length}
          </div>
        </Panel>

        <Panel interactive className="overview-stat space-y-2">
          <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
            <span className="flex items-center gap-1.5">
              <Building2 className="w-4 h-4 text-saving" /> Focus City · Chapter {cityState.currentChapter}
            </span>
            <button
              onClick={() => setActiveTab('city')}
              className="text-gold hover:underline cursor-pointer flex items-center gap-0.5"
            >
              Vào thành phố <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          <div className="text-base font-semibold">{chapterDef.title}</div>
          <ProgressBar
            value={completedQuests}
            max={chapterEval.quests.length}
            colorClass="bg-gold"
          />
          <div className="flex items-center justify-between text-xs text-[var(--text-secondary)] pt-1">
            <span className="flex items-center gap-2 font-mono tabular-nums">
              <span className="inline-flex items-center gap-1 text-saving">
                <Zap className="w-3 h-3" /> {cityState.energy}
              </span>
              <span className="inline-flex items-center gap-1 text-gold">
                <Coins className="w-3 h-3" /> {cityState.coins}
              </span>
            </span>
            <span className="tabular-nums">Dân số: {metrics.population}</span>
          </div>
        </Panel>
      </motion.div>

      {/* Middle Bento Row: 7-Day Focus Rhythm & Recent Transactions */}
      <motion.div
        variants={shouldReduceMotion ? undefined : bentoItemVariants}
        className="grid grid-cols-1 lg:grid-cols-2 gap-5"
      >
        <Panel interactive className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="font-semibold text-sm">Nhịp tập trung</h2>
            <span className="text-xs text-[var(--text-secondary)]">7 ngày gần đây</span>
          </div>
          <div className="flex items-end gap-4 h-40 pt-5" aria-label="Thời gian tập trung trong 7 ngày">
            {Array.from({ length: 7 }, (_, i) => {
              const date = new Date();
              date.setDate(date.getDate() - 6 + i);
              const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
                date.getDate(),
              ).padStart(2, '0')}`;
              const minutes = pomodoroSessions
                .filter((session) => {
                  const d = new Date(session.completedAt);
                  return (
                    d.getFullYear() === date.getFullYear() &&
                    d.getMonth() === date.getMonth() &&
                    d.getDate() === date.getDate() &&
                    ['focus', 'deep_focus', 'custom'].includes(session.mode)
                  );
                })
                .reduce((sum, session) => sum + session.durationMinutes, 0);
              return (
                <div key={key} className="flex-1 h-full flex flex-col items-center justify-end gap-2 group">
                  <span className="text-xs text-[var(--text-secondary)] tabular-nums">{minutes}p</span>
                  <div
                    className="w-full rounded-t-lg bg-saving/45 group-hover:bg-saving/75 transition-colors duration-150"
                    style={{ height: `${Math.min(96, minutes / 2)}px`, minHeight: minutes ? 6 : 2 }}
                  />
                  <span className="text-xs tabular-nums">
                    {date.getDate()}/{date.getMonth() + 1}
                  </span>
                </div>
              );
            })}
          </div>
        </Panel>

        <Panel interactive className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="font-semibold text-sm">Giao dịch gần đây</h2>
            <Button size="sm" onClick={() => setActiveTab('finance')}>
              Xem sổ thu chi
            </Button>
          </div>
          {transactions.length === 0 ? (
            <div className="py-8 text-center space-y-3">
              <p className="text-sm text-[var(--text-secondary)]">Bắt đầu bằng khoản thu hoặc chi đầu tiên.</p>
              <Button onClick={() => setActiveTab('finance')}>Ghi chép ngay</Button>
            </div>
          ) : (
            <div className="divide-y divide-[var(--border-color)]">
              {[...transactions]
                .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))
                .slice(0, 4)
                .map((t) => (
                  <div key={t.id} className="flex justify-between items-center py-3 gap-3">
                    <div className="min-w-0">
                      <div className="text-sm font-medium truncate">
                        {t.note || (t.kind === 'income' ? 'Khoản thu' : 'Khoản chi')}
                      </div>
                      <div className="text-xs text-[var(--text-secondary)]">{t.date}</div>
                    </div>
                    <span
                      className={`font-mono tabular-nums font-semibold shrink-0 ${
                        t.kind === 'income' ? 'text-income' : 'text-expense'
                      }`}
                    >
                      {t.kind === 'income' ? '+' : '−'}
                      {formatVND(t.amount)}
                    </span>
                  </div>
                ))}
            </div>
          )}
        </Panel>
      </motion.div>

      {/* Bottom Bento Split: Today Schedule + Upcoming Assignments */}
      <motion.div
        variants={shouldReduceMotion ? undefined : bentoItemVariants}
        className="grid grid-cols-1 lg:grid-cols-2 gap-5"
      >
        <Panel interactive className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold flex items-center gap-2">
              <Calendar className="w-4 h-4 text-gold" /> Lịch trình hôm nay
            </h2>
            <button
              onClick={() => setActiveTab('planner')}
              className="text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              Mở lịch
            </button>
          </div>
          {todayEvents.length === 0 ? (
            <div className="py-6 text-center text-xs text-[var(--text-secondary)]">
              Không có sự kiện nào trong hôm nay.
            </div>
          ) : (
            <div className="space-y-2">
              {todayEvents.map((ev) => (
                <div
                  key={ev.id}
                  className="flex items-center justify-between rounded-xl border border-[var(--border-color)] bg-[var(--bg-app)] px-3.5 py-2.5 text-sm"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: ev.color }}
                    />
                    <span className="font-medium truncate">{ev.title}</span>
                  </div>
                  <span className="text-xs text-[var(--text-secondary)] shrink-0">
                    {ev.allDay ? 'Cả ngày' : formatDateTimeVi(ev.start)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Panel>

        <Panel interactive className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-saving" /> Bài tập sắp đến hạn
            </h2>
            <button
              onClick={() => setActiveTab('planner')}
              className="text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              Xem tất cả
            </button>
          </div>
          {urgentAssignments.length === 0 ? (
            <div className="py-6 text-center text-xs text-[var(--text-secondary)]">
              Tất cả bài tập đã hoàn thành hoặc chưa có bài tập.
            </div>
          ) : (
            <div className="space-y-2">
              {urgentAssignments.map((a) => {
                const bucket = classifyAssignmentBucket(a);
                const meta = BUCKET_META[bucket];
                return (
                  <div
                    key={a.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-app)] px-3.5 py-2.5"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium truncate">{a.title}</div>
                      <div className="text-[11px] text-[var(--text-secondary)]">
                        {a.subject ? `${a.subject} · ` : ''}
                        {formatDateTimeVi(a.deadline)}
                      </div>
                    </div>
                    <Badge tone={meta.tone}>{meta.label}</Badge>
                  </div>
                );
              })}
            </div>
          )}
        </Panel>
      </motion.div>
    </motion.div>
  );
};
