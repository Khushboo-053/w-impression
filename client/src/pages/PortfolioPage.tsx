import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Info } from 'lucide-react';
import { api } from '../lib/api';
import type { PortfolioProject } from '../types';

export function PortfolioPage() {
  const [projects, setProjects] = useState<PortfolioProject[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    api
      .getPortfolio()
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

  return (
    <div className="bg-[#fcfcfd] pb-20">
      <section className="border-b border-slate-200 bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="font-mono-code inline-flex items-center rounded-full bg-[#292d6e]/10 px-3 py-1 text-xs font-semibold tracking-wider text-[#292d6e] uppercase">
            Selected Work &amp; Client References
          </span>
          <h1 className="font-display mt-3 text-3xl font-bold text-[#17182b] sm:text-5xl">
            Verified Portfolio References
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-600">
            Below are WIMPRESSION Technologies&apos; verified client references. To preserve complete accuracy, no project narratives, client metrics, testimonials, or unapproved claims are invented or displayed prior to company confirmation.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        {loading ? (
          <div className="grid gap-8 md:grid-cols-2">
            {[0, 1].map((idx) => (
              <div
                key={idx}
                className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-slate-100"
              />
            ))}
          </div>
        ) : (
          <div className="grid gap-8 md:grid-cols-2">
            {projects.map((proj) => (
              <article
                key={proj.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-8 shadow-sm transition-shadow hover:shadow-md"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#77a44f]/15 px-3 py-1 text-xs font-semibold text-[#3f6b24]">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {proj.referenceStatus}
                    </span>
                    <span className="font-mono-code text-xs text-slate-400">
                      {proj.id.toUpperCase()}
                    </span>
                  </div>

                  <div className="mt-6 flex h-48 items-center justify-center rounded-2xl border border-slate-200 bg-[#fcfcfd] p-8">
                    {proj.logoUrl ? (
                      <img
                        src={proj.logoUrl}
                        alt={`${proj.clientName} logo`}
                        className="max-h-36 w-auto object-contain"
                      />
                    ) : (
                      <span className="font-display text-2xl font-bold text-[#292d6e]">
                        {proj.clientName}
                      </span>
                    )}
                  </div>

                  <h2 className="font-display mt-6 text-2xl font-bold text-[#17182b]">
                    {proj.clientName}
                  </h2>

                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {proj.summary}
                  </p>

                  {proj.servicesProvided.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {proj.servicesProvided.map((svc) => (
                        <span
                          key={svc}
                          className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
                        >
                          {svc}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-amber-200/70 bg-amber-50/70 p-3.5 text-xs text-amber-900">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                  <span>{proj.approvalNote}</span>
                </div>
              </article>
            ))}
          </div>
        )}

        <div className="mt-14 rounded-2xl bg-[#131533] p-8 text-white sm:p-10">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <h2 className="font-display text-2xl font-bold">
                Looking to partner with WIMPRESSION?
              </h2>
              <p className="mt-2 text-sm text-slate-300">
                Discuss your creative, production, web, or custom business software requirements with our team.
              </p>
            </div>
            <Link
              to="/contact#enquiry"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-[#131533] hover:bg-slate-100"
            >
              Request Consultation
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
