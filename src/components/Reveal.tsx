import { ReactNode } from 'react';
import { motion, useReducedMotion } from 'motion/react';

export type RevealDirection = 'up' | 'down' | 'left' | 'right' | 'none';

interface RevealProps {
  direction?: RevealDirection;
  delay?: number;
  duration?: number;
  distance?: number;
  mode?: 'mount' | 'inView';
  className?: string;
  children: ReactNode;
}

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function Reveal({
  direction = 'up',
  delay = 0,
  duration = 0.55,
  distance = 26,
  mode = 'inView',
  className = '',
  children,
}: RevealProps) {
  const prefersReducedMotion = useReducedMotion();
  const offset = {
    x: direction === 'left' ? -distance : direction === 'right' ? distance : 0,
    y: direction === 'up' ? distance : direction === 'down' ? -distance : 0,
  };

  const initial = prefersReducedMotion
    ? { opacity: 1, x: 0, y: 0 }
    : { opacity: 0, x: offset.x, y: offset.y };
  const target = { opacity: 1, x: 0, y: 0 };
  const transition = prefersReducedMotion ? { duration: 0 } : { duration, delay, ease: EASE };

  if (mode === 'mount' || prefersReducedMotion) {
    return (
      <motion.div
        initial={initial}
        animate={target}
        transition={transition}
        className={className}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={initial}
      whileInView={target}
      viewport={{ once: true, amount: 'some' }}
      transition={transition}
      className={className}
    >
      {children}
    </motion.div>
  );
}
