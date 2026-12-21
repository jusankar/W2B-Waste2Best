import React, { useState } from 'react';
import {
  Car,
  Cpu,
  Droplets,
  Laptop,
  Monitor,
  Settings,
  Tv,
  Waves,
  Zap,
} from 'lucide-react';

interface ItemMediaProps {
  imageUrl?: string;
  illustrationKey?: string;
  category?: string;
  alt: string;
  className?: string;
}

export const ItemMedia: React.FC<ItemMediaProps> = ({
  imageUrl,
  illustrationKey,
  category,
  alt,
  className = 'w-full h-48',
}) => {
  const [imgError, setImgError] = useState(false);

  if (imageUrl && !imgError) {
    return (
      <div className={`overflow-hidden bg-slate-100 ${className}`}>
        <img
          src={imageUrl}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  const key = (illustrationKey || category || '').toLowerCase();

  let Icon = Settings;
  let bgClass = 'from-slate-100 via-slate-50 to-emerald-50/60';
  let iconColor = 'text-slate-700';

  if (key.includes('ro') || key.includes('purifier')) {
    Icon = Droplets;
    bgClass = 'from-sky-50 via-white to-teal-50';
    iconColor = 'text-teal-700';
  } else if (key.includes('wash')) {
    Icon = Waves;
    bgClass = 'from-slate-100 via-white to-sky-50';
    iconColor = 'text-blue-700';
  } else if (key.includes('microwave')) {
    Icon = Zap;
    bgClass = 'from-amber-50/70 via-white to-slate-100';
    iconColor = 'text-amber-700';
  } else if (key.includes('car') || key.includes('scooter') || key.includes('vehicle')) {
    Icon = Car;
    bgClass = 'from-blue-50/70 via-white to-slate-100';
    iconColor = 'text-blue-800';
  } else if (key.includes('tv')) {
    Icon = Tv;
    bgClass = 'from-slate-100 via-white to-indigo-50';
    iconColor = 'text-indigo-700';
  } else if (key.includes('laptop')) {
    Icon = Laptop;
    bgClass = 'from-emerald-50/60 via-white to-slate-100';
    iconColor = 'text-emerald-800';
  } else if (key.includes('desktop')) {
    Icon = Monitor;
    bgClass = 'from-slate-100 via-white to-blue-50';
    iconColor = 'text-slate-800';
  } else if (key.includes('electronics')) {
    Icon = Cpu;
    bgClass = 'from-slate-100 via-white to-teal-50';
    iconColor = 'text-teal-800';
  }

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br ${bgClass} flex flex-col items-center justify-center p-4 ${className}`}
      role="img"
      aria-label={alt}
    >
      <div className="absolute inset-0 opacity-30 pointer-events-none">
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id={`grid-${key.replace(/\W/g, '')}`} width="24" height="24" patternUnits="userSpaceOnUse">
              <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#94A3B8" strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#grid-${key.replace(/\W/g, '')})`} />
        </svg>
      </div>
      <div className={`relative z-10 w-14 h-14 rounded-xl bg-white/90 border border-slate-200/80 flex items-center justify-center shadow-xs ${iconColor}`}>
        <Icon className="w-7 h-7" strokeWidth={1.8} />
      </div>
      <span className="relative z-10 mt-2.5 text-xs font-medium text-slate-600 text-center max-w-[180px] truncate">
        {alt}
      </span>
    </div>
  );
};
