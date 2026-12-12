import { Link } from 'react-router-dom';
import { ArrowRight, CalendarCheck2, CheckCircle2, ClipboardList, Info } from 'lucide-react';

export function PartnershipModelsSection() {
  return (
    <section className="border-y border-slate-200 bg-slate-50/70 py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="font-mono-code inline-flex items-center rounded-full bg-white px-3 py-1 text-xs font-semibold tracking-wider text-[#292d6e] uppercase ring-1 ring-slate-200">
              How We Partner
            </span>
            <h2 className="font-display mt-3 text-3xl font-bold text-[#17182b] sm:text-4xl">
              Engagement Models Built Around Your Business
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Choose the ongoing Managed Monthly Consultation Retainer already in active studio operation, or express interest in a milestone-based Structured Project format.
            </p>
          </div>
          <Link
            to="/contact#enquiry"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#292d6e] hover:underline"
          >
            Discuss an engagement model
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="scene-3d mt-10 grid gap-8 lg:grid-cols-2">
          {/* Existing Active Model */}
          <div className="card-3d-hover relative flex flex-col justify-between rounded-2xl border-2 border-[#292d6e] bg-white p-8 shadow-sm">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 rounded-full bg-[#77a44f]/15 px-3 py-1 text-xs font-semibold text-[#3f6b24]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Existing Active Model
                </span>
                <span className="font-mono-code text-xs text-slate-500">
                  MONTHLY RETAINER
                </span>
              </div>

              <div className="mt-5 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#292d6e] text-white">
                  <CalendarCheck2 className="h-5 w-5" />
                </div>
                <h3 className="font-display text-2xl font-bold text-[#17182b]">
                  Managed Monthly Consultation Retainer
                </h3>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-slate-600">
                For businesses seeking continuous multidisciplinary support. Our studio allocates dedicated capacity across creative design, print &amp; packaging coordination, digital platforms, marketing, and business software on a fixed monthly retainer basis.
              </p>

              <ul className="mt-6 space-y-2.5 text-sm text-slate-700">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#292d6e]" />
                  <span>Single integrated studio partner across all 9 service categories</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#292d6e]" />
                  <span>Dedicated consultation, production coordination, and ongoing maintenance</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#292d6e]" />
                  <span>Consistent brand continuity from packaging to web and CRM/ERP workflows</span>
                </li>
              </ul>
            </div>

            <div className="mt-8 border-t border-slate-100 pt-6">
              <Link
                to="/contact?model=Managed%20Monthly%20Consultation%20Retainer#enquiry"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#292d6e] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1e2257]"
              >
                Enquire for Monthly Retainer
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Proposed Model */}
          <div className="card-3d-hover relative flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eab636]/20 px-3 py-1 text-xs font-semibold text-amber-900">
                  <Info className="h-3.5 w-3.5" />
                  Proposed Option — Subject to Management Confirmation
                </span>
                <span className="font-mono-code text-xs text-slate-500">
                  SCOPED DELIVERY
                </span>
              </div>

              <div className="mt-5 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-[#292d6e]">
                  <ClipboardList className="h-5 w-5" />
                </div>
                <h3 className="font-display text-2xl font-bold text-[#17182b]">
                  Structured Project Delivery
                </h3>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-slate-600">
                Proposed engagement format for clearly scoped one-off deliverables—such as a standalone brand identity, commercial label print batch, website build, or ERP module—structured around formal quotation and approval stages.
              </p>

              <ul className="mt-6 space-y-2.5 text-sm text-slate-700">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#5c88be]" />
                  <span>Defined requirement brief, formal quotation, and milestone review</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#5c88be]" />
                  <span>Follows the studio workflow: Enquiry, Quotation, Design, Approval, Delivery</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                  <span className="text-slate-600">
                    Availability and commercial terms subject to final WIMPRESSION management confirmation
                  </span>
                </li>
              </ul>
            </div>

            <div className="mt-8 border-t border-slate-100 pt-6">
              <Link
                to="/contact?model=Structured%20Project#enquiry"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#292d6e] bg-white px-5 py-3 text-sm font-semibold text-[#292d6e] transition-colors hover:bg-[#292d6e]/5"
              >
                Request Structured Project Quote
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
