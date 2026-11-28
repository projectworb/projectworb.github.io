import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';

type StrokeId = 'mask-w' | 'mask-o' | 'mask-r1' | 'mask-r2' | 'mask-b1' | 'mask-b2';

const STROKE_IDS: StrokeId[] = [
  'mask-w',
  'mask-o',
  'mask-r1',
  'mask-r2',
  'mask-b1',
  'mask-b2',
];

const MASK_PATHS: Record<StrokeId, string> = {
  'mask-w': 'M 136 354 L 151 417 L 168.5 356 L 186 417 L 201 354',
  'mask-o': 'M 233 372.6 A 17.2 20.2 0 1 1 232.9 372.6 Z',
  'mask-r1': 'M 271 417 L 271 359 L 290 359 C 306 359 306 386.5 290 386.5 L 271 386.5',
  'mask-r2': 'M 289 386.5 L 305.5 417',
  'mask-b1': 'M 325.5 417 L 325.5 359.5 L 343 359.5 C 360 359.5 360 384.5 343 384.5 L 325.5 384.5',
  'mask-b2': 'M 343 384.5 C 363.5 384.5 363.5 413 345 413 L 325.5 413',
};

const FORWARD_SPECS: { id: StrokeId; gapBefore: number; easing: string }[] = [
  { id: 'mask-w', gapBefore: 0, easing: 'cubic-bezier(0.37, 0, 0.63, 1)' },
  { id: 'mask-o', gapBefore: 75, easing: 'cubic-bezier(0.37, 0, 0.63, 1)' },
  { id: 'mask-r1', gapBefore: 75, easing: 'cubic-bezier(0.42, 0, 0.78, 0.72)' },
  { id: 'mask-r2', gapBefore: 0, easing: 'cubic-bezier(0.22, 0.28, 0.58, 1)' },
  { id: 'mask-b1', gapBefore: 75, easing: 'cubic-bezier(0.42, 0, 0.78, 0.72)' },
  { id: 'mask-b2', gapBefore: 0, easing: 'cubic-bezier(0.22, 0.28, 0.58, 1)' },
];

