import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  Boxes,
  BriefcaseBusiness,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  Maximize2,
  Users,
  X,
} from 'lucide-react';
import { api } from '../lib/api';
import type { CrmProjectCategory, CrmProjectRecord } from '../types';

const SHOWCASE_CATEGORIES: Array<{
  name: CrmProjectCategory;
  subtitle: string;
  Icon: typeof LayoutDashboard;
  accent: string;
}> = [
  {
    name: 'CRM Dashboards',
    subtitle: 'Executive KPI overviews, pipeline analytics & client status boards.',
    Icon: LayoutDashboard,
    accent: 'text-[#292d6e] bg-[#292d6e]/10',
  },
  {
    name: 'Customer Management Interfaces',
    subtitle: 'Client profiles, communication logs, support tickets & retention portals.',
    Icon: Users,
    accent: 'text-[#5c88be] bg-[#5c88be]/15',
  },
  {
    name: 'Sales Management Systems',
    subtitle: 'Quotation workflows, lead tracking, invoicing & revenue pipelines.',
    Icon: BarChart3,
    accent: 'text-[#77a44f] bg-[#77a44f]/15',
  },
  {
    name: 'Inventory Management Dashboards',
    subtitle: 'Real-time stock levels, warehouse batches, purchase orders & alerts.',
    Icon: Boxes,
    accent: 'text-[#cb4d3e] bg-[#cb4d3e]/12',
  },
  {
    name: 'Business Management Software',
    subtitle: 'Custom ERP modules for accounting, HR, payroll & process automation.',
    Icon: BriefcaseBusiness,
    accent: 'text-[#292d6e] bg-slate-100',
  },
  {
    name: 'Other Completed CRM Projects',
    subtitle: 'Tailored portals, automation workflows & bespoke internal tools.',
    Icon: Layers,
    accent: 'text-amber-800 bg-amber-100',
  },
];

