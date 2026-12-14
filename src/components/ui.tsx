import React, { useEffect } from 'react';
import { ArrowLeft, X } from 'lucide-react';

export function SenbridgeLogo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none whitespace-nowrap shrink-0">
      <svg
        width={compact ? 30 : 34}
        height={compact ? 30 : 34}
        viewBox="0 0 36 36"
        fill="none"
        aria-hidden="true"
      >
        <rect width="36" height="36" rx="12" fill="#2A9D8F" />
        <path
          d="M7 23C10.5 14 25.5 14 29 23"
          stroke="#FFFFFF"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M12 23V18.5M18 23V16.5M24 23V18.5"
          stroke="#F4C95D"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M6.5 25.5H29.5"
          stroke="#FFFFFF"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
      <span className="text-[20px] font-extrabold tracking-tight text-[#1F2937]">
        SEN<span className="text-[#1E776C]">bridge</span>
      </span>
    </span>
  );
}

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
}

export function Card({ children, className = '', ...rest }: CardProps) {
  return (
    <div
      className={`sb-card bg-white rounded-[20px] shadow-[0_4px_20px_rgba(31,41,55,0.06)] p-5 ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary';
  children: React.ReactNode;
  className?: string;
}

export function Button({
  variant = 'primary',
  children,
  className = '',
  type = 'button',
  ...rest
}: ButtonProps) {
  const base =
    'w-full h-14 px-5 rounded-[18px] font-bold text-[17px] inline-flex items-center justify-center gap-2 transition-transform duration-150 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer';
  const styles =
    variant === 'primary'
      ? 'bg-[#2A9D8F] text-white hover:bg-[#23877B] shadow-[0_6px_16px_rgba(42,157,143,0.22)]'
      : 'bg-white text-[#1E776C] border-2 border-[#2A9D8F] hover:bg-[#F2FAF9]';

  return (
    <button type={type} className={`${base} ${styles} ${className}`} {...rest}>
      {children}
    </button>
  );
}

interface ChipProps {
  label: string;
  selected?: boolean;
  onClick: () => void;
  className?: string;
}

export function Chip({ label, selected = false, onClick, className = '' }: ChipProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`min-h-[44px] px-4 py-2 rounded-[14px] text-[15px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
        selected
          ? 'bg-[#2A9D8F] text-white shadow-[0_3px_10px_rgba(42,157,143,0.22)]'
          : 'bg-white text-[#1F2937] border border-[#E5E2D9] hover:border-[#2A9D8F]'
      } ${className}`}
    >
      {label}
    </button>
  );
}

export function ProgressDots({ total, current }: { total: number; current: number }) {
  return (
    <div className="flex items-center justify-center gap-2" role="progressbar" aria-valuenow={current + 1} aria-valuemin={1} aria-valuemax={total}>
      {Array.from({ length: total }).map((_, idx) => (
        <span
          key={idx}
          className={`h-2 rounded-full transition-all duration-200 ${
            idx === current
              ? 'w-7 bg-[#2A9D8F]'
              : idx < current
              ? 'w-2.5 bg-[#2A9D8F]/50'
              : 'w-2.5 bg-[#DDD8CC]'
          }`}
        />
      ))}
    </div>
  );
}

interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export function BottomSheet({ open, onClose, title, children }: BottomSheetProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#1F2937]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className="w-full max-w-[430px] max-h-[85vh] bg-[#FAF8F3] rounded-t-[28px] shadow-[0_-12px_40px_rgba(0,0,0,0.16)] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="pt-3 pb-2 flex justify-center">
          <div className="w-11 h-1.5 rounded-full bg-[#D5CFC2]" aria-hidden="true" />
        </div>
        <div className="px-6 pb-3 flex items-center justify-between border-b border-[#ECE8DD]">
          <h2 className="text-[20px] font-bold text-[#1F2937]">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full text-[#6B7280] hover:bg-[#ECE8DD] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto sb-scroll">{children}</div>
      </div>
    </div>
  );
}

export function BackHeader({
  title,
  onBack,
  backLabel = 'Back',
  rightSlot,
}: {
  title: string;
  onBack: () => void;
  backLabel?: string;
  rightSlot?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-2 mb-5">
      <div className="flex items-center gap-2 min-w-0">
        <button
          type="button"
          onClick={onBack}
          aria-label={backLabel}
          className="min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center rounded-full text-[#1F2937] hover:bg-[#EFECE3] cursor-pointer shrink-0"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-[24px] font-extrabold text-[#1F2937] leading-tight truncate">
          {title}
        </h1>
      </div>
      {rightSlot && <div className="shrink-0">{rightSlot}</div>}
    </div>
  );
}

export function AvatarBadge({
  initials,
  color,
  size = 52,
}: {
  initials: string;
  color: string;
  size?: number;
}) {
  return (
    <div
      style={{ width: size, height: size, backgroundColor: color }}
      className="rounded-full flex items-center justify-center text-white font-extrabold text-[17px] shrink-0 select-none shadow-sm"
      aria-hidden="true"
    >
      {initials}
    </div>
  );
}

export function EmptyState({
  emoji,
  title,
  actionLabel,
  onAction,
}: {
  emoji: string;
  title: string;
  actionLabel: string;
  onAction: () => void;
}) {
  return (
    <Card className="text-center py-8 px-6 flex flex-col items-center gap-4">
      <div className="w-16 h-16 rounded-full bg-[#FAF8F3] flex items-center justify-center text-3xl">
        {emoji}
      </div>
      <p className="text-[18px] font-bold text-[#1F2937]">{title}</p>
      <Button variant="secondary" onClick={onAction} className="max-w-[240px]">
        {actionLabel}
      </Button>
    </Card>
  );
}
