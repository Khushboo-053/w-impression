import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, Layers, Search, X } from 'lucide-react';
import { ServiceCard } from '../components/ServiceCard';
import { api } from '../lib/api';
import type { Category, ServiceItem } from '../types';

export function ServicesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedCategorySlug = searchParams.get('category') || 'all';
  const selectedSubcategory = searchParams.get('subcategory') || 'all';

  const [categories, setCategories] = useState<Category[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    Promise.all([api.getCategories(), api.getServices()])
      .then(([catRes, svcRes]) => {
        if (!mounted) return;
        setCategories(catRes.categories);
        setServices(svcRes.services);
      })
      .catch(() => {})
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const activeCategory = useMemo(
    () => categories.find((c) => c.slug === selectedCategorySlug) || null,
    [categories, selectedCategorySlug],
  );

  const availableSubcategories = useMemo(() => {
    if (!activeCategory) return [];
    return activeCategory.subcategories || [];
  }, [activeCategory]);

  const filteredServices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return services.filter((svc) => {
      if (selectedCategorySlug !== 'all') {
        const matchCat = categories.find((c) => c.slug === selectedCategorySlug);
        if (!matchCat || svc.categoryId !== matchCat.id) return false;
      }
      if (
        selectedSubcategory !== 'all' &&
        (svc.subcategory || '').toLowerCase() !== selectedSubcategory.toLowerCase()
      ) {
        return false;
      }
      if (q) {
        const hit =
          svc.name.toLowerCase().includes(q) ||
          svc.categoryName.toLowerCase().includes(q) ||
          (svc.subcategory || '').toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [services, categories, selectedCategorySlug, selectedSubcategory, searchQuery]);

  const setCategoryFilter = (slug: string) => {
    const next = new URLSearchParams(searchParams);
    if (slug === 'all') {
      next.delete('category');
    } else {
      next.set('category', slug);
    }
    next.delete('subcategory');
    setSearchParams(next);
  };

  const setSubcategoryFilter = (sub: string) => {
    const next = new URLSearchParams(searchParams);
    if (sub === 'all') {
      next.delete('subcategory');
    } else {
      next.set('subcategory', sub);
    }
    setSearchParams(next);
  };

  return (
    <div className="bg-[#fcfcfd] pb-20">
      {/* Header Banner */}
      <section className="border-b border-slate-200 bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <span className="font-mono-code inline-flex items-center gap-1.5 rounded-full bg-[#292d6e]/10 px-3 py-1 text-xs font-semibold tracking-wider text-[#292d6e] uppercase">
              <Layers className="h-3.5 w-3.5" />
              Unified Studio Catalogue
            </span>
            <h1 className="font-display mt-3 text-3xl font-bold text-[#17182b] sm:text-5xl">
              Services Across One Integrated Company
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-600">
              Browse all active services from the WIMPRESSION Technologies Service Catalogue across nine categories. Only active, publicly enabled services are shown here.
            </p>
          </div>

          {/* Search & Count */}
          <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative max-w-md flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search services (e.g., Product Labels, Custom ERP, SEO)..."
                aria-label="Search services"
                className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-9 pl-10 text-sm outline-none transition-colors focus:border-[#292d6e] focus:ring-2 focus:ring-[#292d6e]/15"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="font-mono-code text-xs font-medium text-slate-600">
              Showing <span className="font-bold text-[#292d6e]">{filteredServices.length}</span> of{' '}
              <span className="font-bold">{services.length}</span> active services
            </div>
          </div>

          {/* 9 Category Filters */}
          <div className="mt-6">
            <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold tracking-wider text-slate-500 uppercase">
              <Filter className="h-3.5 w-3.5" />
              Filter by Service Category
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setCategoryFilter('all')}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-all ${
                  selectedCategorySlug === 'all'
                    ? 'bg-[#292d6e] text-white shadow-sm'
                    : 'border border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                All Categories ({services.length})
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategoryFilter(cat.slug)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-all ${
                    selectedCategorySlug === cat.slug
                      ? 'bg-[#292d6e] text-white shadow-sm'
                      : 'border border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {cat.name} ({cat.serviceCount ?? 0})
                </button>
              ))}
            </div>
          </div>

          {/* Subcategory filter pills (e.g. Label Printing, Menu Printing, etc.) */}
          {availableSubcategories.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
              <span className="text-xs font-semibold text-slate-500">Subcategory:</span>
              <button
                type="button"
                onClick={() => setSubcategoryFilter('all')}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                  selectedSubcategory === 'all'
                    ? 'bg-[#5c88be] text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                All in {activeCategory?.name}
              </button>
              {availableSubcategories.map((sub) => (
                <button
                  key={sub}
                  type="button"
                  onClick={() => setSubcategoryFilter(sub)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                    selectedSubcategory.toLowerCase() === sub.toLowerCase()
                      ? 'bg-[#5c88be] text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {sub}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Services Grid */}
      <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 9 }).map((_, idx) => (
              <div
                key={idx}
                className="h-48 animate-pulse rounded-2xl border border-slate-200 bg-slate-100"
              />
            ))}
          </div>
        ) : filteredServices.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
            <p className="font-display text-lg font-bold text-[#17182b]">
              No matching active services found
            </p>
            <p className="mt-2 text-sm text-slate-600">
              Try clearing your search or selecting another category filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setCategoryFilter('all');
              }}
              className="mt-5 rounded-xl bg-[#292d6e] px-5 py-2.5 text-sm font-semibold text-white"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredServices.map((svc) => (
              <ServiceCard key={svc.id} service={svc} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
