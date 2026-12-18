import { useId } from 'react';
import { cn } from '@/lib/utils';

export interface PoolOutLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'size-7',
  md: 'size-8',
  lg: 'size-11',
};

const WORDMARK_CLASSES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'text-sm font-semibold tracking-tight',
  md: 'text-base font-semibold tracking-tight',
  lg: 'text-xl font-bold tracking-tight',
};

export function PoolOutLogo({
  size = 'md',
  showWordmark = false,
  className,
}: PoolOutLogoProps) {
  const uid = useId().replace(/:/g, '');
  const bgId = `poolout-bg-${uid}`;
  const accentId = `poolout-accent-${uid}`;
  const ringId = `poolout-ring-${uid}`;

  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className={cn('shrink-0 drop-shadow-xs', SIZE_CLASSES[size])}
      >
        <defs>
          <linearGradient
            id={bgId}
            x1="6"
            y1="6"
            x2="58"
            y2="58"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#111827" />
            <stop offset="100%" stopColor="#090D16" />
          </linearGradient>
          <linearGradient
            id={accentId}
            x1="12"
            y1="50"
            x2="52"
            y2="12"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="55%" stopColor="#34D399" />
            <stop offset="100%" stopColor="#A7F3D0" />
          </linearGradient>
          <linearGradient
            id={ringId}
            x1="10"
            y1="54"
            x2="54"
            y2="10"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#34D399" stopOpacity="0.85" />
          </linearGradient>
        </defs>

        <rect
          x="2"
          y="2"
          width="60"
          height="60"
          rx="16"
          fill={`url(#${bgId})`}
          stroke={`url(#${ringId})`}
          strokeWidth="2"
        />

        <path
          d="M 48.5 31.5 A 17 17 0 1 1 32.5 15.5"
          stroke={`url(#${ringId})`}
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d="M 20 40 C 23 31, 31 27, 45 19"
          stroke={`url(#${accentId})`}
          strokeWidth="3.8"
          strokeLinecap="round"
        />
        <path
          d="M 30 45 C 34 38, 38 30, 45 19"
          stroke={`url(#${accentId})`}
          strokeWidth="3.4"
          strokeLinecap="round"
          strokeOpacity="0.82"
        />
        <path
          d="M 37.5 18.5 L 46.2 17.8 L 45.5 26.5"
          stroke={`url(#${accentId})`}
          strokeWidth="3.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        <circle cx="19.5" cy="40.5" r="4.2" fill="#38BDF8" />
        <circle cx="29.5" cy="45.5" r="3.6" fill="#34D399" />
      </svg>

      {showWordmark && (
        <span className={WORDMARK_CLASSES[size]}>
          Pool<span className="text-sky-300">Out</span>
        </span>
      )}
    </span>
  );
}
