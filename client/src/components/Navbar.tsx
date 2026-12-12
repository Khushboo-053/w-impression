import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { ArrowRight, LayoutDashboard, Menu, PackageSearch, X } from 'lucide-react';
import { SpectrumBar } from './SpectrumBar';

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const next = window.scrollY > 24;
      setScrolled((prev) => (prev === next ? prev : next));
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navLinkClass = (isActive: boolean) =>
    `rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors duration-200 ${
      scrolled
        ? isActive
          ? 'bg-[#292d6e]/10 font-semibold text-[#292d6e]'
          : 'text-[#292d6e]/85 hover:bg-[#292d6e]/8 hover:text-[#292d6e]'
        : isActive
          ? 'bg-white/18 font-semibold text-white'
          : 'text-white/90 hover:bg-white/12 hover:text-white'
    }`;

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ease-out ${
        scrolled
          ? 'border-b border-slate-200/90 bg-white/95 text-[#292d6e] shadow-[0_8px_30px_rgba(23,24,43,0.08)] backdrop-blur-md'
          : 'border-b border-white/15 bg-[#292d6e] text-white'
      }`}
    >
      <SpectrumBar className="h-1" />

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
        {/* Brand Logo with high contrast in both blue and white header states */}
        <Link
          to="/"
          className="flex shrink-0 items-center gap-2.5 focus:outline-none"
          onClick={() => setMobileOpen(false)}
        >
          <span
            className={`inline-flex items-center rounded-xl px-2.5 py-1 transition-all duration-300 ${
              scrolled
                ? 'bg-transparent shadow-none ring-0'
                : 'bg-white shadow-sm ring-1 ring-white/25'
            }`}
          >
            <img
              src="/images/wimpression-logo.png"
              alt="WIMPRESSION Technologies logo"
              className="h-9 w-auto object-contain sm:h-10"
            />
          </span>

          <div className="hidden leading-tight xl:block">
            <span
              className={`font-display block text-sm font-bold tracking-tight transition-colors duration-300 ${
                scrolled ? 'text-[#292d6e]' : 'text-white'
              }`}
            >
              WIMPRESSION Technologies
            </span>
            <span
              className={`block text-[10px] font-semibold tracking-wider uppercase transition-colors duration-300 ${
                scrolled ? 'text-[#5c88be]' : 'text-slate-200'
              }`}
            >
              Creative · Production · Technology
            </span>
          </div>
        </Link>

        {/* Desktop Navigation: Home | Services | CRM | Check My Orders | About Us | Contact */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-0.5 lg:flex"
        >
          <NavLink to="/" end className={({ isActive }) => navLinkClass(isActive)}>
            Home
          </NavLink>

          <NavLink to="/services" className={({ isActive }) => navLinkClass(isActive)}>
            Services
          </NavLink>

          <NavLink
            to="/crm"
            className={({ isActive }) =>
              `inline-flex items-center gap-1.5 ${navLinkClass(isActive)}`
            }
          >
            <LayoutDashboard className="h-3.5 w-3.5 opacity-80" />
            CRM
          </NavLink>

          <NavLink
            to="/check-my-orders"
            className={({ isActive }) =>
              `mx-0.5 inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors duration-200 ${
                scrolled
                  ? isActive
                    ? 'border-[#292d6e] bg-[#292d6e]/10 font-semibold text-[#292d6e]'
                    : 'border-[#292d6e]/20 bg-[#292d6e]/5 text-[#292d6e] hover:border-[#292d6e]/40 hover:bg-[#292d6e]/10'
                  : isActive
                    ? 'border-white/50 bg-white/18 font-semibold text-white'
                    : 'border-white/25 bg-white/10 text-white hover:bg-white/20'
              }`
            }
          >
            <PackageSearch
              className={`h-4 w-4 transition-colors duration-200 ${
                scrolled ? 'text-[#292d6e]' : 'text-[#eab636]'
              }`}
            />
            Check My Orders
          </NavLink>

          <NavLink to="/about" className={({ isActive }) => navLinkClass(isActive)}>
            About Us
          </NavLink>

          <NavLink to="/contact" className={({ isActive }) => navLinkClass(isActive)}>
            Contact
          </NavLink>
        </nav>

        <div className="flex shrink-0 items-center gap-2.5">
          <Link
            to="/contact#enquiry"
            className={`hidden items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold whitespace-nowrap shadow-sm transition-all duration-200 sm:inline-flex ${
              scrolled
                ? 'bg-[#292d6e] text-white hover:bg-[#1d2154] hover:shadow-md'
                : 'bg-white text-[#292d6e] hover:bg-slate-100 hover:shadow-md'
            }`}
          >
            Request Consultation
            <ArrowRight className="h-4 w-4" />
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label="Toggle navigation menu"
            className={`inline-flex items-center justify-center rounded-lg border p-2 transition-colors duration-200 lg:hidden ${
              scrolled
                ? 'border-[#292d6e]/25 text-[#292d6e] hover:bg-[#292d6e]/8'
                : 'border-white/25 text-white hover:bg-white/15'
            }`}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className={`border-t px-4 py-4 shadow-lg transition-colors duration-200 lg:hidden ${
            scrolled
              ? 'border-slate-200 bg-white text-[#292d6e]'
              : 'border-white/15 bg-[#23275f] text-white'
          }`}
        >
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1.5">
            {[
              { label: 'Home', to: '/', end: true },
              { label: 'Services', to: '/services', end: false },
              { label: 'CRM (Project Showcase)', to: '/crm', end: false },
              { label: 'Check My Orders', to: '/check-my-orders', end: false },
              { label: 'About Us', to: '/about', end: false },
              { label: 'Contact', to: '/contact', end: false },
            ].map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-lg px-3.5 py-2.5 text-sm font-medium ${
                    scrolled
                      ? isActive
                        ? 'bg-[#292d6e]/10 font-semibold text-[#292d6e]'
                        : 'text-[#292d6e]/85 hover:bg-slate-100'
                      : isActive
                        ? 'bg-white/18 font-semibold text-white'
                        : 'text-white/90 hover:bg-white/10'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}

            <Link
              to="/contact#enquiry"
              onClick={() => setMobileOpen(false)}
              className={`mt-2 inline-flex items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold ${
                scrolled
                  ? 'bg-[#292d6e] text-white'
                  : 'bg-white text-[#292d6e]'
              }`}
            >
              Request Consultation
              <ArrowRight className="h-4 w-4" />
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
