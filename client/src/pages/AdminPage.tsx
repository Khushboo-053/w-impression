import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Edit3,
  Eye,
  EyeOff,
  FolderKanban,
  Inbox,
  Layers,
  LayoutDashboard,
  Loader2,
  Lock,
  LogOut,
  PackageCheck,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import { api, ApiError } from '../lib/api';
import type {
  Category,
  CrmIntegrationStatus,
  CrmProjectCategory,
  CrmProjectRecord,
  CrmSettings,
  EnquiryRecord,
  OrderStatus,
  PortfolioProject,
  SampleOrderAdmin,
  ServiceItem,
} from '../types';

const CRM_PROJECT_CATEGORIES: CrmProjectCategory[] = [
  'CRM Dashboards',
  'Customer Management Interfaces',
  'Sales Management Systems',
  'Inventory Management Dashboards',
  'Business Management Software',
  'Other Completed CRM Projects',
];

type AdminTab =
  | 'overview'
  | 'services'
  | 'categories'
  | 'crmProjects'
  | 'portfolio'
  | 'enquiries'
  | 'orders';

export function AdminPage() {
  const [authChecking, setAuthChecking] = useState(true);
  const [adminEmail, setAdminEmail] = useState<string | null>(null);
  const [defaultPassWarn, setDefaultPassWarn] = useState(false);

  const [loginEmail, setLoginEmail] = useState('admin@wimpression.in');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [tab, setTab] = useState<AdminTab>('overview');
  const [toast, setToast] = useState<string | null>(null);

  const [counts, setCounts] = useState<Record<string, number>>({});
  const [crmStatus, setCrmStatus] = useState<CrmIntegrationStatus | null>(null);
  const [crmSettings, setCrmSettings] = useState<CrmSettings | null>(null);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [crmProjects, setCrmProjects] = useState<CrmProjectRecord[]>([]);
  const [portfolio, setPortfolio] = useState<PortfolioProject[]>([]);
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [orders, setOrders] = useState<SampleOrderAdmin[]>([]);

  // CRM Project Upload & Edit state
  const [crmTitle, setCrmTitle] = useState('');
  const [crmCat, setCrmCat] = useState<CrmProjectCategory>('CRM Dashboards');
  const [crmDesc, setCrmDesc] = useState('');
  const [crmFile, setCrmFile] = useState<File | null>(null);
  const [crmUploading, setCrmUploading] = useState(false);
  const [editingCrmProj, setEditingCrmProj] = useState<CrmProjectRecord | null>(null);
  const [editingCrmFile, setEditingCrmFile] = useState<File | null>(null);

  // Filters & Modals
  const [svcSearch, setSvcSearch] = useState('');
  const [svcCategoryFilter, setSvcCategoryFilter] = useState('all');
  const [editingService, setEditingService] = useState<ServiceItem | null>(null);
  const [creatingService, setCreatingService] = useState(false);
  const [newSvcName, setNewSvcName] = useState('');
  const [newSvcCatId, setNewSvcCatId] = useState('cat-01');
  const [newSvcSubcat, setNewSvcSubcat] = useState('');

  const [newPortfolioName, setNewPortfolioName] = useState('');
  const [newPortfolioSummary, setNewPortfolioSummary] = useState('');
  const [newPortfolioLogo, setNewPortfolioLogo] = useState('');

  const [newOrderNum, setNewOrderNum] = useState('');
  const [newOrderPhone, setNewOrderPhone] = useState('');
  const [newOrderServices, setNewOrderServices] = useState('');
  const [newOrderDelivery, setNewOrderDelivery] = useState('');

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const loadAllAdminData = async () => {
    const [ov, svcRes, catRes, crmProjRes, portRes, enqRes, ordRes] = await Promise.all([
      api.admin.getOverview(),
      api.admin.getServices(),
      api.admin.getCategories(),
      api.admin.getCrmProjects(),
      api.admin.getPortfolio(),
      api.admin.getEnquiries(),
      api.admin.getOrders(),
    ]);
    setCounts(ov.counts);
    setCrmStatus(ov.crmStatus);
    setCrmSettings(ov.crmSettings);
    setServices(svcRes.services);
    setCategories(catRes.categories);
    setCrmProjects(crmProjRes.projects);
    setPortfolio(portRes.projects);
    setEnquiries(enqRes.enquiries);
    setOrders(ordRes.orders);
  };

  useEffect(() => {
    api.admin
      .me()
      .then(async (res) => {
        setAdminEmail(res.admin.email);
        setDefaultPassWarn(Boolean(res.defaultPasswordWarning));
        await loadAllAdminData();
      })
      .catch(() => {
        setAdminEmail(null);
      })
      .finally(() => setAuthChecking(false));
  }, []);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoggingIn(true);
    try {
      const res = await api.admin.login(loginEmail, loginPassword);
      setAdminEmail(res.admin.email);
      setLoginPassword('');
      await loadAllAdminData();
    } catch (err) {
      setLoginError(err instanceof ApiError ? err.message : 'Sign-in failed.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await api.admin.logout();
    setAdminEmail(null);
  };

  const filteredServices = useMemo(() => {
    const q = svcSearch.trim().toLowerCase();
    return services.filter((s) => {
      if (svcCategoryFilter !== 'all' && s.categoryId !== svcCategoryFilter) {
        return false;
      }
      if (q) {
        return (
          s.name.toLowerCase().includes(q) ||
          s.categoryName.toLowerCase().includes(q) ||
          (s.subcategory || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [services, svcSearch, svcCategoryFilter]);

  if (authChecking) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-[#292d6e]" />
      </div>
    );
  }

  if (!adminEmail) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#292d6e] text-white">
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="font-display mt-5 text-2xl font-bold text-[#17182b]">
            Authorised Admin Portal
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Sign in with your administrator credentials to manage services, categories, portfolio references, enquiries, and CRM order settings.
          </p>

          {loginError && (
            <div className="mt-4 rounded-xl border border-[#cb4d3e]/40 bg-red-50 p-3 text-xs font-medium text-[#9c2e21]">
              {loginError}
            </div>
          )}

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase">
                Admin Email
              </label>
              <input
                type="email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                required
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#292d6e]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase">
                Password
              </label>
              <input
                type="password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                required
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#292d6e]"
              />
            </div>

            <button
              type="submit"
              disabled={loggingIn}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#292d6e] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1e2257] disabled:opacity-60"
            >
              {loggingIn ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Sign In to Admin Portal
            </button>
          </form>

          <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600">
            <span className="font-semibold text-[#17182b]">Administrator Access:</span>{' '}
            Sign in with the server-configured <code className="font-mono-code">ADMIN_EMAIL</code> and <code className="font-mono-code">ADMIN_PASSWORD</code> from <code className="font-mono-code">.env</code> (see project README for local review setup).
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#fcfcfd] pb-20">
      {/* Top Bar */}
      <section className="border-b border-slate-200 bg-white py-6">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-[#292d6e]" />
              <h1 className="font-display text-2xl font-bold text-[#17182b]">
                WIMPRESSION Admin Console
              </h1>
            </div>
            <p className="mt-0.5 text-xs text-slate-500">
              Signed in as <span className="font-semibold text-slate-700">{adminEmail}</span>
            </p>
          </div>

          <div className="flex items-center gap-3">
            {toast && (
              <span className="rounded-lg bg-[#77a44f]/15 px-3 py-1.5 text-xs font-semibold text-[#3f6b24]">
                {toast}
              </span>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>

        {defaultPassWarn && (
          <div className="mx-auto mt-4 max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs text-amber-950">
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-700" />
              <span>
                Review Notice: Using default local development password. Set custom <code className="font-mono-code">ADMIN_PASSWORD</code> and <code className="font-mono-code">SESSION_SECRET</code> before production deployment.
              </span>
            </div>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="mx-auto mt-5 flex max-w-7xl flex-wrap gap-2 px-4 sm:px-6 lg:px-8">
          {[
            { id: 'overview', label: 'Overview & Approvals', icon: Settings },
            { id: 'services', label: `Services (${services.length})`, icon: Layers },
            { id: 'categories', label: `Categories (${categories.length})`, icon: FolderKanban },
            { id: 'crmProjects', label: `CRM Showcase (${crmProjects.length})`, icon: LayoutDashboard },
            { id: 'enquiries', label: `Enquiries (${enquiries.length})`, icon: Inbox },
            { id: 'orders', label: `Check My Orders & CRM (${orders.length})`, icon: PackageCheck },
            { id: 'portfolio', label: `References (${portfolio.length})`, icon: CheckCircle2 },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id as AdminTab)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                tab === id
                  ? 'bg-[#292d6e] text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          ))}
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        {/* TAB: OVERVIEW & APPROVALS */}
        {tab === 'overview' && crmSettings && (
          <div className="space-y-8">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: 'Publicly Visible Services', val: counts.publiclyVisibleServices ?? 0 },
                { label: 'Active Services (Excel)', val: counts.activeServices ?? 0 },
                { label: 'New Enquiries', val: counts.enquiriesNew ?? 0 },
                { label: 'Sample Demo Orders', val: counts.sampleOrders ?? 0 },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-slate-200 bg-white p-5"
                >
                  <span className="text-xs font-semibold text-slate-500 uppercase">
                    {stat.label}
                  </span>
                  <span className="font-display mt-2 block text-3xl font-bold text-[#292d6e]">
                    {stat.val}
                  </span>
                </div>
              ))}
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="font-display text-lg font-bold text-[#17182b]">
                Management Approval &amp; CRM Launch Checklist
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Items identified in the specification and Website &amp; CRM Connection Plan requiring confirmation before live deployment:
              </p>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {[
                  {
                    key: 'crmPlatformConfirmed',
                    label: 'Company CRM platform name confirmed',
                  },
                  {
                    key: 'crmApiCredentialsProvided',
                    label: 'CRM API documentation & server-side credentials supplied',
                  },
                  {
                    key: 'orderFieldsApproved',
                    label: 'Customer-visible order fields approved',
                  },
                  {
                    key: 'paymentVisibilityApproved',
                    label: 'Amount Paid / Amount Due customer display approved',
                  },
                  {
                    key: 'structuredProjectModelApproved',
                    label: 'Structured Project Delivery engagement model approved',
                  },
                  {
                    key: 'serviceDescriptionsApproved',
                    label: 'Detailed service descriptions & photography approved',
                  },
                  {
                    key: 'portfolioCaseStudiesApproved',
                    label: 'Welkin Farmstead & Emec Holidays case study details approved',
                  },
                ].map(({ key, label }) => {
                  const k = key as keyof CrmSettings['approvalChecklist'];
                  const checked = crmSettings.approvalChecklist[k];
                  return (
                    <label
                      key={key}
                      className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm"
                    >
                      <span className="font-medium text-slate-800">{label}</span>
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={async () => {
                          const nextChecklist = {
                            ...crmSettings.approvalChecklist,
                            [k]: !checked,
                          };
                          const res = await api.admin.updateCrmSettings({
                            approvalChecklist: nextChecklist,
                          });
                          setCrmSettings(res.crmSettings);
                          notify('Approval checklist updated.');
                        }}
                        className="h-4 w-4 accent-[#292d6e]"
                      />
                    </label>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB: SERVICES */}
        {tab === 'services' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3">
                <div className="relative">
                  <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="search"
                    value={svcSearch}
                    onChange={(e) => setSvcSearch(e.target.value)}
                    placeholder="Filter services..."
                    className="rounded-xl border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm outline-none focus:border-[#292d6e]"
                  />
                </div>
                <select
                  value={svcCategoryFilter}
                  onChange={(e) => setSvcCategoryFilter(e.target.value)}
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none"
                >
                  <option value="all">All 9 Categories</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={() => setCreatingService((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#292d6e] px-4 py-2 text-xs font-semibold text-white"
              >
                <Plus className="h-4 w-4" />
                Add Service
              </button>
            </div>

            {creatingService && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const res = await api.admin.createService({
                    name: newSvcName,
                    categoryId: newSvcCatId,
                    subcategory: newSvcSubcat || null,
                    status: 'Active',
                    publicVisible: true,
                  });
                  setServices((prev) => [...prev, res.service]);
                  setNewSvcName('');
                  setNewSvcSubcat('');
                  setCreatingService(false);
                  notify(`Added "${res.service.name}".`);
                }}
                className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-4"
              >
                <input
                  type="text"
                  placeholder="Exact service name"
                  value={newSvcName}
                  onChange={(e) => setNewSvcName(e.target.value)}
                  required
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <select
                  value={newSvcCatId}
                  onChange={(e) => setNewSvcCatId(e.target.value)}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  placeholder="Subcategory (optional)"
                  value={newSvcSubcat}
                  onChange={(e) => setNewSvcSubcat(e.target.value)}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-[#292d6e] px-4 py-2 text-xs font-semibold text-white"
                >
                  Save New Service
                </button>
              </form>
            )}

            <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 uppercase">
                  <tr>
                    <th className="px-4 py-3">Service Name</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Public Visibility</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredServices.map((svc) => (
                    <tr key={svc.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3">
                        <span className="font-semibold text-[#17182b]">{svc.name}</span>
                        {svc.subcategory && (
                          <span className="block text-xs text-slate-500">
                            {svc.subcategory}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        {svc.categoryName}
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={async () => {
                            const nextStatus =
                              svc.status === 'Active' ? 'Inactive' : 'Active';
                            const res = await api.admin.updateService(svc.id, {
                              status: nextStatus,
                              publicVisible: nextStatus === 'Active',
                            });
                            setServices((prev) =>
                              prev.map((x) => (x.id === svc.id ? res.service : x)),
                            );
                            notify(`"${svc.name}" marked ${nextStatus}.`);
                          }}
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            svc.status === 'Active'
                              ? 'bg-[#77a44f]/15 text-[#3f6b24]'
                              : 'bg-slate-200 text-slate-700'
                          }`}
                        >
                          {svc.status}
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          disabled={svc.status === 'Inactive'}
                          onClick={async () => {
                            const res = await api.admin.updateService(svc.id, {
                              publicVisible: !svc.publicVisible,
                            });
                            setServices((prev) =>
                              prev.map((x) => (x.id === svc.id ? res.service : x)),
                            );
                            notify(
                              `"${svc.name}" visibility updated to ${
                                res.service.publicVisible ? 'Public' : 'Hidden'
                              }.`,
                            );
                          }}
                          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium disabled:opacity-40 ${
                            svc.publicVisible
                              ? 'bg-[#292d6e]/10 text-[#292d6e]'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {svc.publicVisible ? (
                            <>
                              <Eye className="h-3.5 w-3.5" /> Visible
                            </>
                          ) : (
                            <>
                              <EyeOff className="h-3.5 w-3.5" /> Hidden
                            </>
                          )}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => setEditingService(svc)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                        >
                          <Edit3 className="h-3.5 w-3.5" /> Edit Content
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Service Edit Modal */}
        {editingService && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
            <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
              <h3 className="font-display text-xl font-bold text-[#17182b]">
                Edit Service Details — {editingService.name}
              </h3>
              <form
                className="mt-5 space-y-4"
                onSubmit={async (e) => {
                  e.preventDefault();
                  const res = await api.admin.updateService(editingService.id, {
                    introduction: editingService.introduction,
                    scopeOfWork: editingService.scopeOfWork,
                    deliverables: editingService.deliverables,
                    imageUrl: editingService.imageUrl,
                  });
                  setServices((prev) =>
                    prev.map((x) => (x.id === editingService.id ? res.service : x)),
                  );
                  setEditingService(null);
                  notify(`Saved details for "${res.service.name}".`);
                }}
              >
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase">
                    Service Introduction
                  </label>
                  <textarea
                    rows={3}
                    value={editingService.introduction}
                    onChange={(e) =>
                      setEditingService({
                        ...editingService,
                        introduction: e.target.value,
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-300 p-2.5 text-sm"
                    placeholder="Approved service introduction..."
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase">
                    Scope of Work (one line per item)
                  </label>
                  <textarea
                    rows={3}
                    value={editingService.scopeOfWork.join('\n')}
                    onChange={(e) =>
                      setEditingService({
                        ...editingService,
                        scopeOfWork: e.target.value.split('\n'),
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-300 p-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase">
                    Deliverables (one line per item)
                  </label>
                  <textarea
                    rows={3}
                    value={editingService.deliverables.join('\n')}
                    onChange={(e) =>
                      setEditingService({
                        ...editingService,
                        deliverables: e.target.value.split('\n'),
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-300 p-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase">
                    Relevant Image URL
                  </label>
                  <input
                    type="text"
                    value={editingService.imageUrl}
                    onChange={(e) =>
                      setEditingService({
                        ...editingService,
                        imageUrl: e.target.value,
                      })
                    }
                    placeholder="/images/..."
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditingService(null)}
                    className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-xl bg-[#292d6e] px-5 py-2 text-xs font-semibold text-white"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* TAB: CATEGORIES */}
        {tab === 'categories' && (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono-code text-xs font-bold text-[#292d6e]">
                      {cat.excelCode}
                    </span>
                    <button
                      type="button"
                      onClick={async () => {
                        const res = await api.admin.updateCategory(cat.id, {
                          publicVisible: !cat.publicVisible,
                        });
                        setCategories((prev) =>
                          prev.map((x) => (x.id === cat.id ? res.category : x)),
                        );
                        notify(
                          `Category "${cat.name}" is now ${
                            res.category.publicVisible ? 'Public' : 'Hidden'
                          }.`,
                        );
                      }}
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        cat.publicVisible
                          ? 'bg-[#77a44f]/15 text-[#3f6b24]'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {cat.publicVisible ? 'Public' : 'Hidden'}
                    </button>
                  </div>
                  <h3 className="font-display mt-3 text-base font-bold text-[#17182b]">
                    {cat.name}
                  </h3>
                  <textarea
                    rows={3}
                    defaultValue={cat.description}
                    onBlur={async (e) => {
                      if (e.target.value === cat.description) return;
                      const res = await api.admin.updateCategory(cat.id, {
                        description: e.target.value,
                      });
                      setCategories((prev) =>
                        prev.map((x) => (x.id === cat.id ? res.category : x)),
                      );
                      notify(`Updated description for "${cat.name}".`);
                    }}
                    className="mt-3 w-full rounded-xl border border-slate-200 p-2.5 text-xs text-slate-600 outline-none focus:border-[#292d6e]"
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB: CRM PROJECTS SHOWCASE */}
        {tab === 'crmProjects' && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="font-display text-lg font-bold text-[#17182b]">
                Upload CRM &amp; Software Project Screenshot
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Upload actual screenshots of completed CRM dashboards, customer management systems, sales pipelines, inventory software, or ERP tools. Accepted: PNG, JPG, WEBP, SVG (max 8 MB).
              </p>

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!crmFile) {
                    notify('Please choose a screenshot file to upload.');
                    return;
                  }
                  setCrmUploading(true);
                  try {
                    const fd = new FormData();
                    fd.append('title', crmTitle.trim());
                    fd.append('category', crmCat);
                    fd.append('description', crmDesc.trim());
                    fd.append('screenshot', crmFile);
                    const res = await api.admin.createCrmProject(fd);
                    setCrmProjects((prev) => [res.project, ...prev]);
                    setCrmTitle('');
                    setCrmDesc('');
                    setCrmFile(null);
                    notify(`Uploaded CRM project "${res.project.title}".`);
                  } catch (err) {
                    notify(
                      err instanceof ApiError
                        ? err.message
                        : 'Failed to upload screenshot.',
                    );
                  } finally {
                    setCrmUploading(false);
                  }
                }}
                className="mt-4 grid gap-4 sm:grid-cols-2"
              >
                <input
                  type="text"
                  placeholder="Project Title *"
                  value={crmTitle}
                  onChange={(e) => setCrmTitle(e.target.value)}
                  required
                  className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
                <select
                  value={crmCat}
                  onChange={(e) => setCrmCat(e.target.value as CrmProjectCategory)}
                  className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm"
                >
                  {CRM_PROJECT_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <textarea
                  rows={2}
                  placeholder="Short project description"
                  value={crmDesc}
                  onChange={(e) => setCrmDesc(e.target.value)}
                  className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm sm:col-span-2"
                />
                <div className="flex flex-wrap items-center justify-between gap-3 sm:col-span-2">
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100">
                    <Upload className="h-4 w-4 text-[#292d6e]" />
                    <span>{crmFile ? crmFile.name : 'Choose Screenshot Image *'}</span>
                    <input
                      type="file"
                      accept=".png,.jpg,.jpeg,.webp,.svg"
                      className="sr-only"
                      onChange={(e) => setCrmFile(e.target.files?.[0] || null)}
                    />
                  </label>
                  <button
                    type="submit"
                    disabled={crmUploading}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#292d6e] px-5 py-2.5 text-xs font-semibold text-white disabled:opacity-60"
                  >
                    {crmUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                    Upload to CRM Showcase
                  </button>
                </div>
              </form>
            </div>

            {crmProjects.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
                No CRM project screenshots uploaded yet. Use the form above to upload your real project screenshots.
              </div>
            ) : (
              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {crmProjects.map((proj) => (
                  <div
                    key={proj.id}
                    className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
                  >
                    <div className="aspect-[16/10] bg-slate-100">
                      <img
                        src={proj.screenshotUrl}
                        alt={proj.title}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="p-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono-code text-[10px] font-semibold text-[#5c88be]">
                          {proj.category}
                        </span>
                        <button
                          type="button"
                          onClick={async () => {
                            const res = await api.admin.updateCrmProject(proj.id, {
                              publicVisible: !proj.publicVisible,
                            });
                            setCrmProjects((prev) =>
                              prev.map((x) => (x.id === proj.id ? res.project : x)),
                            );
                          }}
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            proj.publicVisible
                              ? 'bg-[#77a44f]/15 text-[#3f6b24]'
                              : 'bg-slate-200 text-slate-600'
                          }`}
                        >
                          {proj.publicVisible ? 'Public' : 'Hidden'}
                        </button>
                      </div>
                      <h3 className="font-display mt-2 text-base font-bold text-[#17182b]">
                        {proj.title}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-xs text-slate-600">
                        {proj.description || 'No description'}
                      </p>
                      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingCrmProj(proj);
                            setEditingCrmFile(null);
                          }}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#292d6e] hover:underline"
                        >
                          <Edit3 className="h-3.5 w-3.5" /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await api.admin.deleteCrmProject(proj.id);
                            setCrmProjects((prev) =>
                              prev.filter((x) => x.id !== proj.id),
                            );
                            notify(`Deleted "${proj.title}".`);
                          }}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#cb4d3e] hover:underline"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {editingCrmProj && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
                <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
                  <h3 className="font-display text-lg font-bold text-[#17182b]">
                    Edit CRM Project — {editingCrmProj.title}
                  </h3>
                  <form
                    className="mt-4 space-y-4"
                    onSubmit={async (e) => {
                      e.preventDefault();
                      const fd = new FormData();
                      fd.append('title', editingCrmProj.title);
                      fd.append('category', editingCrmProj.category);
                      fd.append('description', editingCrmProj.description);
                      if (editingCrmFile) {
                        fd.append('screenshot', editingCrmFile);
                      }
                      const res = await api.admin.updateCrmProject(
                        editingCrmProj.id,
                        fd,
                      );
                      setCrmProjects((prev) =>
                        prev.map((x) =>
                          x.id === editingCrmProj.id ? res.project : x,
                        ),
                      );
                      setEditingCrmProj(null);
                      setEditingCrmFile(null);
                      notify(`Updated "${res.project.title}".`);
                    }}
                  >
                    <input
                      type="text"
                      value={editingCrmProj.title}
                      onChange={(e) =>
                        setEditingCrmProj({ ...editingCrmProj, title: e.target.value })
                      }
                      required
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    />
                    <select
                      value={editingCrmProj.category}
                      onChange={(e) =>
                        setEditingCrmProj({
                          ...editingCrmProj,
                          category: e.target.value as CrmProjectCategory,
                        })
                      }
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    >
                      {CRM_PROJECT_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                    <textarea
                      rows={3}
                      value={editingCrmProj.description}
                      onChange={(e) =>
                        setEditingCrmProj({
                          ...editingCrmProj,
                          description: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-slate-300 p-2.5 text-sm"
                    />
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700">
                      <Upload className="h-4 w-4" />
                      {editingCrmFile
                        ? editingCrmFile.name
                        : 'Replace Screenshot (optional)'}
                      <input
                        type="file"
                        accept=".png,.jpg,.jpeg,.webp,.svg"
                        className="sr-only"
                        onChange={(e) =>
                          setEditingCrmFile(e.target.files?.[0] || null)
                        }
                      />
                    </label>
                    <div className="flex justify-end gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => setEditingCrmProj(null)}
                        className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="rounded-xl bg-[#292d6e] px-5 py-2 text-xs font-semibold text-white"
                      >
                        Save Project
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB: PORTFOLIO */}
        {tab === 'portfolio' && (
          <div className="space-y-6">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const res = await api.admin.createPortfolio({
                  clientName: newPortfolioName,
                  summary: newPortfolioSummary,
                  logoUrl: newPortfolioLogo,
                  publicVisible: true,
                });
                setPortfolio((prev) => [...prev, res.project]);
                setNewPortfolioName('');
                setNewPortfolioSummary('');
                setNewPortfolioLogo('');
                notify(`Added portfolio project "${res.project.clientName}".`);
              }}
              className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-4"
            >
              <input
                type="text"
                placeholder="Verified Client Name"
                value={newPortfolioName}
                onChange={(e) => setNewPortfolioName(e.target.value)}
                required
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Verified Summary"
                value={newPortfolioSummary}
                onChange={(e) => setNewPortfolioSummary(e.target.value)}
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Logo URL (/images/...)"
                value={newPortfolioLogo}
                onChange={(e) => setNewPortfolioLogo(e.target.value)}
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="rounded-xl bg-[#292d6e] px-4 py-2 text-xs font-semibold text-white"
              >
                Add Verified Reference
              </button>
            </form>

            <div className="grid gap-4 md:grid-cols-2">
              {portfolio.map((proj) => (
                <div
                  key={proj.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <h3 className="font-display text-lg font-bold text-[#17182b]">
                        {proj.clientName}
                      </h3>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={async () => {
                            const res = await api.admin.updatePortfolio(proj.id, {
                              publicVisible: !proj.publicVisible,
                            });
                            setPortfolio((prev) =>
                              prev.map((x) => (x.id === proj.id ? res.project : x)),
                            );
                          }}
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            proj.publicVisible
                              ? 'bg-[#77a44f]/15 text-[#3f6b24]'
                              : 'bg-slate-200 text-slate-600'
                          }`}
                        >
                          {proj.publicVisible ? 'Public' : 'Hidden'}
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await api.admin.deletePortfolio(proj.id);
                            setPortfolio((prev) =>
                              prev.filter((x) => x.id !== proj.id),
                            );
                            notify(`Removed "${proj.clientName}".`);
                          }}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-[#cb4d3e]"
                          aria-label={`Delete ${proj.clientName}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                    <p className="mt-2 text-sm text-slate-600">{proj.summary}</p>
                    <p className="mt-2 text-xs text-slate-400">{proj.approvalNote}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB: ENQUIRIES */}
        {tab === 'enquiries' && (
          <div className="space-y-4">
            {enquiries.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-600">
                No enquiries submitted yet. Submit one from the Contact page to inspect it here.
              </div>
            ) : (
              enquiries.map((enq) => (
                <div
                  key={enq.id}
                  className="rounded-2xl border border-slate-200 bg-white p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono-code text-xs font-bold text-[#292d6e]">
                          {enq.referenceCode}
                        </span>
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                          {enq.engagementModel}
                        </span>
                      </div>
                      <h3 className="font-display mt-1.5 text-lg font-bold text-[#17182b]">
                        {enq.customerName}{' '}
                        {enq.companyName ? `(${enq.companyName})` : ''}
                      </h3>
                      <p className="text-xs text-slate-500">
                        {enq.email} · {enq.phone} · Service:{' '}
                        <span className="font-semibold text-[#292d6e]">
                          {enq.requiredService}
                        </span>
                      </p>
                    </div>

                    <select
                      value={enq.status}
                      onChange={async (e) => {
                        const res = await api.admin.updateEnquiry(enq.id, {
                          status: e.target.value,
                        });
                        setEnquiries((prev) =>
                          prev.map((x) => (x.id === enq.id ? res.enquiry : x)),
                        );
                        notify(`Enquiry ${enq.referenceCode} set to ${res.enquiry.status}.`);
                      }}
                      className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold"
                    >
                      {['New', 'In Review', 'Quoted', 'Archived'].map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  <p className="mt-3 rounded-xl bg-slate-50 p-3.5 text-sm text-slate-700">
                    {enq.projectDescription}
                  </p>

                  {enq.attachment && (
                    <div className="mt-3">
                      <a
                        href={`/api/admin/enquiries/${enq.id}/attachment`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#292d6e] hover:bg-slate-50"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Download Attachment ({enq.attachment.originalName})
                      </a>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB: ORDERS & CRM */}
        {tab === 'orders' && crmSettings && crmStatus && (
          <div className="space-y-8">
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-lg font-bold text-[#17182b]">
                    CRM Integration Status &amp; Controls
                  </h2>
                  <p className="mt-1 text-xs text-slate-600">
                    Mode: <span className="font-semibold text-[#292d6e]">{crmStatus.modeLabel}</span> · Live CRM Connected:{' '}
                    <span className="font-semibold">{crmStatus.liveConnectionActive ? 'Yes' : 'No (Configurable Backend Adapter Ready)'}</span>
                  </p>
                </div>
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div className="rounded-xl border border-slate-200 p-4">
                  <label className="block text-xs font-semibold text-slate-600 uppercase">
                    CRM Platform Name (When Confirmed)
                  </label>
                  <input
                    type="text"
                    defaultValue={crmSettings.crmName}
                    onBlur={async (e) => {
                      const res = await api.admin.updateCrmSettings({
                        crmName: e.target.value,
                      });
                      setCrmSettings(res.crmSettings);
                      notify('CRM name updated.');
                    }}
                    className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>

                <div className="flex items-center justify-between rounded-xl border border-slate-200 p-4">
                  <div>
                    <span className="block text-xs font-semibold text-slate-700 uppercase">
                      Show Amount Paid / Due
                    </span>
                    <span className="text-[11px] text-slate-500">
                      Only expose if approved by management
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      const res = await api.admin.updateCrmSettings({
                        showPaymentAmounts: !crmSettings.showPaymentAmounts,
                      });
                      setCrmSettings(res.crmSettings);
                      setCrmStatus(res.crmStatus);
                      notify(
                        `Payment amount display ${
                          res.crmSettings.showPaymentAmounts ? 'enabled' : 'hidden'
                        }.`,
                      );
                    }}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                      crmSettings.showPaymentAmounts
                        ? 'bg-[#77a44f] text-white'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {crmSettings.showPaymentAmounts ? 'Approved & Shown' : 'Hidden'}
                  </button>
                </div>

                <div className="rounded-xl border border-slate-200 p-4 text-xs text-slate-600">
                  <span className="block font-semibold text-slate-700 uppercase">
                    Server Env Secrets
                  </span>
                  <p className="mt-1">
                    API Base URL Set: <b>{crmStatus.hasBaseUrlConfigured ? 'Yes' : 'No'}</b>
                  </p>
                  <p>
                    Private API Key Set: <b>{crmStatus.hasApiKeyConfigured ? 'Yes' : 'No'}</b>
                  </p>
                  <p className="mt-1 text-[11px] text-slate-400">
                    Credentials stay strictly server-side in <code className="font-mono-code">.env</code>.
                  </p>
                </div>
              </div>
            </div>

            {/* Sample Orders CRUD */}
            <div className="space-y-4">
              <h2 className="font-display text-lg font-bold text-[#17182b]">
                Demonstration Orders (Sample Data Subject to CRM Integration)
              </h2>

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const res = await api.admin.createOrder({
                    orderNumber: newOrderNum,
                    registeredPhone: newOrderPhone,
                    servicesOrdered: newOrderServices
                      .split(',')
                      .map((x) => x.trim())
                      .filter(Boolean),
                    expectedDeliveryDate: newOrderDelivery,
                    status: 'Received',
                  });
                  setOrders((prev) => [res.order, ...prev]);
                  setNewOrderNum('');
                  setNewOrderPhone('');
                  setNewOrderServices('');
                  setNewOrderDelivery('');
                  notify(`Added sample demo order ${res.order.orderNumber}.`);
                }}
                className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-5"
              >
                <input
                  type="text"
                  placeholder="Order # (e.g. WIMP-2026-1004)"
                  value={newOrderNum}
                  onChange={(e) => setNewOrderNum(e.target.value)}
                  required
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  type="tel"
                  placeholder="Registered Phone"
                  value={newOrderPhone}
                  onChange={(e) => setNewOrderPhone(e.target.value)}
                  required
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  placeholder="Services (comma-separated)"
                  value={newOrderServices}
                  onChange={(e) => setNewOrderServices(e.target.value)}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  type="date"
                  value={newOrderDelivery}
                  onChange={(e) => setNewOrderDelivery(e.target.value)}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-[#292d6e] px-4 py-2 text-xs font-semibold text-white"
                >
                  Add Demo Order
                </button>
              </form>

              <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 uppercase">
                    <tr>
                      <th className="px-4 py-3">Order #</th>
                      <th className="px-4 py-3">Phone</th>
                      <th className="px-4 py-3">Services</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Delivery</th>
                      <th className="px-4 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {orders.map((ord) => (
                      <tr key={ord.id}>
                        <td className="font-mono-code px-4 py-3 text-xs font-bold text-[#292d6e]">
                          {ord.orderNumber}
                        </td>
                        <td className="font-mono-code px-4 py-3 text-xs text-slate-600">
                          {ord.registeredPhone}
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-700">
                          {ord.servicesOrdered.join(', ')}
                        </td>
                        <td className="px-4 py-3">
                          <select
                            value={ord.status}
                            onChange={async (e) => {
                              const res = await api.admin.updateOrder(ord.id, {
                                status: e.target.value as OrderStatus,
                              });
                              setOrders((prev) =>
                                prev.map((x) => (x.id === ord.id ? res.order : x)),
                              );
                              notify(`Order ${ord.orderNumber} -> ${res.order.status}`);
                            }}
                            className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-semibold"
                          >
                            {['Received', 'In Production', 'Ready', 'Delivered'].map(
                              (st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ),
                            )}
                          </select>
                        </td>
                        <td className="font-mono-code px-4 py-3 text-xs text-slate-600">
                          {ord.expectedDeliveryDate}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={async () => {
                              await api.admin.deleteOrder(ord.id);
                              setOrders((prev) => prev.filter((x) => x.id !== ord.id));
                              notify(`Deleted sample order ${ord.orderNumber}.`);
                            }}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-[#cb4d3e]"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
