import { ReactNode } from 'react';

interface PanelProps {
  variant?: 'royal' | 'cobalt' | 'deep';
  className?: string;
  id?: string;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<'royal' | 'cobalt' | 'deep', string> = {
  royal: 'bg-white border-[#002e8b] text-[#06184c]',
  cobalt: 'bg-[#f5f8ff] border-[#0a3ea8] text-[#06184c]',
  deep: 'bg-[#eef3ff] border-[#06184c] text-[#06184c]',
};

export function Panel({ variant = 'royal', className = '', id, children }: PanelProps) {
  return (
    <div
      id={id}
      className={`border-2 rounded-[18px] shadow-[6px_6px_0_#002e8b] p-6 sm:p-7 ${VARIANT_CLASSES[variant]} ${className}`}
    >
      {children}
    </div>
  );
}

interface PlainListProps {
  items: string[];
  className?: string;
}

export function PlainList({ items, className = '' }: PlainListProps) {
  return (
    <ul className={`list-none m-0 p-0 text-[#1e356d] space-y-2 ${className}`}>
      {items.map((item) => (
        <li key={item} className="relative pl-6">
          <span
            aria-hidden="true"
            className="absolute left-0 top-[0.52em] w-2.5 h-2.5 bg-[#002e8b] border-2 border-[#3868d6] rounded-[2px]"
          />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}
