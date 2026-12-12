import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Image as ImageIcon,
  Info,
  Layers,
  MessageSquare,
  PackageCheck,
} from 'lucide-react';
import { api } from '../lib/api';
import type { Category, ServiceItem } from '../types';

export function ServiceDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [service, setService] = useState<ServiceItem | null>(null);
  const [category, setCategory] = useState<Category | null>(null);
  const [related, setRelated] = useState<ServiceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!slug) return;
    let mounted = true;
    setLoading(true);
    setNotFound(false);

    api
      .getServiceBySlug(slug)
      .then((res) => {
        if (!mounted) return;
        setService(res.service);
        setCategory(res.category);
        setRelated(res.relatedServices);
      })
      .catch(() => {
        if (mounted) setNotFound(true);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="h-10 w-48 animate-pulse rounded-lg bg-slate-200" />
        <div className="mt-6 h-64 animate-pulse rounded-2xl bg-slate-100" />
      </div>
    );
  }

  if (notFound || !service) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6 lg:px-8">
        <h1 className="font-display text-3xl font-bold text-[#17182b]">
          Service Unavailable
        </h1>
        <p className="mt-3 text-sm text-slate-600">
          This service may have been marked inactive or hidden by the WIMPRESSION administrator.
        </p>
        <Link
          to="/services"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#292d6e] px-5 py-3 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Services Catalogue
        </Link>
      </div>
    );
  }

  const enquiryUrl = `/contact?service=${encodeURIComponent(service.name)}#enquiry`;
  const whatsappUrl = `https://wa.me/918951038815?text=${encodeURIComponent(
    `Hello, I want to request a consultation for ${service.name} (${service.categoryName}).`,
  )}`;

  const processSteps =
    service.workingProcess.length > 0
      ? service.workingProcess
      : ['Enquiry', 'Quotation', 'Design', 'Your approval', 'Delivery'];

  return (
    <div className="bg-[#fcfcfd] pb-20">
      {/* Hero / Breadcrumb */}
      <section className="border-b border-slate-200 bg-white py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <Link to="/services" className="font-medium hover:text-[#292d6e]">
              Services
            </Link>
            <span>/</span>
            {category && (
              <>
                <Link
                  to={`/services?category=${encodeURIComponent(category.slug)}`}
                  className="font-medium hover:text-[#292d6e]"
                >
                  {category.name}
                </Link>
                <span>/</span>
              </>
            )}
            {service.subcategory && (
              <>
                <span>{service.subcategory}</span>
                <span>/</span>
              </>
            )}
            <span className="font-semibold text-[#292d6e]">{service.name}</span>
          </nav>

          <div className="mt-6 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#292d6e]/10 px-3 py-1 text-xs font-semibold text-[#292d6e]">
                  <Layers className="h-3.5 w-3.5" />
                  {service.categoryName}
                </span>
                {service.subcategory && (
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                    {service.subcategory}
                  </span>
                )}
              </div>

              <h1 className="font-display mt-4 text-3xl font-bold text-[#17182b] sm:text-4xl lg:text-5xl">
                {service.name}
              </h1>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                to={enquiryUrl}
                className="inline-flex items-center gap-2 rounded-xl bg-[#292d6e] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#1e2257]"
              >
                Request Consultation
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
              >
                <MessageSquare className="h-4 w-4 text-[#3f6b24]" />
                WhatsApp Enquiry
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Reusable Detail Layout Sections */}
      <section className="mx-auto max-w-6xl px-4 pt-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Main Column */}
          <div className="space-y-8 lg:col-span-8">
            {/* 1. Service Introduction */}
            <div className="rounded-2xl border border-slate-200 bg-white p-7">
              <h2 className="font-display text-xl font-bold text-[#17182b]">
                Service Introduction
              </h2>
              {service.introduction ? (
                <p className="mt-3 text-sm leading-relaxed text-slate-700 sm:text-base">
                  {service.introduction}
                </p>
              ) : (
                <div className="mt-3 space-y-3 text-sm leading-relaxed text-slate-600">
                  <p>
                    <span className="font-semibold text-[#17182b]">{service.name}</span> is offered as part of WIMPRESSION Technologies&apos;{' '}
                    <span className="font-semibold text-[#292d6e]">{service.categoryName}</span>{' '}
                    {service.subcategory ? `(${service.subcategory}) ` : ''}
                    service catalogue.
                  </p>
                  <div className="flex items-start gap-2.5 rounded-xl bg-slate-50 p-3.5 text-xs text-slate-500">
                    <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#5c88be]" />
                    <span>
                      Detailed studio specifications for this service can be populated and approved directly via the WIMPRESSION Admin Portal without fabricating unverified capabilities.
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* 2. Scope of Work & 3. Deliverables */}
            <div className="grid gap-6 md:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-white p-7">
                <div className="flex items-center gap-2.5">
                  <ClipboardList className="h-5 w-5 text-[#292d6e]" />
                  <h2 className="font-display text-lg font-bold text-[#17182b]">
                    Scope of Work
                  </h2>
                </div>
                {service.scopeOfWork.length > 0 ? (
                  <ul className="mt-4 space-y-2.5 text-sm text-slate-700">
                    {service.scopeOfWork.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#292d6e]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-4 text-sm leading-relaxed text-slate-600">
                    Scope of work for <span className="font-medium">{service.name}</span> is tailored during initial consultation and confirmed in writing at quotation stage based on your business requirements.
                  </p>
                )}
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-7">
                <div className="flex items-center gap-2.5">
                  <PackageCheck className="h-5 w-5 text-[#77a44f]" />
                  <h2 className="font-display text-lg font-bold text-[#17182b]">
                    Deliverables
                  </h2>
                </div>
                {service.deliverables.length > 0 ? (
                  <ul className="mt-4 space-y-2.5 text-sm text-slate-700">
                    {service.deliverables.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#77a44f]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-4 text-sm leading-relaxed text-slate-600">
                    Final deliverables, formats, quantities, or technical handoff items are defined per project quotation or monthly retainer allocation and verified before delivery.
                  </p>
                )}
              </div>
            </div>

            {/* 4. Working Process */}
            <div className="rounded-2xl border border-slate-200 bg-white p-7">
              <h2 className="font-display text-xl font-bold text-[#17182b]">
                Working Process
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                WIMPRESSION Technologies standard studio delivery workflow:
              </p>
              <div className="mt-6 grid gap-3 sm:grid-cols-5">
                {processSteps.map((step, index) => (
                  <div
                    key={`${step}-${index}`}
                    className="rounded-xl border border-slate-200 bg-[#fcfcfd] p-4"
                  >
                    <span className="font-mono-code block text-xs font-bold text-[#292d6e]">
                      0{index + 1}
                    </span>
                    <span className="mt-1.5 block text-sm font-semibold text-[#17182b]">
                      {step}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* 5. Relevant Images, Where Available */}
            <div className="rounded-2xl border border-slate-200 bg-white p-7">
              <div className="flex items-center gap-2.5">
                <ImageIcon className="h-5 w-5 text-[#5c88be]" />
                <h2 className="font-display text-xl font-bold text-[#17182b]">
                  Relevant Images
                </h2>
              </div>
              {service.imageUrl ? (
                <div className="mt-4 overflow-hidden rounded-xl border border-slate-200">
                  <img
                    src={service.imageUrl}
                    alt={service.name}
                    className="max-h-96 w-full object-cover"
                  />
                </div>
              ) : (
                <div className="mt-4 flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center">
                  <ImageIcon className="h-8 w-8 text-slate-400" />
                  <p className="mt-3 text-sm font-medium text-slate-700">
                    Verified Studio Sample Imagery Pending Approval
                  </p>
                  <p className="mt-1 max-w-md text-xs text-slate-500">
                    Relevant project samples for {service.name} can be uploaded via the Admin Portal once approved by WIMPRESSION studio management.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <aside className="space-y-6 lg:col-span-4">
            <div className="rounded-2xl bg-[#131533] p-7 text-white shadow-sm">
              <span className="font-mono-code text-xs font-semibold tracking-wider text-[#eab636] uppercase">
                Ready to Proceed?
              </span>
              <h3 className="font-display mt-2 text-xl font-bold">
                Request Consultation for {service.name}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                Opening the consultation form below automatically preselects{' '}
                <span className="font-semibold text-white">{service.name}</span> so our team receives your exact requirement.
              </p>
              <div className="mt-6 space-y-3">
                <Link
                  to={enquiryUrl}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#131533] transition-colors hover:bg-slate-100"
                >
                  Request Consultation
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/services"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/20 px-5 py-2.5 text-xs font-semibold text-slate-200 hover:bg-white/10"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Browse All Services
                </Link>
              </div>
            </div>

            {related.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <h3 className="font-display text-sm font-bold tracking-wide text-[#17182b] uppercase">
                  More in {service.categoryName}
                </h3>
                <ul className="mt-4 divide-y divide-slate-100">
                  {related.map((item) => (
                    <li key={item.id} className="py-2.5 first:pt-0 last:pb-0">
                      <Link
                        to={`/services/${item.slug}`}
                        className="flex items-center justify-between text-sm font-medium text-slate-700 hover:text-[#292d6e]"
                      >
                        <span>{item.name}</span>
                        <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </aside>
        </div>
      </section>
    </div>
  );
}