/* Official WoRB Logo SVG paths matching Text_1_5fd9fd8b.png / WorbLogo.tsx */
const WORB_GLOBE_PATH =
  'M336.13,78.81c1.62,1.39,3.25,2.79,4.87,4.19c1.08,.86,2.17,1.71,3.25,2.56c3.61,3.21,6.66,6.73,9.75,10.44c.64,.75,1.28,1.51,1.94,2.28c23.66,28.53,33.87,64.69,30.84,101.36C383.64,227.76,372.42,253.55,354,275c-.77,.9-1.54,1.81-2.34,2.74C329.95,302.46,298.62,318.21,266,322c-5.17,.31-10.32,.39-15.5,.38c-.35-.01-.35-.01-2.12-.01c-11.83-.03-22.97-1.12-34.38-4.37c-.67-.18-1.33-.36-2.02-.55c-34.49-9.62-63.04-33.92-81.17-64.26c-18.04-32.02-22.55-69.56-12.86-105c10.71-36.43,35.39-66.15,68.51-84.41c48.46-24.36,107.4-19.34,149.67,15.03ZM225.7,70.24C217.14,79.1,203,96.88,203,110c14.2,2.83,27.4,4,42,4c0-17.67,0-35.33,0-53c-7.34,0-13.99,4.32-19.3,9.24ZM256,61c0,17.67,0,35.33,0,53c9.17,0,18.09-.23,27.19-1.37c1.1-.13,2.21-.26,3.34-.39c8.09-.99,8.09-.99,11.47-3.24c-7.49-17.92-16.92-38.94-36-47c-.99-.16-.99-.16-6-1ZM165,93c-1.36,2.32-1.36,2.32-2,4c20.55,10,20.55,10,29,10c.42-1,.85-2.01,1.29-3.04c5.18-12.15,10.41-23.76,19.01-33.94C214,68,214,68,216,65c-17.54,0-39,16.15-51,28ZM285,65c.85,1.29,1.71,2.58,2.56,3.88c.55,.83,1.1,1.66,1.67,2.52c1.11,1.63,2.26,3.25,3.45,4.83c5.3,7.1,8.81,14.8,12.44,22.84c1.22,2.68,2.54,5.31,3.88,7.93c5.38-.58,10.02-1.88,15.06-3.81c.68-.25,1.37-.5,2.07-.75c4.4-1.67,8.05-3.69,11.87-6.44c-1.64-1.7-3.31-3.35-5-5c-.51-.51-1.02-1.02-1.55-1.54C318.77,77.6,301.86,68.88,285,65ZM154,104c-17.48,22.09-29,47.47-29,76c18,0,36,0,54,0c.2-2.31,.2-2.31,1.19-13.87c1.26-13.76,3.4-27.16,6.29-40.67c.52-2.48,1.03-4.97,1.52-7.46c-.53-.18-1.07-.35-1.61-.53c-11.27-3.74-21.95-7.78-32.39-13.47Zm186.44,2.54C331.62,111.47,322.6,114.9,313,118c.66,5.91,1.7,11.63,2.94,17.44c3.04,14.8,4.17,29.44,5.06,44.56c18.33,0,36.67,0,55,0c-2.35-21.13-2.35-21.13-4.12-27.5c-.22-.78-.43-1.55-.65-2.35C366.28,132.97,357.79,117.44,346,104c-2.07,0-3.79,1.55-5.56,2.54ZM199,121c-2.3,6.34-3.89,12.61-5.06,19.25c-.09,.47-.09,.47-.52,2.86c-2.1,12.21-3.42,24.5-3.42,36.89c18.33,0,36.67,0,55,0c0-18.33,0-36.67,0-55c-13.19-.87-13.19-.87-17.26-1.14c-7.05-.48-13.96-1.26-20.93-2.46c-2.65-.38-5.14-.47-7.81-.4Zm92.86,.62c-.5,.07-.5,.07-3,.4c-2.03,.27-4.05,.55-6.08,.83c-8.91,1.17-17.81,1.62-26.78,2.15c0,18.33,0,36.67,0,55c18,0,36,0,54,0c0-8.05-.21-15.88-1.19-23.87c-.06-.54-.06-.54-.39-3.23c-1.39-10.8-3.74-21.35-6.42-31.9c-3.45-.06-6.72,.15-10.14,.62ZM125,191c0,7.01,.23,12.9,1.63,19.63c.17,.86,.35,1.72,.54,2.61c4.01,18.44,12.29,34.89,23.83,49.76c1,1.33,2,2.66,3,4c3.44-1.32,6.75-2.81,10.06-4.41c7.82-3.76,15.71-6.84,23.94-9.59c-.13-.58-.13-.58-.77-3.49c-4.22-19.41-6.58-38.68-8.23-58.51c-18,0-36,0-54,0Zm65,0c1.16,23.12,1.16,23.12,2.88,33c.16,1,.32,2,.48,3.04c2.92,17.52,2.92,17.52,5.64,22.96c5.05-.42,10.1-.89,15.14-1.48c.74-.08,1.48-.17,2.24-.26c1.43-.16,2.86-.34,4.28-.51c8.09-.95,16.22-1.27,24.34-1.75c0-18.33,0-36.67,0-55c-18.33,0-36.67,0-55,0Zm66,0c0,18.33,0,36.67,0,55c9,.67,18,1.33,27,2c4.33,.67,8.67,1.33,13,2c1.98,0,3.96,0,6,0c2.95-11.63,5.38-23.21,6.81-35.12c.13-1.01,.25-2.01,.38-3.05c.78-6.97,.81-13.82,.81-20.83c-18,0-36,0-54,0Zm65,0c-.67,8.67-1.33,17.33-2,26c-.59,4.43-1.19,8.75-2,13.13c-.16,.96-.33,1.92-.5,2.91c-.73,4.17-1.55,8.25-2.69,12.33c-.77,3.44-.85,5.31,.19,8.63c.89,.27,1.77,.54,2.68,.81c10.22,3.24,19.71,7.45,29.32,12.19c19.47-21.35,27.64-47.72,30-76c-18.33,0-36.67,0-55,0ZM217.81,258.44c-.55,.06-.55,.06-3.34,.41c-8.02,1-8.02,1-11.47,2.15c1.66,11.94,9.59,23.88,17,33c.49,.65,.98,1.3,1.48,1.98c6.35,8.08,13.85,11.8,23.52,15.02c0-18,0-36,0-54c-9.18,0-18.08,.25-27.19,1.44ZM256,257c0,17.67,0,35.33,0,53c11.58-1.93,19.57-8.98,26.44-18.21c6.63-9.31,11.24-19.25,15.56-29.79c-4.98-2.83-10.34-2.98-15.94-3.62c-1.06-.14-2.13-.27-3.23-.41c-.53-.06-.53-.06-3.23-.38c-.96-.12-1.91-.23-2.89-.35c-5.57-.36-11.13-.24-16.71-.24Zm-77.37,10.25c-.84,.3-1.68,.6-2.54,.91c-4.85,1.79-8.92,3.77-13.09,6.84c11.95,15.6,31.62,25.15,50,31c.66,0,1.32,0,2,0c-1.52-3.42-3.56-5.94-5.94-8.81c-7.4-9.68-13.21-21.64-17.06-33.19c-5.02,0-8.72,1.51-13.37,3.25ZM309,264c-.42,.93-.85,1.86-1.29,2.82c-6.33,13.82-13.1,26.36-22.71,38.18c2,1,2,1,5.17,.07c1.34-.49,2.68-1,4.02-1.51c.71-.27,1.42-.54,2.16-.82C312.3,296.45,325.2,287.31,338,276c-3.77-3.33-7.6-5.34-12.25-7.12c-.66-.26-1.32-.52-2-.79c-4.87-1.87-9.62-3.19-14.75-4.09Z';

