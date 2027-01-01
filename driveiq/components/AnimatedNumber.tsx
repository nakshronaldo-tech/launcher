'use client';

import { useEffect, useRef } from 'react';
import { useMotionValue, useSpring } from 'framer-motion';

interface AnimatedNumberProps {
  value: number;
  formatter?: (n: number) => string;
  className?: string;
}

/**
 * Zero-jank 60fps rolling number counter that writes directly to DOM textContent
 * via Framer Motion springs—avoiding React re-renders on every animation frame.
 */
export function AnimatedNumber({
  value,
  formatter = (n) => Math.round(n).toString(),
  className = '',
}: AnimatedNumberProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const motionValue = useMotionValue(value);
  const springValue = useSpring(motionValue, {
    stiffness: 320,
    damping: 32,
    mass: 0.7,
  });

  useEffect(() => {
    motionValue.set(value);
  }, [value, motionValue]);

  useEffect(() => {
    const unsubscribe = springValue.on('change', (latest) => {
      if (ref.current) {
        ref.current.textContent = formatter(latest);
      }
    });
    return unsubscribe;
  }, [springValue, formatter]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {formatter(value)}
    </span>
  );
}
