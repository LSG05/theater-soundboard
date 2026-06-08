import React from 'react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface SoundButtonProps {
  id: string; // Add id to show number
  title: string;
  color?: 'blue' | 'green' | 'yellow' | 'purple' | 'gray' | 'red';
  isPlaying?: boolean;
  onClick?: () => void;
}

export default function SoundButton({
  id,
  title,
  color = 'gray',
  isPlaying = false,
  onClick,
}: SoundButtonProps) {
  const borderStyles = {
    blue: 'border-blue-500',
    green: 'border-emerald-500',
    yellow: 'border-amber-500',
    purple: 'border-purple-500',
    gray: 'border-zinc-700',
    red: 'border-red-500',
  };

  const activeStyles = {
    blue: 'bg-blue-900/10 border-blue-400 ring-2 ring-blue-500/20',
    green: 'bg-emerald-900/10 border-emerald-400 ring-2 ring-emerald-500/20',
    yellow: 'bg-amber-900/10 border-amber-400 ring-2 ring-amber-500/20',
    purple: 'bg-purple-900/10 border-purple-400 ring-2 ring-purple-500/20',
    gray: 'bg-zinc-800/50 border-zinc-500 ring-2 ring-zinc-500/20',
    red: 'bg-red-900/10 border-red-400 ring-2 ring-red-500/20',
  };

  const progressColors = {
    blue: 'bg-blue-500',
    green: 'bg-emerald-500',
    yellow: 'bg-amber-500',
    purple: 'bg-purple-500',
    gray: 'bg-zinc-500',
    red: 'bg-red-500',
  };

  const labelColors = {
    blue: 'text-blue-400',
    green: 'text-emerald-400',
    yellow: 'text-amber-400',
    purple: 'text-purple-400',
    gray: 'text-zinc-500',
    red: 'text-red-400',
  };

  return (
    <button
      onClick={onClick}
      className={cn(
        'w-full h-full bg-zinc-900 border-l-4 rounded-r shadow-md p-4 flex flex-col justify-between text-left',
        'transition-all duration-100 ease-in-out active:scale-[0.98] outline-none',
        borderStyles[color],
        isPlaying && activeStyles[color]
      )}
    >
      <span className={cn('text-[10px] font-mono', isPlaying ? labelColors[color] : 'text-zinc-500')}>
        {id.padStart(2, '0')} / SOUND
      </span>
      <p className={cn('text-center font-bold tracking-wide uppercase text-sm sm:text-base leading-tight break-words line-clamp-2 w-full px-1', isPlaying ? 'text-zinc-100' : 'text-zinc-200')}>
        {title}
      </p>
      <div className="w-full bg-zinc-800 h-1 rounded-full overflow-hidden">
        {isPlaying && (
          <div className={cn('h-full w-full origin-left animate-pulse', progressColors[color])} style={{ animationDuration: '2s' }}></div>
        )}
      </div>
    </button>
  );
}
