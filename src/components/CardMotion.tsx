export const CARD_SPIN_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export const CARD_POP_SPIN_TRANSITION = {
  duration: 0.98,
  ease: CARD_SPIN_EASE,
};

export function getModalCardMotion(prefersReducedMotion: boolean | null) {
  if (prefersReducedMotion) {
    return {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: 0.18 },
    };
  }

  return {
    initial: { opacity: 0, scale: 0.42, y: 56, rotateY: -360, rotateZ: -6 },
    animate: {
      opacity: 1,
      scale: 1,
      y: 0,
      rotateY: 0,
      rotateZ: 0,
      transition: CARD_POP_SPIN_TRANSITION,
    },
    exit: {
      opacity: 0,
      scale: 0.65,
      y: 28,
      rotateY: 160,
      rotateZ: 4,
      transition: { duration: 0.36, ease: CARD_SPIN_EASE },
    },
  };
}
