import React from 'react';
import {
  LayoutDashboard,
  Wallet,
  CalendarDays,
  Building2,
  Settings,
  Timer,
} from 'lucide-react';
import type { NavTab } from '@/core/types';
import { cn } from './components';
import { formatTimerClock } from '@/core/format';

interface SidebarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  pomodoroRunning: boolean;
  pomodoroRemainingSec: number;
  pomodoroModeLabel: string;
}

const NAV_ITEMS: { id: NavTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'overview', label: 'Tổng quan', icon: LayoutDashboard },
  { id: 'finance', label: 'Tài chính', icon: Wallet },
  { id: 'planner', label: 'Thời gian biểu', icon: CalendarDays },
  { id: 'city', label: 'Focus City', icon: Building2 },
  { id: 'settings', label: 'Cài đặt', icon: Settings },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  pomodoroRunning,
  pomodoroRemainingSec,
  pomodoroModeLabel,
}) => {
  return (
    <aside className="w-56 shrink-0 border-r border-[var(--border-color)] bg-[var(--bg-surface)] flex flex-col justify-between select-none">
      <div>
        <div className="px-5 py-5 border-b border-[var(--border-color)]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-obsidian border border-gold/50 flex items-center justify-center text-gold font-semibold text-sm">
              金
            </div>
            <div>
              <div className="text-sm font-semibold tracking-tight">Project Kakeibo</div>
              <div className="text-[11px] text-[var(--text-secondary)]">Kogane Studio</div>
            </div>
          </div>
        </div>

        <nav className="p-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                className={cn(
                  'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors cursor-pointer',
                  active
                    ? 'bg-gold/15 text-[var(--text-primary)] font-medium border border-gold/30'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] border border-transparent',
                )}
              >
                <Icon className={cn('w-4 h-4', active ? 'text-gold' : '')} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="p-3 border-t border-[var(--border-color)] space-y-2">
        {pomodoroRunning && (
          <button
            onClick={() => onSelectTab('city')}
            className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-gold/10 border border-gold/30 text-xs cursor-pointer hover:bg-gold/15"
          >
            <span className="flex items-center gap-1.5 font-medium text-gold">
              <Timer className="w-3.5 h-3.5 animate-pulse" />
              {pomodoroModeLabel}
            </span>
            <span className="font-mono font-semibold">{formatTimerClock(pomodoroRemainingSec)}</span>
          </button>
        )}
        <div className="px-2 text-[11px] text-[var(--text-secondary)] leading-relaxed">
          Manage your money. Master your time. Build your world.
        </div>
      </div>
    </aside>
  );
};
