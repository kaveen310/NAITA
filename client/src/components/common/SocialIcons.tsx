import React from 'react';
import { SOCIAL_LINKS } from '../layout/Navbar';

interface SocialIconsProps {
  variant?: 'dark' | 'light';
  size?: 'sm' | 'md';
}

const BRAND_STYLES: Record<string, string> = {
  Facebook: 'bg-[#1877F2] hover:bg-[#145DBF] text-white',
  YouTube: 'bg-[#FF0000] hover:bg-[#CC0000] text-white',
  Instagram: 'bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] hover:opacity-90 text-white',
  TikTok: 'bg-black hover:bg-neutral-800 text-white ring-1 ring-cyan-400/50',
  X: 'bg-neutral-900 hover:bg-black text-white',
};

function renderBrandSvg(name: string, className: string) {
  switch (name) {
    case 'Facebook':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.7V4.9c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1V11H8v3h2.9v8h2.6z" />
        </svg>
      );
    case 'YouTube':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M21.6 7.2a2.7 2.7 0 0 0-1.9-1.9C18 4.8 12 4.8 12 4.8s-6 0-7.7.5A2.7 2.7 0 0 0 2.4 7.2 28.6 28.6 0 0 0 2 12a28.6 28.6 0 0 0 .4 4.8 2.7 2.7 0 0 0 1.9 1.9c1.7.5 7.7.5 7.7.5s6 0 7.7-.5a2.7 2.7 0 0 0 1.9-1.9A28.6 28.6 0 0 0 22 12a28.6 28.6 0 0 0-.4-4.8zM10 15.1V8.9L15.5 12 10 15.1z" />
        </svg>
      );
    case 'Instagram':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
          <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
        </svg>
      );
    case 'TikTok':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M19.6 6.6a4.8 4.8 0 0 1-3.8-4.4V2h-3.1v13.7a2.9 2.9 0 1 1-2-2.7V9.8a6 6 0 1 0 5.1 5.9V8.7a7.8 7.8 0 0 0 4.6 1.5V7.1c-.3 0-.6-.2-.8-.5z" />
        </svg>
      );
    case 'X':
    default:
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      );
  }
}

export const SocialIcons: React.FC<SocialIconsProps> = ({ size = 'md' }) => {
  const btnDim = size === 'sm' ? 'w-8 h-8 rounded-lg' : 'w-9 h-9 rounded-xl';
  const svgDim = size === 'sm' ? 'w-4 h-4' : 'w-4.5 h-4.5';

  return (
    <div className="flex flex-wrap items-center gap-2">
      {SOCIAL_LINKS.map((s) => (
        <a
          key={s.name}
          href={s.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`NAITA Official ${s.name}`}
          title={s.name}
          className={`${btnDim} ${BRAND_STYLES[s.name] || 'bg-naita-maroon text-white'} inline-flex items-center justify-center shadow-sm hover:scale-110 hover:shadow-md transition-all duration-200`}
        >
          {renderBrandSvg(s.name, svgDim)}
        </a>
      ))}
    </div>
  );
};
