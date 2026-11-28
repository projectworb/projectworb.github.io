import { ReactNode } from 'react';

export type BandTone = 'navy' | 'deep';

const TONE_BG: Record<BandTone, string> = {
  navy: 'bg-white text-[#06184c]',
  deep: 'bg-[#eef3ff] text-[#06184c]',
};

interface WaveDividerProps {
  from: BandTone;
  to: BandTone;
  variant?: 0 | 1 | 2;
}

export function WaveDivider({ from, to }: WaveDividerProps) {
  return (
    <div
      className={`w-full ${TONE_BG[from]}`}
      aria-hidden="true"
    >
      <div className={`w-full border-t-2 border-[#3868d6]/45 ${TONE_BG[to]}`} />
    </div>
  );
}

interface PageBandProps {
  tone: BandTone;
  isFirst?: boolean;
  isLast?: boolean;
  children: ReactNode;
}

export function PageBand({
  tone,
  isFirst = false,
  isLast = false,
  children,
}: PageBandProps) {
  const paddingClass = isFirst
    ? 'pt-10 sm:pt-12 pb-12 sm:pb-14'
    : isLast
      ? 'pt-12 sm:pt-14 pb-16'
      : 'py-12 sm:py-14';

  return (
    <div className={`w-full overflow-x-clip ${TONE_BG[tone]} ${paddingClass}`}>
      <div className="max-w-[1060px] mx-auto px-5">{children}</div>
    </div>
  );
}