export function CrmShowcasePage() {
  const [projects, setProjects] = useState<CrmProjectRecord[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [loading, setLoading] = useState(true);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    let mounted = true;
    api
      .getCrmProjects()
      .then((res) => {
        if (mounted) setProjects(res.projects);
      })
      .catch(() => {})
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const filteredProjects = useMemo(() => {
    if (selectedCategory === 'All') return projects;
    return projects.filter((p) => p.category === selectedCategory);
  }, [projects, selectedCategory]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % filteredProjects.length,
        );
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + filteredProjects.length) % filteredProjects.length,
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIndex, filteredProjects.length]);

  const activeLightbox =
    lightboxIndex !== null ? filteredProjects[lightboxIndex] || null : null;

  return (
    <div className="bg-[#fcfcfd] pb-20">
      {/* Header Banner — Modern Dashboard-Inspired Studio Header */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-br from-[#f4f7fc] via-white to-[#eaf0fb] py-14">
        <div
          aria-hidden="true"
          className="studio-grid-light pointer-events-none absolute inset-0"
        />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-3xl">
              <span className="font-mono-code inline-flex items-center gap-1.5 rounded-full border border-[#292d6e]/15 bg-white px-3 py-1 text-xs font-semibold tracking-wider text-[#292d6e] uppercase shadow-xs">
                <LayoutDashboard className="h-3.5 w-3.5 text-[#5c88be]" />
                CRM &amp; Software Project Showcase
              </span>
              <h1 className="font-display mt-4 text-3xl font-extrabold text-[#17182b] sm:text-5xl">
                CRM Systems &amp; Business Software Showcase
              </h1>
              <p className="mt-4 text-base leading-relaxed text-slate-700">
                Explore authentic screenshots of WIMPRESSION&apos;s CRM dashboards, customer &amp; sales management interfaces, inventory modules, and custom ERP software. Looking to track an active customer order?{' '}
                <Link to="/check-my-orders" className="font-semibold text-[#292d6e] underline">
                  Go to Check My Orders →
                </Link>
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                to="/contact?service=CRM%20%26%20Sales%20Management#enquiry"
                className="inline-flex items-center gap-2 rounded-xl bg-[#292d6e] px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#1e2257]"
              >
                Request Custom CRM Consultation
                <ArrowRight className="h-4 w-4" />
              </Link>
              {/* Admin upload link temporarily commented out
              <Link
                to="/admin"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#292d6e]/25 bg-white px-4 py-3 text-xs font-semibold text-[#292d6e] hover:bg-slate-50"
              >
                Admin Upload Screenshots
              </Link>
              */}
            </div>
          </div>

          {/* Category Filter Tabs */}
          <div className="mt-8 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory('All')}
              className={`rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
                selectedCategory === 'All'
                  ? 'bg-[#292d6e] text-white shadow-sm'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              All Categories ({projects.length})
            </button>
            {SHOWCASE_CATEGORIES.map((cat) => {
              const count = projects.filter((p) => p.category === cat.name).length;
              return (
                <button
                  key={cat.name}
                  type="button"
                  onClick={() => setSelectedCategory(cat.name)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-all ${
                    selectedCategory === cat.name
                      ? 'bg-[#292d6e] text-white shadow-sm'
                      : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {cat.name} ({count})
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main Gallery Section */}
      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        {loading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-slate-100"
              />
            ))}
          </div>
        ) : filteredProjects.length > 0 ? (
          <div className="scene-3d grid gap-7 md:grid-cols-2 lg:grid-cols-3">
            {filteredProjects.map((project, idx) => (
              <article
                key={project.id}
                className="card-3d-hover group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
              >
                {/* Browser/Dashboard Window Top Bar */}
                <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-2.5">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#cb4d3e]/80" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#eab636]/90" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#77a44f]/80" />
                  </div>
                  <span className="font-mono-code text-[10px] font-semibold text-slate-500">
                    {project.category}
                  </span>
                </div>

                {/* Interactive Click-to-Enlarge Screenshot */}
                <button
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  className="relative block aspect-[16/10] w-full overflow-hidden bg-slate-100 text-left focus:outline-none"
                  aria-label={`View larger screenshot of ${project.title}`}
                >
                  <img
                    src={project.screenshotUrl}
                    alt={project.title}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-[#17182b]/0 opacity-0 transition-all duration-200 group-hover:bg-[#17182b]/35 group-hover:opacity-100">
                    <span className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-bold text-[#292d6e] shadow-lg">
                      <Maximize2 className="h-3.5 w-3.5" />
                      Click to View Larger
                    </span>
                  </div>
                </button>

                <div className="p-5">
                  <h2 className="font-display text-lg font-bold text-[#17182b]">
                    {project.title}
                  </h2>
                  {project.description && (
                    <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600">
                      {project.description}
                    </p>
                  )}
                </div>
              </article>
            ))}
          </div>
        ) : (
          /* Authentic Empty State: Never invent fake screenshots or fake completed client claims */
          <div className="space-y-8">
            <div className="rounded-2xl border border-amber-300/70 bg-amber-50/70 p-5 text-sm text-amber-950">
              <p className="font-semibold">
                {selectedCategory === 'All'
                  ? 'No Project Screenshots Uploaded Yet'
                  : `No Uploaded Screenshots Under "${selectedCategory}" Yet`}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-amber-900">
                To keep this showcase 100% authentic, fabricated mockups are not displayed. Project screenshots will appear here once approved and published by the WIMPRESSION team.
              </p>
            </div>

            {/* Clean Dashboard Category Showcase Slots */}
            <div className="scene-3d grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {SHOWCASE_CATEGORIES.filter(
                (c) => selectedCategory === 'All' || c.name === selectedCategory,
              ).map(({ name, subtitle, Icon, accent }) => (
                <div
                  key={name}
                  className="card-3d-hover flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
                >
                  <div>
                    <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                      <span
                        className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${accent}`}
                      >
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="font-mono-code rounded-md bg-slate-100 px-2.5 py-1 text-[10px] font-semibold text-slate-500 uppercase">
                        Awaiting Upload
                      </span>
                    </div>

                    <div className="mt-5 flex aspect-[16/9] flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50/80 p-4 text-center">
                      <ImageIcon className="h-7 w-7 text-slate-400" />
                      <span className="mt-2 text-xs font-medium text-slate-500">
                        Verified project screenshot slot
                      </span>
                    </div>

                    <h2 className="font-display mt-5 text-lg font-bold text-[#17182b]">
                      {name}
                    </h2>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                      {subtitle}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Lightbox Modal for Viewing Larger Screenshots */}
      {activeLightbox && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeLightbox.title}
          onClick={() => setLightboxIndex(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0d0f24]/90 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[92vh] w-full max-w-5xl overflow-hidden rounded-2xl bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
              <div>
                <span className="font-mono-code text-[11px] font-semibold text-[#5c88be] uppercase">
                  {activeLightbox.category}
                </span>
                <h3 className="font-display text-lg font-bold text-[#17182b]">
                  {activeLightbox.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Close lightbox"
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-[#17182b]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="relative flex max-h-[68vh] items-center justify-center bg-slate-950 p-4">
              <img
                src={activeLightbox.screenshotUrl}
                alt={activeLightbox.title}
                className="max-h-[64vh] w-auto max-w-full rounded-lg object-contain"
              />

              {filteredProjects.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex(
                        ((lightboxIndex ?? 0) - 1 + filteredProjects.length) %
                          filteredProjects.length,
                      )
                    }
                    aria-label="Previous screenshot"
                    className="absolute left-3 rounded-full bg-white/90 p-2.5 text-[#17182b] shadow-lg hover:bg-white"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex(
                        ((lightboxIndex ?? 0) + 1) % filteredProjects.length,
                      )
                    }
                    aria-label="Next screenshot"
                    className="absolute right-3 rounded-full bg-white/90 p-2.5 text-[#17182b] shadow-lg hover:bg-white"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            {activeLightbox.description && (
              <div className="border-t border-slate-200 bg-white px-5 py-4 text-sm text-slate-700">
                {activeLightbox.description}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
