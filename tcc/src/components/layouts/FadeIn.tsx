import type { CSSProperties, ReactNode } from 'react';

interface FadeInProps {
  children: ReactNode;
  delay?: number;
  className?: string;
  style?: CSSProperties;
}

/**
 * Wraps children in a div that slides up + fades in on mount.
 * The animation lives on the wrapper div only — MUI hover transitions
 * on children are completely unaffected.
 *
 * Usage:
 *   <FadeIn delay={0}>  <StatsRow /></FadeIn>
 *   <FadeIn delay={120}><ChartSection /></FadeIn>
 *   <FadeIn delay={240}><TableSection /></FadeIn>
 */
export function FadeIn({ children, delay = 0, className, style }: FadeInProps) {
  return (
    <div
      className={`fade-in-block${className ? ` ${className}` : ''}`}
      style={{ animationDelay: `${delay}ms`, ...style }}
    >
      {children}
    </div>
  );
}
