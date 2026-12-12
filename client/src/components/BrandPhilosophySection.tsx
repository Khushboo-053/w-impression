import { Cpu, Layers, Palette, TrendingUp } from 'lucide-react';

const PILLARS = [
  {
    step: '01',
    title: 'CREATE',
    subtitle: 'Brand Identity & Design Thinking',
    description:
      'Logos, brand guidelines, packaging artwork, signage concepts, and photography direction shaped around a single cohesive identity.',
    accent: 'border-t-[#292d6e]',
    badgeBg: 'bg-[#292d6e]/10 text-[#292d6e]',
    Icon: Palette,
  },
  {
    step: '02',
    title: 'PRODUCE',
    subtitle: 'Commercial Print, Packaging & Fabrication',
    description:
      'Labels, menus, hang tags, business stationery, food packaging, custom acrylic signage, and 3D-printed prototypes brought into physical form.',
    accent: 'border-t-[#cb4d3e]',
    badgeBg: 'bg-[#cb4d3e]/10 text-[#cb4d3e]',
    Icon: Layers,
  },
  {
    step: '03',
    title: 'DIGITISE',
    subtitle: 'Websites, Custom Software & ERP',
    description:
      'Business websites, e-commerce platforms, web applications, accounting, inventory, CRM, and tailored ERP automation built around your operations.',
    accent: 'border-t-[#5c88be]',
    badgeBg: 'bg-[#5c88be]/15 text-[#292d6e]',
    Icon: Cpu,
  },
  {
    step: '04',
    title: 'GROW',
    subtitle: 'Digital Marketing, Media & Analytics',
    description:
      'Social media management, Meta & Google Ads, SEO, lead generation, conversion tracking, and visual media built to support measurable growth.',
    accent: 'border-t-[#77a44f]',
    badgeBg: 'bg-[#77a44f]/15 text-[#3f6b24]',
    Icon: TrendingUp,
  },
];

export function BrandPhilosophySection() {
  return (
    <section className="relative overflow-hidden bg-white py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <span className="font-mono-code inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold tracking-wider text-[#292d6e] uppercase">
            Brand Philosophy
          </span>
          <h2 className="font-display mt-3 text-3xl font-bold text-[#17182b] sm:text-4xl">
            CREATE. PRODUCE. DIGITISE. GROW.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-slate-600">
            WIMPRESSION operates as one multidisciplinary studio. Instead of splitting your brand across disconnected vendors, every creative, production, and technology discipline works together as one cohesive pipeline.
          </p>
        </div>

        <div className="scene-3d mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {PILLARS.map(({ step, title, subtitle, description, accent, badgeBg, Icon }) => (
            <div
              key={title}
              className={`card-3d-hover group rounded-2xl border border-slate-200 border-t-4 ${accent} bg-gradient-to-b from-white to-[#f8f9fc] p-6 shadow-sm`}
            >
              <div className="flex items-center justify-between">
                <span className={`inline-flex h-11 w-11 items-center justify-center rounded-xl shadow-xs transition-transform duration-300 group-hover:scale-105 ${badgeBg}`}>
                  <Icon className="h-5 w-5" />
                </span>
                <span className="font-mono-code text-xs font-semibold text-slate-400">
                  {step}
                </span>
              </div>
              <h3 className="font-display mt-5 text-xl font-bold text-[#292d6e]">
                {title}
              </h3>
              <p className="mt-1 text-xs font-semibold tracking-wide text-slate-500 uppercase">
                {subtitle}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                {description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
