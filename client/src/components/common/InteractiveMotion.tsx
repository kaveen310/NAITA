import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Megaphone } from 'lucide-react';

interface InteractiveHeroCanvasProps {
  mousePos: { x: number; y: number };
}

/**
 * Interactive particle constellation canvas responding smoothly to cursor position.
 */
export const InteractiveHeroCanvas: React.FC<InteractiveHeroCanvasProps> = ({ mousePos }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mouseRef = useRef(mousePos);
  mouseRef.current = mousePos;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let animId = 0;
    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const particles = Array.from({ length: 36 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.48,
      vy: (Math.random() - 0.5) * 0.48,
      r: Math.random() * 2 + 1.2,
    }));

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const mx = mouseRef.current.x;
      const my = mouseRef.current.y;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(248, 176, 0, 0.58)';
        ctx.fill();

        const dm = Math.hypot(p.x - mx, p.y - my);
        if (dm < 180) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(mx, my);
          ctx.strokeStyle = `rgba(248, 176, 0, ${(1 - dm / 180) * 0.38})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const d = Math.hypot(p.x - q.x, p.y - q.y);
          if (d < 120) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(255, 255, 255, ${(1 - d / 120) * 0.18})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }
      animId = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none z-[2]"
      aria-hidden="true"
    />
  );
};

/**
 * Subtle viewport-wide ambient cursor spotlight for interactive responsiveness.
 */
export const InteractiveCursorGlow: React.FC = () => {
  const [coords, setCoords] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const onMove = (e: MouseEvent) => {
      setCoords({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  if (!coords) return null;

  return (
    <div
      className="fixed inset-0 pointer-events-none z-30 transition-opacity duration-300"
      aria-hidden="true"
      style={{
        background: `radial-gradient(420px circle at ${coords.x}px ${coords.y}px, rgba(248, 176, 0, 0.08), rgba(0, 104, 168, 0.04) 45%, transparent 70%)`,
      }}
    />
  );
};

/**
 * Interactive 3D perspective tilt card with pointer glare sheen.
 */
export const TiltCard: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = '',
}) => {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 7,
      ry: (px - 0.5) * 7,
      gx: px * 100,
      gy: py * 100,
      active: true,
    });
  };

  const handleLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  };

  return (
    <div
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={`relative transition-transform duration-200 ease-out ${className}`}
      style={{
        transform: tilt.active
          ? `perspective(950px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) scale3d(1.01,1.01,1.01)`
          : 'perspective(950px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)',
      }}
    >
      {tilt.active && (
        <div
          className="absolute inset-0 rounded-2xl pointer-events-none z-20"
          style={{
            background: `radial-gradient(280px circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.22), transparent 65%)`,
          }}
        />
      )}
      {children}
    </div>
  );
};

/**
 * Scroll-triggered entrance wrapper using IntersectionObserver.
 */
export const ScrollReveal: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = '',
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setVisible(true);
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { threshold: 0.08 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`transition-all duration-700 ease-out ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
      } ${className}`}
    >
      {children}
    </div>
  );
};

/**
 * Top Reading / Scroll Progress Indicator
 */
export const ScrollProgressBar: React.FC = () => {
  const [pct, setPct] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      setPct(h > 0 ? Math.min(100, Math.round((window.scrollY / h) * 100)) : 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="fixed top-0 left-0 right-0 h-[3px] z-[60] bg-transparent pointer-events-none">
      <div
        className="h-full bg-gradient-to-r from-naita-gold via-rose-500 to-naita-blue transition-all duration-150"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
};

/**
 * Interactive Admissions & Notices Live Ticker Bar (pauses on hover)
 */
export const AdmissionsTicker: React.FC = () => {
  const items = [
    { text: '2026–2027 Online Course Applications Now Open Island-Wide', to: '/register' },
    { text: 'NVQ-RPL Certification: Convert Workplace Experience into Official NVQ Qualifications', to: '/rpl' },
    { text: 'AETI 2027 Apprentice Recruitment & National Institute Programmes', to: '/news' },
    { text: 'Track Your Submitted Application Status Online Instantly', to: '/application-status' },
  ];

  return (
    <div className="bg-gradient-to-r from-[#F8B000] via-amber-300 to-[#F8B000] text-naita-ink border-y border-amber-500/35 overflow-hidden py-1.5 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 flex items-center gap-3">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-naita-maroon text-white text-[10px] font-extrabold uppercase tracking-wider shrink-0 shadow-xs">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-naita-gold opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-naita-gold" />
          </span>
          <Megaphone className="w-3 h-3 text-naita-gold" /> LIVE UPDATES
        </span>
        <div className="overflow-hidden flex-1">
          <div className="animate-ticker flex items-center gap-10 text-xs font-bold whitespace-nowrap">
            {[...items, ...items].map((it, idx) => (
              <Link
                key={idx}
                to={it.to}
                className="inline-flex items-center gap-2 hover:text-naita-maroon transition"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-naita-maroon" />
                <span>{it.text}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
