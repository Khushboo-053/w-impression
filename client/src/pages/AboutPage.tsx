import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Building2, CheckCircle2, Clock, Layers, Mail, MapPin, Phone } from 'lucide-react';
import { BrandPhilosophySection } from '../components/BrandPhilosophySection';
import { PartnershipModelsSection } from '../components/PartnershipModelsSection';
import { api } from '../lib/api';
import type { Category } from '../types';

export function AboutPage() {
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    let mounted = true;
    api
      .getCategories()
      .then((res) => {
        if (mounted) setCategories(res.categories);
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="bg-[#fcfcfd]">
      {/* 1. Company Introduction & Regional Presence */}
      <section className="border-b border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="font-mono-code inline-flex items-center rounded-full bg-[#292d6e]/10 px-3 py-1 text-xs font-semibold tracking-wider text-[#292d6e] uppercase">
                About Us · Est. 2014
              </span>
              <h1 className="font-display mt-3 text-3xl font-bold text-[#17182b] sm:text-5xl">
                A Multidisciplinary Creative, Production &amp; Technology Studio.
              </h1>
              <p className="mt-5 text-base leading-relaxed text-slate-600">
                WIMPRESSION Technologies (W[IMPRESSION]) has operated from Baramulla / Sopore, Jammu &amp; Kashmir since 2014 as one unified creative, production, and technology practice. Rather than operating separate divisions, all nine service categories work together inside one connected company.
              </p>

              <div className="mt-8 grid gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-slate-200 bg-[#fcfcfd] p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 uppercase">
                    <Building2 className="h-4 w-4 text-[#292d6e]" />
                    Structure
                  </div>
                  <p className="mt-1.5 text-sm font-semibold text-[#17182b]">
                    One Integrated Company
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-[#fcfcfd] p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 uppercase">
                    <Clock className="h-4 w-4 text-[#77a44f]" />
                    Established
                  </div>
                  <p className="mt-1.5 text-sm font-semibold text-[#17182b]">
                    Since 2014
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-[#fcfcfd] p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 uppercase">
                    <MapPin className="h-4 w-4 text-[#cb4d3e]" />
                    Region
                  </div>
                  <p className="mt-1.5 text-sm font-semibold text-[#17182b]">
                    Jammu &amp; Kashmir
                  </p>
                </div>
              </div>
            </div>

            <div className="scene-3d lg:col-span-5">
              <div className="card-3d-hover rounded-2xl border border-slate-200 bg-slate-50 p-8 shadow-sm">
                <div className="rounded-xl bg-white p-5 shadow-xs">
                  <img
                    src="/images/wimpression-logo.png"
                    alt="WIMPRESSION Brand & Design Studio Est. 2014"
                    className="mx-auto max-h-36 w-auto object-contain"
                  />
                </div>
                <div className="mt-6 space-y-3 border-t border-slate-200 pt-6 text-sm text-slate-700">
                  <div className="flex items-start gap-2.5">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#cb4d3e]" />
                    <span>
                      Sideeq Colony, Model Town A Road, Baramulla / Sopore, Jammu and Kashmir
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Phone className="h-4 w-4 shrink-0 text-[#292d6e]" />
                    <a href="tel:+918951038815" className="hover:underline">
                      +91 8951038815
                    </a>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Mail className="h-4 w-4 shrink-0 text-[#5c88be]" />
                    <a href="mailto:info@wimpression.in" className="hover:underline">
                      info@wimpression.in
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Brand Philosophy */}
      <BrandPhilosophySection />

      {/* 3. Unified Services & Capabilities + Working Approach */}
      <section className="border-t border-slate-200 bg-[#fcfcfd] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="font-mono-code inline-flex items-center gap-1.5 rounded-full bg-[#292d6e]/10 px-3 py-1 text-xs font-semibold tracking-wider text-[#292d6e] uppercase">
                <Layers className="h-3.5 w-3.5" />
                Unified Capabilities
              </span>
              <h2 className="font-display mt-3 text-3xl font-bold text-[#17182b]">
                Services &amp; Capabilities Across Nine Categories
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                Every capability in our Service Catalogue sits under one coordinated studio team:
              </p>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {categories.map((cat) => (
                  <Link
                    key={cat.id}
                    to={`/services?category=${encodeURIComponent(cat.slug)}`}
                    className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm transition-colors hover:border-[#292d6e]"
                  >
                    <span className="font-semibold text-[#17182b]">{cat.name}</span>
                    <span className="font-mono-code text-xs text-[#292d6e]">
                      {cat.serviceCount ?? 0}
                    </span>
                  </Link>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-xs">
                <h2 className="font-display text-2xl font-bold text-[#17182b]">
                  Working Approach
                </h2>
                <p className="mt-2 text-sm text-slate-600">
                  Our verified studio workflow moves sequentially from requirement scoping to final handoff:
                </p>

                <ol className="mt-5 space-y-3">
                  {[
                    'Enquiry',
                    'Quotation',
                    'Design',
                    'Your approval',
                    'Delivery',
                  ].map((step, index) => (
                    <li
                      key={step}
                      className="flex items-center gap-3 rounded-xl bg-slate-50 px-4 py-3"
                    >
                      <span className="font-mono-code flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#292d6e] text-xs font-bold text-white">
                        0{index + 1}
                      </span>
                      <span className="text-sm font-semibold text-[#17182b]">{step}</span>
                      <CheckCircle2 className="ml-auto h-4 w-4 text-[#77a44f]" />
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Partnership Models */}
      <PartnershipModelsSection />

      {/* 5. Jammu & Kashmir Studio Map */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#17182b]">
                Jammu &amp; Kashmir Studio Presence
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Sideeq Colony, Model Town A Road, Baramulla / Sopore, Jammu and Kashmir
              </p>
            </div>
            <Link
              to="/contact#enquiry"
              className="inline-flex items-center gap-2 rounded-xl bg-[#292d6e] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1e2257]"
            >
              Request Consultation
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200">
            <iframe
              title="WIMPRESSION Studio Location Map"
              src="https://maps.google.com/maps?q=34.26732490957713,74.45523786038369&hl=en&z=16&output=embed"
              className="h-80 w-full border-0"
              loading="lazy"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
