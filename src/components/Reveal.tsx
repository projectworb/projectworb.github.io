import { ReactNode } from 'react';
import { motion } from 'motion/react';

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
  const offset = {
    x: direction === 'left' ? -distance : direction === 'right' ? distance : 0,
    y: direction === 'up' ? distance : direction === 'down' ? -distance : 0,
  };

  const initial = { opacity: 0, x: offset.x, y: offset.y };
  const target = { opacity: 1, x: 0, y: 0 };
  const transition = { duration, delay, ease: EASE };

  if (mode === 'mount') {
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
      viewport={{ once: true, amount: 0.16 }}
      transition={transition}
      className={className}
    >
      {children}
    </motion.div>
  );
}
