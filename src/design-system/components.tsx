import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { X } from 'lucide-react';
import { useToastStore } from '@/core/notifications';

const MODAL_EASE = [0.23, 1, 0.32, 1] as const;

export function cn(...inputs: (string | undefined | null | false)[]) {
  return twMerge(clsx(inputs));
}

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'secondary',
  size = 'md',
  className,
  children,
  ...props
}) => {
  const variants = {
    primary: 'bg-gold text-obsidian hover:brightness-105 font-medium border border-gold/60',
    secondary:
      'bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-color)] hover:bg-[var(--bg-subtle)]',
    ghost: 'bg-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]',
    danger: 'bg-expense/15 text-expense border border-expense/30 hover:bg-expense/25',
  };
  const sizes = {
    sm: 'px-2.5 py-1.5 text-xs rounded-lg',
    md: 'px-3.5 py-2 text-sm rounded-lg',
    lg: 'px-5 py-2.5 text-sm rounded-xl',
  };
  return (
    <button
      className={cn(
        'soft-button inline-flex items-center justify-center gap-1.5 disabled:opacity-45 disabled:pointer-events-none cursor-pointer',
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
};

export const Panel: React.FC<{
  children: React.ReactNode;
  className?: string;
  interactive?: boolean;
}> = ({ children, className, interactive = false }) => (
  <div
    className={cn(
      'soft-panel rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-color)] p-5',
      interactive && 'bento-interactive',
      className,
    )}
  >
    {children}
  </div>
);

export const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = ({ className, ...props }) => (
  <input
    className={cn(
      'w-full rounded-xl bg-[var(--bg-app)] border border-[var(--border-color)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/60 focus:outline-none focus:border-gold transition-colors duration-150',
      className,
    )}
    {...props}
  />
);

export const Select: React.FC<React.SelectHTMLAttributes<HTMLSelectElement>> = ({
  className,
  children,
  ...props
}) => (
  <select
    className={cn(
      'w-full rounded-xl bg-[var(--bg-app)] border border-[var(--border-color)] px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:border-gold transition-colors duration-150',
      className,
    )}
    {...props}
  >
    {children}
  </select>
);

export const Badge: React.FC<{
  children: React.ReactNode;
  tone?: 'neutral' | 'gold' | 'income' | 'expense' | 'saving';
  className?: string;
}> = ({ children, tone = 'neutral', className }) => {
  const tones = {
    neutral: 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]',
    gold: 'bg-gold/15 text-gold',
    income: 'bg-income/15 text-income',
    expense: 'bg-expense/15 text-expense',
    saving: 'bg-saving/15 text-saving',
  };
  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
};

export const ProgressBar: React.FC<{
  value: number;
  max: number;
  colorClass?: string;
  className?: string;
}> = ({ value, max, colorClass = 'bg-saving', className }) => {
  const pct = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  return (
    <div className={cn('h-2 w-full rounded-full bg-[var(--bg-subtle)] overflow-hidden', className)}>
      <div
        className={cn(
          'h-full rounded-full transition-[width] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)]',
          colorClass,
        )}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
};

export const Modal: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  maxWidth?: string;
}> = ({ open, onClose, title, children, maxWidth = 'max-w-lg' }) => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: shouldReduceMotion ? 0.08 : 0.18, ease: MODAL_EASE }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: 4 }}
            transition={{ duration: shouldReduceMotion ? 0.08 : 0.22, ease: MODAL_EASE }}
            className={cn(
              'w-full rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-color)] shadow-xl overflow-hidden',
              maxWidth,
            )}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[var(--border-color)]">
              <h3 className="text-base font-semibold">{title}</h3>
              <button
                onClick={onClose}
                className="p-1 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] cursor-pointer transition-colors duration-150"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 max-h-[80vh] overflow-y-auto">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export const ToastContainer: React.FC = () => {
  const { toasts, dismiss } = useToastStore();
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2 max-w-sm pointer-events-none">
      <AnimatePresence mode="popLayout">
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout={!shouldReduceMotion}
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: shouldReduceMotion ? 0.08 : 0.22, ease: MODAL_EASE }}
            className="pointer-events-auto flex items-start gap-3 rounded-xl bg-[var(--bg-surface)] border border-gold/40 px-4 py-3 shadow-lg"
          >
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium">{t.title}</div>
              {t.body && <div className="text-xs text-[var(--text-secondary)] mt-0.5">{t.body}</div>}
            </div>
            <button
              onClick={() => dismiss(t.id)}
              className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer transition-colors duration-150"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
