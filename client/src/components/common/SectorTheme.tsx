import React, { useEffect, useRef, useState } from 'react';
import {
  Car,
  Wrench,
  HeartPulse,
  Scissors,
  UtensilsCrossed,
  Zap,
  Sparkles,
  Laptop,
  Briefcase,
  HardHat,
  Sprout,
  BookOpen,
} from 'lucide-react';

export interface SectorVisual {
  icon: React.ComponentType<{ className?: string }>;
  badgeBg: string;
  badgeText: string;
  topBorder: string;
  glowHover: string;
}

export function getSectorVisual(sectorNameOrId: string | number): SectorVisual {
  const s = String(sectorNameOrId || '').toLowerCase();
  if (s.includes('auto') || s === '1') {
    return {
      icon: Car,
      badgeBg: 'bg-rose-100',
      badgeText: 'text-rose-800',
      topBorder: 'from-[#87212E] to-rose-500',
      glowHover: 'hover:border-rose-300',
    };
  }
  if (s.includes('metal') || s === '2') {
    return {
      icon: Wrench,
      badgeBg: 'bg-slate-100',
      badgeText: 'text-slate-800',
      topBorder: 'from-slate-700 to-slate-500',
      glowHover: 'hover:border-slate-400',
    };
  }
  if (s.includes('health') || s === '3') {
    return {
      icon: HeartPulse,
      badgeBg: 'bg-emerald-100',
      badgeText: 'text-emerald-800',
      topBorder: 'from-emerald-600 to-teal-500',
      glowHover: 'hover:border-emerald-300',
    };
  }
  if (s.includes('textile') || s.includes('garment') || s === '4') {
    return {
      icon: Scissors,
      badgeBg: 'bg-fuchsia-100',
      badgeText: 'text-fuchsia-800',
      topBorder: 'from-fuchsia-600 to-pink-500',
      glowHover: 'hover:border-fuchsia-300',
    };
  }
  if (s.includes('hotel') || s.includes('restaurant') || s === '5') {
    return {
      icon: UtensilsCrossed,
      badgeBg: 'bg-amber-100',
      badgeText: 'text-amber-800',
      topBorder: 'from-[#F8B000] to-orange-500',
      glowHover: 'hover:border-amber-300',
    };
  }
  if (s.includes('electrical') || s.includes('electronic') || s === '6') {
    return {
      icon: Zap,
      badgeBg: 'bg-yellow-100',
      badgeText: 'text-yellow-800',
      topBorder: 'from-amber-500 to-yellow-400',
      glowHover: 'hover:border-yellow-400',
    };
  }
  if (s.includes('personal') || s.includes('community') || s === '7') {
    return {
      icon: Sparkles,
      badgeBg: 'bg-purple-100',
      badgeText: 'text-purple-800',
      topBorder: 'from-purple-600 to-indigo-500',
      glowHover: 'hover:border-purple-300',
    };
  }
  if (s.includes('information') || s.includes('ict') || s === '8') {
    return {
      icon: Laptop,
      badgeBg: 'bg-sky-100',
      badgeText: 'text-[#0068A8]',
      topBorder: 'from-[#0068A8] to-cyan-500',
      glowHover: 'hover:border-sky-300',
    };
  }
  if (s.includes('office') || s === '9') {
    return {
      icon: Briefcase,
      badgeBg: 'bg-indigo-100',
      badgeText: 'text-indigo-800',
      topBorder: 'from-indigo-600 to-blue-500',
      glowHover: 'hover:border-indigo-300',
    };
  }
  if (s.includes('construction') || s === '10') {
    return {
      icon: HardHat,
      badgeBg: 'bg-orange-100',
      badgeText: 'text-orange-800',
      topBorder: 'from-orange-600 to-amber-500',
      glowHover: 'hover:border-orange-300',
    };
  }
  if (s.includes('agriculture') || s === '11') {
    return {
      icon: Sprout,
      badgeBg: 'bg-lime-100',
      badgeText: 'text-lime-800',
      topBorder: 'from-green-600 to-lime-500',
      glowHover: 'hover:border-lime-400',
    };
  }
  return {
    icon: BookOpen,
    badgeBg: 'bg-naita-maroon-tint',
    badgeText: 'text-naita-maroon',
    topBorder: 'from-[#87212E] to-[#F8B000]',
    glowHover: 'hover:border-naita-maroon',
  };
}

export const CountUpNumber: React.FC<{ target: number; durationMs?: number }> = ({
  target,
  durationMs = 950,
}) => {
  const [val, setVal] = useState(target);
  const started = useRef(false);
  const ref = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || started.current || !target) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setVal(target);
      return;
    }

    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !started.current) {
          started.current = true;
          const start = performance.now();
          const tick = (now: number) => {
            const p = Math.min(1, (now - start) / durationMs);
            const eased = 1 - Math.pow(1 - p, 3);
            setVal(Math.round(target * eased));
            if (p < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
          obs.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [target, durationMs]);

  return <span ref={ref}>{val.toLocaleString()}</span>;
};
