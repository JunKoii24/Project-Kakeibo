import React, { useEffect, useRef, useState } from 'react';
import { animate, motion, useReducedMotion, type Variants } from 'motion/react';
import { cn } from './components';

export const EASE_OUT = [0.23, 1, 0.32, 1] as const;
export const SPRING_TAB = { type: 'spring' as const, duration: 0.36, bounce: 0.14 };

export const bentoContainerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.045,
    },
  },
};

export const bentoItemVariants: Variants = {
  hidden: { opacity: 0, y: 10, scale: 0.985 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.24,
      ease: EASE_OUT,
    },
  },
};

interface AnimatedNumberProps {
  value: number;
  format: (n: number) => string;
  className?: string;
}

export const AnimatedNumber: React.FC<AnimatedNumberProps> = ({ value, format, className }) => {
  const shouldReduceMotion = useReducedMotion();
  const [display, setDisplay] = useState<number>(value);
  const prevRef = useRef<number>(value);

  useEffect(() => {
    if (shouldReduceMotion || prevRef.current === value) {
      prevRef.current = value;
      setDisplay(value);
      return;
    }

    const controls = animate(prevRef.current, value, {
      duration: 0.42,
      ease: EASE_OUT,
      onUpdate: (latest) => setDisplay(Math.round(latest)),
      onComplete: () => {
        prevRef.current = value;
        setDisplay(value);
      },
    });
    prevRef.current = value;
    return () => controls.stop();
  }, [value, shouldReduceMotion]);

  return <span className={cn('tabular-nums', className)}>{format(display)}</span>;
};

export interface SegmentedOption<T extends string> {
  id: T;
  label: string;
}

interface SegmentedControlProps<T extends string> {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  layoutId: string;
  className?: string;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  layoutId,
  className,
}: SegmentedControlProps<T>) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div
      className={cn(
        'inline-flex items-center gap-1 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)] p-1',
        className,
      )}
    >
      {options.map((opt) => {
        const active = opt.id === value;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChange(opt.id)}
            className={cn(
              'relative px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors duration-150 select-none',
              active
                ? 'text-obsidian font-semibold'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
            )}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={shouldReduceMotion ? { duration: 0 } : SPRING_TAB}
                className="absolute inset-0 rounded-lg bg-gold shadow-sm"
              />
            )}
            <span className="relative z-10">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
