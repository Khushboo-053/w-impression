import { useState, type MouseEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Cpu, Layers, PackageSearch, Palette, TrendingUp } from 'lucide-react';

interface Hero3DShowcaseProps {
  activeServices: number;
  categoriesCount: number;
}

export function Hero3DShowcase({
  activeServices,
  categoriesCount,
}: Hero3DShowcaseProps) {
  const [tilt, setTilt] = useState({ rx: 3, ry: -5 });

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Number((-y * 10).toFixed(2)),
      ry: Number((x * 12).toFixed(2)),
    });
  };

  const resetTilt = () => {
    setTilt({ rx: 3, ry: -5 });
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={resetTilt}
      className="scene-3d relative mx-auto w-full max-w-xl px-2 py-4 sm:px-4 sm:py-6"
    >
      {/* Subtle 3D Ambient Layer Behind Main Frame */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-4 rounded-3xl bg-gradient-to-tr from-[#292d6e]/15 via-[#5c88be]/20 to-[#292d6e]/10 blur-2xl"
      />

      {/* Main 3D Interactive Studio Stage */}
      <div
        className="preserve-3d relative rounded-3xl border border-[#292d6e]/15 bg-white p-5 shadow-[0_32px_70px_-15px_rgba(41,45,110,0.22),0_10px_25px_-8px_rgba(23,24,43,0.08)] transition-transform duration-300 ease-out sm:p-7"
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        }}
      >
        {/* Decorative Floating 3D Geometric Accents */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-4 -right-3 hidden h-14 w-14 rounded-2xl border border-white/60 bg-gradient-to-br from-[#292d6e] to-[#5c88be] shadow-xl sm:block"
          style={{ transform: 'translateZ(28px) rotate(14deg)' }}
        />
        <div
          aria-hidden="true"
          className="animate-float-reverse pointer-events-none absolute -bottom-3 -left-3 hidden h-10 w-10 rounded-full border-2 border-white bg-gradient-to-tr from-[#eab636] to-[#cb4d3e] shadow-lg sm:block"
          style={{ transform: 'translateZ(34px)' }}
        />

        {/* Top Header Inside 3D Studio Stage */}
        <div
          className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-4"
          style={{ transform: 'translateZ(18px)' }}
        >
          <div>
            <span className="font-mono-code block text-[11px] font-bold tracking-wider text-[#5c88be] uppercase">
              Studio Architecture
            </span>
            <span className="font-display mt-0.5 block text-sm font-bold text-[#17182b]">
              ONE INTEGRATED COMPANY
            </span>
          </div>
          <span className="rounded-lg border border-[#292d6e]/15 bg-[#292d6e]/8 px-2.5 py-1 font-mono-code text-[11px] font-bold text-[#292d6e]">
            EST. 2014
          </span>
        </div>

        {/* Depth Layer 2: Distinct Floating Philosophy Cards */}
        <div
          className="preserve-3d mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-3.5"
          style={{ transform: 'translateZ(30px)' }}
        >
          <div className="animate-float-slow rounded-2xl border border-slate-200 border-l-4 border-l-[#292d6e] bg-[#f8faff] p-4 shadow-[0_10px_24px_-8px_rgba(41,45,110,0.14)]">
            <div className="flex items-center justify-between">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#292d6e] text-white shadow-xs">
                <Palette className="h-4 w-4" />
              </span>
              <span className="font-mono-code text-[11px] font-bold text-[#292d6e]">
                01
              </span>
            </div>
            <p className="font-display mt-3 text-sm font-bold text-[#17182b]">
              CREATE
            </p>
            <p className="mt-0.5 text-xs font-medium text-slate-600">
              Brand Identity &amp; Visual Design
            </p>
          </div>

          <div
            className="animate-float-reverse rounded-2xl border border-slate-200 border-l-4 border-l-[#cb4d3e] bg-[#fffaf9] p-4 shadow-[0_10px_24px_-8px_rgba(203,77,62,0.14)]"
            style={{ animationDelay: '0.5s' }}
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#cb4d3e] text-white shadow-xs">
                <Layers className="h-4 w-4" />
              </span>
              <span className="font-mono-code text-[11px] font-bold text-[#cb4d3e]">
                02
              </span>
            </div>
            <p className="font-display mt-3 text-sm font-bold text-[#17182b]">
              PRODUCE
            </p>
            <p className="mt-0.5 text-xs font-medium text-slate-600">
              Print, Packaging, Signage &amp; 3D
            </p>
          </div>

          <div
            className="animate-float-reverse rounded-2xl border border-slate-200 border-l-4 border-l-[#5c88be] bg-[#f6fafe] p-4 shadow-[0_10px_24px_-8px_rgba(92,136,190,0.18)]"
            style={{ animationDelay: '0.9s' }}
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#5c88be] text-white shadow-xs">
                <Cpu className="h-4 w-4" />
              </span>
              <span className="font-mono-code text-[11px] font-bold text-[#292d6e]">
                03
              </span>
            </div>
            <p className="font-display mt-3 text-sm font-bold text-[#17182b]">
              DIGITISE
            </p>
            <p className="mt-0.5 text-xs font-medium text-slate-600">
              Websites, Software &amp; Custom ERP
            </p>
          </div>

          <div
            className="animate-float-slow rounded-2xl border border-slate-200 border-l-4 border-l-[#77a44f] bg-[#f8fbf5] p-4 shadow-[0_10px_24px_-8px_rgba(119,164,79,0.16)]"
            style={{ animationDelay: '0.25s' }}
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#77a44f] text-white shadow-xs">
                <TrendingUp className="h-4 w-4" />
              </span>
              <span className="font-mono-code text-[11px] font-bold text-[#3f6b24]">
                04
              </span>
            </div>
            <p className="font-display mt-3 text-sm font-bold text-[#17182b]">
              GROW
            </p>
            <p className="mt-0.5 text-xs font-medium text-slate-600">
              Digital Marketing &amp; Media
            </p>
          </div>
        </div>

        {/* Depth Layer 3: High-Contrast CRM & Catalogue Strip */}
        <div
          className="mt-5 flex flex-col justify-between gap-3 rounded-2xl bg-[#292d6e] p-4 text-white shadow-[0_18px_36px_-10px_rgba(41,45,110,0.45)] sm:flex-row sm:items-center"
          style={{ transform: 'translateZ(46px)' }}
        >
          <div>
            <span className="font-display block text-base font-bold text-white">
              {activeServices} Active Services · {categoriesCount || 9} Categories
            </span>
            <span className="mt-0.5 block text-xs text-slate-200">
              Unified studio service catalogue
            </span>
          </div>

          <Link
            to="/check-my-orders"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-bold text-[#292d6e] shadow-sm transition-colors hover:bg-slate-100"
          >
            <PackageSearch className="h-3.5 w-3.5" />
            Check My Orders
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
