import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Layers,
  Lock,
  MapPin,
  PackageSearch,
  Phone,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { BrandPhilosophySection } from '../components/BrandPhilosophySection';
import { Hero3DShowcase } from '../components/Hero3DShowcase';
import { PartnershipModelsSection } from '../components/PartnershipModelsSection';
import { api } from '../lib/api';
import type { Category } from '../types';

export function HomePage() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeServiceCount, setActiveServiceCount] = useState<number>(78);
  const [loading, setLoading] = useState(true);

  const [quickOrderNumber, setQuickOrderNumber] = useState('');
  const [quickPhone, setQuickPhone] = useState('');

  useEffect(() => {
    let mounted = true;
    Promise.all([api.getCompany(), api.getCategories()])
      .then(([compRes, catRes]) => {
        if (!mounted) return;
        setActiveServiceCount(compRes.stats.activeServices);
        setCategories(catRes.categories);
      })
      .catch(() => {})
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const handleQuickOrderSubmit = (e: FormEvent) => {
    e.preventDefault();
    const sp = new URLSearchParams();
    if (quickOrderNumber.trim()) sp.set('order', quickOrderNumber.trim());
    if (quickPhone.trim()) sp.set('phone', quickPhone.trim());
    const qs = sp.toString();
    navigate(`/check-my-orders${qs ? `?${qs}` : ''}`);
  };

  return (
    <div>
      {/* 2. HERO SECTION — LIGHT BLUE & WHITE PALETTE WITH HIGH-CONTRAST NAVY TYPOGRAPHY & 3D STAGE */}
      <section className="relative overflow-hidden border-b border-slate-200/80 bg-gradient-to-br from-[#f4f7fc] via-white to-[#e8effb] text-[#17182b]">
        {/* Subtle Light Architectural Grid Overlay */}
        <div
          aria-hidden="true"
          className="studio-grid-light pointer-events-none absolute inset-0"
        />
        {/* Soft Ambient Blue Glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-0 h-[26rem] w-[26rem] rounded-full opacity-40 blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(92,136,190,0.32) 0%, rgba(41,45,110,0.08) 55%, transparent 75%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-0 h-72 w-72 rounded-full opacity-35 blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(41,45,110,0.14) 0%, rgba(92,136,190,0.1) 50%, transparent 75%)',
          }}
        />

        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-20">
          {/* Left Column: High-Contrast Text Content */}
          <div className="animate-fade-up lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#292d6e]/15 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#292d6e] shadow-xs">
              <Sparkles className="h-3.5 w-3.5 text-[#5c88be]" />
              <span>One Integrated Studio · Baramulla / Sopore, J&amp;K · Est. 2014</span>
            </div>

            <h1 className="font-display mt-5 text-3xl font-extrabold tracking-tight text-[#17182b] sm:text-5xl lg:text-[3.35rem] lg:leading-[1.1]">
              A Multidisciplinary{' '}
              <span className="text-[#292d6e]">
                Creative, Production &amp; Technology
              </span>{' '}
              Studio.
            </h1>

            <p className="font-mono-code mt-5 inline-flex flex-wrap items-center gap-2 rounded-lg bg-[#292d6e]/8 px-3 py-1.5 text-xs font-bold tracking-widest text-[#292d6e] uppercase sm:text-sm">
              CREATE · PRODUCE · DIGITISE · GROW
            </p>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-700 sm:text-lg">
              From brand identity, commercial labels, packaging, signage, and 3D prototyping to websites, digital marketing, photography, and custom ERP software—delivered together by one unified company.
            </p>

            {/* Primary & Secondary Hero Actions */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/contact#enquiry"
                className="inline-flex items-center gap-2 rounded-xl bg-[#292d6e] px-6 py-3.5 text-sm font-bold text-white shadow-[0_12px_28px_-8px_rgba(41,45,110,0.45)] transition-all hover:-translate-y-0.5 hover:bg-[#1e2257]"
              >
                Request Consultation
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/check-my-orders"
                className="inline-flex items-center gap-2 rounded-xl border-2 border-[#292d6e] bg-white px-6 py-3 text-sm font-bold text-[#292d6e] shadow-xs transition-all hover:-translate-y-0.5 hover:bg-[#292d6e]/6"
              >
                <PackageSearch className="h-4 w-4" />
                Check My Orders
              </Link>
            </div>
          </div>

          {/* Right Column: High-Contrast 3D Studio Visual */}
          <div className="animate-fade-up lg:col-span-6">
            <Hero3DShowcase
              activeServices={activeServiceCount}
              categoriesCount={categories.length || 9}
            />
          </div>
        </div>
      </section>

      {/* 3. BRAND PHILOSOPHY: CREATE. PRODUCE. DIGITISE. GROW. */}
      <BrandPhilosophySection />

      {/* 4. UNIFIED SERVICES OVERVIEW */}
      <section className="border-t border-slate-200 bg-[#fcfcfd] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-3xl">
              <span className="font-mono-code inline-flex items-center rounded-full bg-[#292d6e]/10 px-3 py-1 text-xs font-semibold tracking-wider text-[#292d6e] uppercase">
                Unified Service Catalogue
              </span>
              <h2 className="font-display mt-3 text-3xl font-bold text-[#17182b] sm:text-4xl">
                Nine Service Categories Within One Integrated Company
              </h2>
              <p className="mt-3 text-base text-slate-600">
                WIMPRESSION operates without separate division silos. Explore all {activeServiceCount} active catalogue services organised cleanly across nine unified categories.
              </p>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-2 rounded-xl bg-[#292d6e] px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#1e2257]"
            >
              Browse All {activeServiceCount} Services
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-44 animate-pulse rounded-2xl border border-slate-200 bg-slate-100"
                />
              ))}
            </div>
          ) : (
            <div className="scene-3d mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/services?category=${encodeURIComponent(cat.slug)}`}
                  className="card-3d-hover group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs hover:border-[#292d6e]"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono-code rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-[#292d6e]">
                        {cat.excelCode}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                        <Layers className="h-3.5 w-3.5 text-[#5c88be]" />
                        {cat.serviceCount ?? 0} Active Services
                      </span>
                    </div>
                    <h3 className="font-display mt-4 text-lg font-bold text-[#17182b] group-hover:text-[#292d6e]">
                      {cat.name}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {cat.description}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center gap-1.5 text-xs font-semibold text-[#292d6e]">
                    Explore category
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 5. HOW WE PARTNER */}
      <PartnershipModelsSection />

      {/* 6. CRM / CHECK MY ORDER PREVIEW */}
      <section className="relative overflow-hidden bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <span className="font-mono-code inline-flex items-center gap-1.5 rounded-full bg-[#292d6e]/10 px-3 py-1 text-xs font-semibold tracking-wider text-[#292d6e] uppercase">
                <PackageSearch className="h-3.5 w-3.5" />
                Customer Order Tracking
              </span>
              <h2 className="font-display mt-3 text-3xl font-bold text-[#17182b] sm:text-4xl">
                Check My Orders Online
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-600">
                Dedicated customer order tracking built to follow the WIMPRESSION Website &amp; CRM Connection Plan. Also explore our separate{' '}
                <Link to="/crm" className="font-semibold text-[#292d6e] underline">
                  CRM &amp; Software Project Showcase
                </Link>
                .
              </p>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {[
                  'Order Number & Phone verification',
                  'Backend-only CRM API routing',
                  'Privacy-safe mismatch handling',
                  'Demo Mode with Sample Data ready',
                ].map((item) => (
                  <div
                    key={item}
                    className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-semibold text-slate-700"
                  >
                    <ShieldCheck className="h-4 w-4 shrink-0 text-[#77a44f]" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  to="/check-my-orders"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#292d6e] px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#1e2257]"
                >
                  Open Check My Orders Page
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/crm"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#292d6e]/25 bg-white px-5 py-3 text-sm font-semibold text-[#292d6e] hover:bg-slate-50"
                >
                  View CRM Project Showcase
                </Link>
              </div>
            </div>

            {/* Layered 3D Interactive CRM Lookup Preview Card */}
            <div className="scene-3d lg:col-span-6">
              <div className="card-3d-hover relative rounded-3xl border border-slate-200 bg-gradient-to-br from-[#f8faff] via-white to-slate-50 p-7 shadow-[0_24px_60px_-20px_rgba(41,45,110,0.18)] sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-4">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#292d6e] text-white">
                      <Lock className="h-4 w-4" />
                    </span>
                    <div>
                      <span className="font-display block text-sm font-bold text-[#17182b]">
                        Check My Orders
                      </span>
                      <span className="block text-[11px] text-slate-500">
                        Demonstration Mode — Sample Data Only
                      </span>
                    </div>
                  </div>
                  <span className="font-mono-code rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-semibold text-amber-900">
                    CRM CONFIGURABLE
                  </span>
                </div>

                <form onSubmit={handleQuickOrderSubmit} className="mt-5 space-y-4">
                  <div>
                    <label
                      htmlFor="home-ord-num"
                      className="block text-xs font-semibold tracking-wide text-slate-700 uppercase"
                    >
                      Order Number
                    </label>
                    <input
                      id="home-ord-num"
                      type="text"
                      value={quickOrderNumber}
                      onChange={(e) => setQuickOrderNumber(e.target.value)}
                      placeholder="e.g., WIMP-2026-1001"
                      className="font-mono-code mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm uppercase outline-none focus:border-[#292d6e] focus:ring-2 focus:ring-[#292d6e]/15"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="home-ord-phone"
                      className="block text-xs font-semibold tracking-wide text-slate-700 uppercase"
                    >
                      Registered Phone Number
                    </label>
                    <div className="relative mt-1.5">
                      <Phone className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="home-ord-phone"
                        type="tel"
                        value={quickPhone}
                        onChange={(e) => setQuickPhone(e.target.value)}
                        placeholder="e.g., 9876543210"
                        className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-3.5 pl-10 text-sm outline-none focus:border-[#292d6e] focus:ring-2 focus:ring-[#292d6e]/15"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#292d6e] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1e2257]"
                  >
                    <PackageSearch className="h-4 w-4" />
                    Check My Order Status
                  </button>
                </form>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-4 text-xs text-slate-500">
                  <span>Try sample demo order:</span>
                  <Link
                    to="/check-my-orders?order=WIMP-2026-1001&phone=9876543210"
                    className="font-mono-code font-semibold text-[#292d6e] hover:underline"
                  >
                    WIMP-2026-1001 / 9876543210 →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. ABOUT WIMPRESSION */}
      <section className="border-t border-slate-200 bg-slate-50/80 py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-7">
            <span className="font-mono-code inline-flex items-center rounded-full bg-white px-3 py-1 text-xs font-semibold tracking-wider text-[#292d6e] uppercase ring-1 ring-slate-200">
              About WIMPRESSION
            </span>
            <h2 className="font-display mt-3 text-3xl font-bold text-[#17182b] sm:text-4xl">
              One Integrated Studio in Jammu &amp; Kashmir Since 2014
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-600">
              WIMPRESSION Technologies simplifies how businesses design, produce, digitise, and grow. Based in Sideeq Colony, Model Town A Road, Baramulla / Sopore, our studio brings creative branding, printing &amp; packaging, signage fabrication, 3D prototyping, photography, web development, digital growth, and custom ERP automation together under one roof.
            </p>

            <div className="mt-6 flex flex-wrap gap-4 text-sm text-slate-700">
              <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 shadow-xs">
                <Building2 className="h-4 w-4 text-[#292d6e]" />
                <span>One Integrated Company</span>
              </div>
              <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 shadow-xs">
                <MapPin className="h-4 w-4 text-[#cb4d3e]" />
                <span>Baramulla / Sopore, J&amp;K</span>
              </div>
              <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 shadow-xs">
                <CheckCircle2 className="h-4 w-4 text-[#77a44f]" />
                <span>Est. 2014</span>
              </div>
            </div>

            <div className="mt-8">
              <Link
                to="/about"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#292d6e] hover:underline"
              >
                Read more about WIMPRESSION
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="scene-3d lg:col-span-5">
            <div className="card-3d-hover rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
              <h3 className="font-display text-lg font-bold text-[#17182b]">
                Verified Working Process
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Every studio engagement follows five clear stages:
              </p>
              <ol className="mt-5 space-y-3">
                {['Enquiry', 'Quotation', 'Design', 'Your approval', 'Delivery'].map(
                  (step, index) => (
                    <li
                      key={step}
                      className="flex items-center gap-3.5 rounded-xl bg-slate-50 px-4 py-3"
                    >
                      <span className="font-mono-code flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#292d6e] text-xs font-bold text-white">
                        0{index + 1}
                      </span>
                      <span className="text-sm font-semibold text-[#17182b]">
                        {step}
                      </span>
                    </li>
                  ),
                )}
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* 8. CONSULTATION CTA */}
      <section className="bg-[#292d6e] py-16 text-white">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-4 sm:px-6 lg:flex-row lg:items-center lg:px-8">
          <div className="max-w-2xl">
            <span className="font-mono-code text-xs font-semibold tracking-wider text-[#eab636] uppercase">
              Start a Consultation
            </span>
            <h2 className="font-display mt-2 text-3xl font-bold text-white">
              Ready to create, produce, digitise, and grow with one studio?
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-200 sm:text-base">
              Submit a structured enquiry specifying your required service and engagement model, or track an order in the CRM Check My Order portal.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/contact#enquiry"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-[#292d6e] shadow-sm transition-colors hover:bg-slate-100"
            >
              Request Consultation
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/check-my-orders"
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
            >
              <PackageSearch className="h-4 w-4" />
              Check My Orders
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
