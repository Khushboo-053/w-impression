import { Link } from 'react-router-dom';
import { ArrowUpRight, Layers } from 'lucide-react';
import type { ServiceItem } from '../types';

interface ServiceCardProps {
  service: ServiceItem;
}

export function ServiceCard({ service }: ServiceCardProps) {
  return (
    <article className="card-3d-hover group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:border-[#292d6e]/40">
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-md bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
            <Layers className="h-3 w-3 text-[#5c88be]" />
            {service.subcategory || service.categoryName}
          </span>
          <span className="font-mono-code text-[11px] text-slate-400">
            {service.id.toUpperCase()}
          </span>
        </div>

        <h3 className="font-display mt-3.5 text-lg font-bold text-[#17182b] transition-colors group-hover:text-[#292d6e]">
          <Link to={`/services/${service.slug}`} className="focus:outline-none">
            {service.name}
          </Link>
        </h3>

        <p className="mt-1.5 text-xs font-medium text-slate-500">
          {service.categoryName}
        </p>

        {service.introduction ? (
          <p className="mt-3 line-clamp-2 text-sm text-slate-600">
            {service.introduction}
          </p>
        ) : (
          <p className="mt-3 text-xs leading-relaxed text-slate-500">
            Part of WIMPRESSION&apos;s integrated {service.categoryName} catalogue. View workflow &amp; request a consultation.
          </p>
        )}
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
        <Link
          to={`/services/${service.slug}`}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#292d6e] hover:underline"
        >
          Service Details
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>

        <Link
          to={`/contact?service=${encodeURIComponent(service.name)}#enquiry`}
          className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-[#292d6e] hover:text-white"
        >
          Consult
        </Link>
      </div>
    </article>
  );
}
