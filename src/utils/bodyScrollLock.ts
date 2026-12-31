import { useEffect } from 'react';

let activeScrollLocks = 0;
let savedBodyOverflow = '';

/**
 * Reference-counted body scroll lock so overlapping modals (such as an exiting
 * warning dialog handing off to an ebook reader inside AnimatePresence) never
 * snapshot "hidden" as the previous overflow value and permanently trap scroll.
 */
export function lockBodyScroll(): () => void {
  if (typeof document === 'undefined') {
    return () => {};
  }

  if (activeScrollLocks === 0) {
    savedBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
  }
  activeScrollLocks += 1;

  let released = false;
  return () => {
    if (released) return;
    released = true;
    activeScrollLocks = Math.max(0, activeScrollLocks - 1);
    if (activeScrollLocks === 0) {
      document.body.style.overflow = savedBodyOverflow;
      savedBodyOverflow = '';
    }
  };
}

export function useBodyScrollLock(locked = true): void {
  useEffect(() => {
    if (!locked) return;
    return lockBodyScroll();
  }, [locked]);
}