const WORB_LETTER_PATHS = [
  'M134,356c1.98,0,3.96,0,6,0c2.06,4.59,3.07,9.28,4.13,14.17c.19,.87,.39,1.75,.59,2.65c.62,2.79,1.23,5.58,1.84,8.37c.62,2.8,1.24,5.6,1.86,8.39c.38,1.74,.77,3.48,1.15,5.22c1.32,5.98,1.32,5.98,2.43,8.2c.15-.54,.29-1.09,.44-1.65c1.52-5.66,3.05-11.32,4.58-16.98c.57-2.12,1.14-4.23,1.7-6.34c.82-3.04,1.64-6.08,2.46-9.11c.25-.95,.5-1.9,.76-2.87c.12-.44,.12-.44,.73-2.67c.21-.78,.42-1.55,.63-2.35C164,359,164,359,166,356c3.13-.19,3.13-.19,6,0c5.03,15.14,8.96,30.58,13,46c1.41-2.64,2.37-5.06,3.02-7.99c.18-.77,.35-1.54,.53-2.33c.18-.83,.36-1.65,.54-2.5c.4-1.75,.79-3.5,1.19-5.25c.61-2.75,1.22-5.51,1.83-8.26c.6-2.66,1.2-5.33,1.8-7.99c.18-.82,.36-1.65,.54-2.5c.81-3.55,1.51-6.12,3.55-9.18c3.13-.19,3.13-.19,6,0c-.63,6.92-1.89,13.51-3.47,20.27c-.24,1.05-.48,2.09-.73,3.17c-.5,2.2-1.01,4.39-1.52,6.58c-.78,3.36-1.56,6.73-2.33,10.09c-.49,2.14-.99,4.28-1.48,6.41c-.23,1.01-.47,2.02-.71,3.05c-.21,.93-.43,1.87-.65,2.83c-.19,.81-.38,1.63-.58,2.48c-.43,1.73-.97,3.43-1.53,5.12c-3.3,0-6.6,0-10,0c-4.38-13.56-8.21-27.26-12-41c-2.2,3.83-3.21,8-4.35,12.23c-.11,.4-.11,.4-.65,2.4c-.69,2.52-1.38,5.04-2.06,7.56c-.69,2.53-1.38,5.06-2.07,7.59c-.43,1.57-.86,3.15-1.28,4.72c-1.48,5.39-1.48,5.39-2.59,6.5c-1.69,.07-3.38,.08-5.06,.06c-.92-.01-1.84-.02-2.79-.02c-.71-.02-1.42-.03-2.15-.04c-1.72-7.23-3.44-14.46-5.14-21.7c-.79-3.36-1.58-6.72-2.38-10.07c-.92-3.86-1.83-7.73-2.73-11.59c-.29-1.2-.58-2.41-.88-3.65c-.26-1.12-.52-2.24-.79-3.4c-.23-.98-.47-1.97-.71-2.98c-.37-2.59-.21-4.16,.63-6.61Z',
  'M245,373c5.74,5.01,8.58,9.89,9.21,17.57c.28,7.66-.8,14.54-5.46,20.81c-4.97,4.74-8.98,5.8-15.69,6.06c-6.32-.18-10.88-1.55-15.59-5.83c-5.81-6.4-5.97-13.59-5.85-21.83c.67-6.68,3.18-11.46,7.76-16.28c7.97-4.56,17.62-5.29,25.62-.5Zm-22,7c-4.02,6.04-4.62,12.74-3.31,19.75c1.05,3.91,2.14,6.57,5.31,9.25c4.21,1.67,7.79,2.21,12.25,1.44c3.64-1.91,6.96-4.19,8.37-8.21c1.06-6.25,1.23-12.88-.93-18.85c-2.42-3.41-3.68-5.04-7.69-6.38c-5.3-.52-9.82-.69-14,3Z',
  'M277.94,355.81c.91-.01,1.82-.02,2.77-.03c15.87-.04,15.87-.04,21.79,4.53c4.44,4.78,4.96,8.88,4.81,15.26c-.55,4.31-2.53,7.04-5.91,9.68c-1.43,.97-2.91,1.87-4.4,2.75c.37,.31,.37,.31,2.26,1.87c3.71,3.71,4.96,8.36,6.55,13.26c.16,.45,.16,.45,.95,2.74C309,412.53,309,412.53,309,416c-2.64,0-5.28,0-8,0c-1.15-3.25-2.29-6.5-3.44-9.75c-.32-.92-.65-1.84-.98-2.79c-.32-.89-.63-1.78-.95-2.69c-.29-.82-.58-1.64-.87-2.48c-.69-2.08-1.26-4.15-1.76-6.29c-3.71-1.12-7.39-1.31-11.25-1.56c-2.23-.15-4.45-.29-6.75-.44c0,8.67,0,17.33,0,26c-2.64,0-5.28,0-8,0c-.02-7.68-.04-15.35-.05-23.03c-.01-3.56-.01-7.12-.03-10.69c-.01-4.09-.01-8.18-.02-12.28c0-1.28-.01-2.57-.01-3.89c0-1.18,0-2.36,0-3.58c-.01-1.05-.01-2.09-.01-3.17c.28-5.47,6.8-3.54,11.06-3.55ZM275,363c0,6.67,0,13.33,0,20c1.44,.02,1.44,.02,8.75,.13c.9,.01,1.81,.03,2.74,.05c.72,.01,1.44,.01,2.18,.02c.37,0,.37,0,2.22,.03c2.44-.27,4.02-.97,6.11-2.23c2.32-3.02,2.41-6.29,2.32-10.03c-.51-3.15-2.05-4.83-4.32-6.97c-2.71-.9-4.24-1.12-7.01-1.1c-.68,0-1.37,.01-2.07,.01c-.86,.01-1.72,.02-2.61,.03c-2.74,.02-5.48,.04-8.31,.06Z',
  'M322,356c28.94,0,28.94,0,35.44,4.25c3.21,3.45,4.52,5.98,4.59,10.73c-.35,4.78-1.56,7.55-5.03,11.02c-.33,.17-.33,.17-2,1c.54,.34,1.09,.68,1.64,1.03c4.49,3.04,7.47,5.54,9.02,10.83c.84,5.33,.08,9.62-2.28,14.45c-3.81,4.31-7.47,6.46-13.11,7.14c-1.31-.02-2.61-.04-3.95-.06c-1.29-.01-2.57-.02-3.89-.03c-1.61-.04-3.21-.07-4.87-.11c-5.18-.08-10.37-.17-15.56-.25c0-20,0-40,0-60Zm7,7c0,6,0,12,0,18c3.25,.11,6.5,.19,9.75,.25c.46,.02,.46,.02,2.79,.1c6.85,.1,6.85,.1,10.04-2.24c2.42-3.59,2.68-5.76,2.42-10.11c-.87-2.61-1.44-3.66-3.79-5.1c-2.44-1-4.13-1.13-6.76-1.1c-.84,.01-1.69,.02-2.56,.02c-.43,.01-.43,.01-2.64,.06c-.44,0-.44,0-2.69,.02c-2.19,.03-4.37,.06-6.56,.1Zm0,25c0,7.33,0,14.67,0,22c1.6,.02,1.6,.02,9.69,.13c.5,0,.5,0,3.02,.05c5.45,.03,9.59-.1,14.05-3.54c2.36-3.13,2.35-6.82,2.24-10.64c-1.13-3.27-1.85-5.26-4.79-7.15c-2.62-1.01-4.61-1.08-7.41-1.05c-.44,.01-.44,.01-2.68,.02c-1.11,.02-2.22,.04-3.37,.06c-1.79,.02-1.79,.02-10.75,.12Z',
];

interface WorbLoaderProps {
  isLoading: boolean;
}

export function WorbLoader({ isLoading }: WorbLoaderProps) {
  const prefersReducedMotion = useReducedMotion();
  const [statusVisible, setStatusVisible] = useState(false);

  const pathRefs = useRef<Record<StrokeId, SVGPathElement | null>>({
    'mask-w': null,
    'mask-o': null,
    'mask-r1': null,
    'mask-r2': null,
    'mask-b1': null,
    'mask-b2': null,
  });

  useEffect(() => {
    if (!isLoading) return;

    let disposed = false;
    let cycleToken = 0;
    let activeAnimations: Animation[] = [];
    let activeTimers: number[] = [];

    function clearPending() {
      activeAnimations.forEach((anim) => anim.cancel());
      activeAnimations = [];
      activeTimers.forEach((id) => window.clearTimeout(id));
      activeTimers = [];
    }

    function waitMs(ms: number, token: number): Promise<boolean> {
      return new Promise((resolve) => {
        const id = window.setTimeout(() => {
          resolve(!disposed && token === cycleToken);
        }, ms);
        activeTimers.push(id);
      });
    }

    function resetStrokesHidden() {
      STROKE_IDS.forEach((id) => {
        const el = pathRefs.current[id];
        if (!el) return;
        const len = el.getTotalLength();
        el.style.strokeDasharray = `${len} ${len + 8}`;
        el.style.strokeDashoffset = `${len + 2}`;
      });
    }

    async function animateSequence(
      specs: typeof FORWARD_SPECS,
      pxPerMs: number,
      isReveal: boolean,
      token: number
    ): Promise<boolean> {
      let cursorMs = 0;
      const anims: Animation[] = [];

      specs.forEach((spec) => {
        const el = pathRefs.current[spec.id];
        if (!el) return;
        const len = el.getTotalLength();
        const duration = Math.max(200, len / pxPerMs);
        cursorMs += spec.gapBefore;

        el.style.strokeDasharray = `${len} ${len + 8}`;

        const from = isReveal ? len + 2 : 0;
        const to = isReveal ? 0 : -(len + 2);

        const anim = el.animate(
          [{ strokeDashoffset: from }, { strokeDashoffset: to }],
          {
            duration,
            delay: cursorMs,
            easing: spec.easing,
            fill: 'forwards',
          }
        );
        anims.push(anim);
        activeAnimations.push(anim);
        cursorMs += duration;
      });

      try {
        await Promise.all(anims.map((a) => a.finished));
      } catch {
        return false;
      }

      if (disposed || token !== cycleToken) return false;

      anims.forEach((anim, i) => {
        const el = pathRefs.current[specs[i].id];
        if (el) {
          const len = el.getTotalLength();
          el.style.strokeDashoffset = isReveal ? '0' : `${-(len + 2)}`;
        }
        anim.cancel();
      });
      activeAnimations = [];
      return true;
    }

    async function runLoop(token: number, isFirstCycle: boolean) {
      if (isFirstCycle) {
        if (!(await waitMs(380, token))) return;
        const captionTimer = window.setTimeout(() => {
          if (!disposed && token === cycleToken) {
            setStatusVisible(true);
          }
        }, 1150);
        activeTimers.push(captionTimer);
      }

      // 1. Slow, smooth reveal: W -> o -> R -> B
      resetStrokesHidden();
      if (!(await animateSequence(FORWARD_SPECS, 0.24, true, token))) return;

      // 2. Calm illuminated hold
      if (!(await waitMs(1800, token))) return;

      // 3. Slow, smooth forward disappear: W -> o -> R -> B
      if (!(await animateSequence(FORWARD_SPECS, 0.26, false, token))) return;

      // 4. Clean pause before next reveal
      if (!(await waitMs(700, token))) return;

      if (!disposed && token === cycleToken) {
        runLoop(token, false);
      }
    }

    function startReveal() {
      if (disposed) return;
      cycleToken += 1;
      const token = cycleToken;
      clearPending();
      setStatusVisible(false);

      if (prefersReducedMotion) {
        STROKE_IDS.forEach((id) => {
          const el = pathRefs.current[id];
          if (!el) return;
          el.style.strokeDasharray = 'none';
          el.style.strokeDashoffset = '0';
        });
        setStatusVisible(true);
        return;
      }

      resetStrokesHidden();
      runLoop(token, true);
    }

    startReveal();

    return () => {
      disposed = true;
      cycleToken += 1;
      clearPending();
    };
  }, [isLoading, prefersReducedMotion]);

  return (
    <AnimatePresence>
      {isLoading && (
        <motion.div
          key="worb-initialising-loader"
          role="status"
          aria-live="polite"
          aria-label="WoRB initialising"
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, pointerEvents: 'none' }}
          transition={{ duration: prefersReducedMotion ? 0.15 : 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100] select-none overflow-hidden worb-loader-backdrop"
        >
          <div className="pointer-events-none fixed inset-0 worb-loader-grid" aria-hidden="true" />

          <div className="relative z-[2] h-full w-full flex flex-col items-center justify-center gap-[14px] p-6">
            {/* Official WoRB Globe Icon */}
            <div className="relative w-[clamp(160px,26vw,220px)] aspect-square grid place-items-center worb-loader-globe-wrap">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-[16%] rounded-full worb-loader-halo"
              />

              <svg
                className="pointer-events-none absolute -inset-[10%] w-[120%] h-[120%] worb-loader-ring"
                viewBox="0 0 280 280"
                aria-hidden="true"
              >
                <circle
                  cx="140"
                  cy="140"
                  r="130"
                  fill="none"
                  stroke="rgba(165, 210, 255, 0.24)"
                  strokeWidth="1"
                  strokeDasharray="4 9"
                />
              </svg>

              {/* Authentic WoRB Logo Globe (centered at (249, 181) inside 390x390 box) */}
              <svg
                className="w-full h-full overflow-visible worb-loader-globe-svg"
                viewBox="54 -14 390 390"
                aria-hidden="true"
              >
                <path d={WORB_GLOBE_PATH} fill="rgba(255, 255, 255, 0.84)" />
              </svg>
            </div>

            {/* Official WoRB Wordmark with Sequential Stroke Reveal & Translucent Glow */}
            <div className="w-[clamp(108px,17.5vw,148px)] -mt-5" aria-label="WoRB">
              <svg
                className="w-full h-auto overflow-visible"
                viewBox="123 347 254 78"
                aria-hidden="true"
              >
                <defs>
                  <mask id="worb-loader-draw-mask" maskUnits="userSpaceOnUse">
                    <rect x="123" y="347" width="254" height="78" fill="#000000" />
                    {STROKE_IDS.map((id) => (
                      <path
                        key={id}
                        ref={(node) => {
                          pathRefs.current[id] = node;
                        }}
                        d={MASK_PATHS[id]}
                        className="worb-loader-mask-stroke"
                      />
                    ))}
                  </mask>
                </defs>

                <g className="worb-loader-glow-group" mask="url(#worb-loader-draw-mask)">
                  {WORB_LETTER_PATHS.map((d, index) => (
                    <path key={index} d={d} fill="rgba(255, 255, 255, 0.84)" />
                  ))}
                </g>
              </svg>
            </div>

            {/* "initialising" Caption (Signika) */}
            <div
              className={`mt-2 flex flex-col items-center gap-[10px] worb-loader-status ${
                statusVisible ? 'is-visible' : ''
              }`}
            >
              <div className="inline-flex items-baseline worb-loader-caption">
                initialising
                <span className="inline-flex ml-0.5 tracking-[0.12em] worb-loader-dots" aria-hidden="true">
                  <span>.</span>
                  <span>.</span>
                  <span>.</span>
                </span>
              </div>
              <div
                className="relative w-[120px] h-[2px] rounded-full bg-white/15 overflow-hidden"
                aria-hidden="true"
              >
                <div className="absolute top-0 left-0 w-[54px] h-full rounded-full worb-loader-glint" />
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
