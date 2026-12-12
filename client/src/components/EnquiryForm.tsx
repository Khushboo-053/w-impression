import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FileUp,
  Loader2,
  MessageSquareShare,
  Send,
  X,
} from 'lucide-react';
import { api, ApiError } from '../lib/api';
import type { Category, EngagementModel, ServiceItem } from '../types';

interface EnquiryFormProps {
  initialService?: string;
  initialModel?: string;
}

export function EnquiryForm({ initialService = '', initialModel = '' }: EnquiryFormProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [catalogLoading, setCatalogLoading] = useState(true);

  const [customerName, setCustomerName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [requiredService, setRequiredService] = useState(initialService);
  const [engagementModel, setEngagementModel] = useState<EngagementModel>(
    initialModel === 'Structured Project'
      ? 'Structured Project'
      : 'Managed Monthly Consultation Retainer',
  );
  const [projectDescription, setProjectDescription] = useState('');
  const [file, setFile] = useState<File | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [successRef, setSuccessRef] = useState<string | null>(null);

  useEffect(() => {
    if (initialService) setRequiredService(initialService);
  }, [initialService]);

  useEffect(() => {
    if (
      initialModel === 'Structured Project' ||
      initialModel === 'Managed Monthly Consultation Retainer'
    ) {
      setEngagementModel(initialModel);
    }
  }, [initialModel]);

  useEffect(() => {
    let mounted = true;
    Promise.all([api.getCategories(), api.getServices()])
      .then(([catRes, svcRes]) => {
        if (!mounted) return;
        setCategories(catRes.categories);
        setServices(svcRes.services);
      })
      .catch(() => {
        // Fallback smoothly if API fails briefly
      })
      .finally(() => {
        if (mounted) setCatalogLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const groupedServices = useMemo(() => {
    return categories
      .map((cat) => ({
        category: cat,
        items: services.filter((s) => s.categoryId === cat.id),
      }))
      .filter((group) => group.items.length > 0);
  }, [categories, services]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setFieldErrors({});

    const nextErrors: Record<string, string> = {};
    if (customerName.trim().length < 2) {
      nextErrors.customerName = 'Please enter your name.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (phone.replace(/\D/g, '').length < 7) {
      nextErrors.phone = 'Please enter a valid phone number.';
    }
    if (!requiredService) {
      nextErrors.requiredService = 'Please choose a service.';
    }
    if (projectDescription.trim().length < 10) {
      nextErrors.projectDescription =
        'Please describe your requirement (minimum 10 characters).';
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      setErrorMsg('Please review the highlighted fields before submitting.');
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('customerName', customerName.trim());
      formData.append('companyName', companyName.trim());
      formData.append('email', email.trim());
      formData.append('phone', phone.trim());
      formData.append('requiredService', requiredService);
      formData.append('engagementModel', engagementModel);
      formData.append('projectDescription', projectDescription.trim());
      if (file) {
        formData.append('attachment', file);
      }

      const res = await api.submitEnquiry(formData);
      setSuccessRef(res.referenceCode);
    } catch (err) {
      if (err instanceof ApiError && err.status !== 502 && err.status !== 404) {
        setErrorMsg(err.message);
        if (err.data?.fields && typeof err.data.fields === 'object') {
          setFieldErrors(err.data.fields as Record<string, string>);
        }
      } else {
        setErrorMsg(
          'Backend enquiry server is not connected to this static preview. Use the "Also Send via WhatsApp" option below to send your structured enquiry directly.',
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappText = encodeURIComponent(
    [
      `Consultation Request (${successRef || 'New Enquiry'})`,
      `Name: ${customerName}`,
      companyName ? `Company: ${companyName}` : '',
      `Service: ${requiredService}`,
      `Engagement Model: ${engagementModel}`,
      `Description: ${projectDescription}`,
    ]
      .filter(Boolean)
      .join('\n'),
  );

  if (successRef) {
    return (
      <div className="rounded-2xl border border-[#77a44f]/40 bg-emerald-50/60 p-8">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#77a44f] text-white">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <div className="space-y-3">
            <h3 className="font-display text-xl font-bold text-[#17182b]">
              Consultation Request Received
            </h3>
            <p className="text-sm leading-relaxed text-slate-700">
              Thank you, <span className="font-semibold">{customerName}</span>. Your structured enquiry has been logged for{' '}
              <span className="font-semibold text-[#292d6e]">{requiredService}</span> under{' '}
              <span className="font-semibold">{engagementModel}</span>.
            </p>
            <div className="inline-flex items-center gap-2 rounded-lg border border-emerald-200 bg-white px-4 py-2 text-sm">
              <span className="text-slate-500">Reference ID:</span>
              <span className="font-mono-code font-bold text-[#292d6e]">
                {successRef}
              </span>
            </div>

            <div className="flex flex-wrap gap-3 pt-3">
              <a
                href={`https://wa.me/918951038815?text=${whatsappText}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-[#3f6b24] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#32561c]"
              >
                <MessageSquareShare className="h-4 w-4" />
                Also Share via WhatsApp
              </a>
              <button
                type="button"
                onClick={() => {
                  setSuccessRef(null);
                  setProjectDescription('');
                  setFile(null);
                }}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Submit Another Enquiry
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {errorMsg && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-[#cb4d3e]/40 bg-red-50 px-4 py-3 text-sm text-[#9c2e21]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="enq-name"
            className="block text-xs font-semibold tracking-wide text-slate-700 uppercase"
          >
            Customer Name <span className="text-[#cb4d3e]">*</span>
          </label>
          <input
            id="enq-name"
            type="text"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Your full name"
            className={`mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition-colors focus:ring-2 ${
              fieldErrors.customerName
                ? 'border-[#cb4d3e] focus:ring-[#cb4d3e]/20'
                : 'border-slate-300 focus:border-[#292d6e] focus:ring-[#292d6e]/15'
            }`}
            required
          />
          {fieldErrors.customerName && (
            <p className="mt-1 text-xs text-[#cb4d3e]">{fieldErrors.customerName}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="enq-company"
            className="block text-xs font-semibold tracking-wide text-slate-700 uppercase"
          >
            Company Name
          </label>
          <input
            id="enq-company"
            type="text"
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            placeholder="Business or organisation (optional)"
            className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-[#292d6e] focus:ring-2 focus:ring-[#292d6e]/15"
          />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="enq-email"
            className="block text-xs font-semibold tracking-wide text-slate-700 uppercase"
          >
            Email <span className="text-[#cb4d3e]">*</span>
          </label>
          <input
            id="enq-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
            className={`mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition-colors focus:ring-2 ${
              fieldErrors.email
                ? 'border-[#cb4d3e] focus:ring-[#cb4d3e]/20'
                : 'border-slate-300 focus:border-[#292d6e] focus:ring-[#292d6e]/15'
            }`}
            required
          />
          {fieldErrors.email && (
            <p className="mt-1 text-xs text-[#cb4d3e]">{fieldErrors.email}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="enq-phone"
            className="block text-xs font-semibold tracking-wide text-slate-700 uppercase"
          >
            Phone Number <span className="text-[#cb4d3e]">*</span>
          </label>
          <input
            id="enq-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98XXXXXXXX"
            className={`mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition-colors focus:ring-2 ${
              fieldErrors.phone
                ? 'border-[#cb4d3e] focus:ring-[#cb4d3e]/20'
                : 'border-slate-300 focus:border-[#292d6e] focus:ring-[#292d6e]/15'
            }`}
            required
          />
          {fieldErrors.phone && (
            <p className="mt-1 text-xs text-[#cb4d3e]">{fieldErrors.phone}</p>
          )}
        </div>
      </div>

      <div>
        <label
          htmlFor="enq-service"
          className="block text-xs font-semibold tracking-wide text-slate-700 uppercase"
        >
          Required Service <span className="text-[#cb4d3e]">*</span>
        </label>
        <select
          id="enq-service"
          value={requiredService}
          onChange={(e) => setRequiredService(e.target.value)}
          disabled={catalogLoading}
          className={`mt-1.5 w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm outline-none transition-colors focus:ring-2 ${
            fieldErrors.requiredService
              ? 'border-[#cb4d3e] focus:ring-[#cb4d3e]/20'
              : 'border-slate-300 focus:border-[#292d6e] focus:ring-[#292d6e]/15'
          }`}
          required
        >
          <option value="">
            {catalogLoading ? 'Loading active services...' : 'Select a service from the catalogue'}
          </option>
          <option value="General Studio Consultation (Multiple Services)">
            General Studio Consultation (Multiple Services)
          </option>
          {groupedServices.map(({ category, items }) => (
            <optgroup key={category.id} label={category.name}>
              {items.map((svc) => (
                <option key={svc.id} value={svc.name}>
                  {svc.name}
                </option>
              ))}
            </optgroup>
          ))}
          <option value="Other">Other</option>
        </select>
        {fieldErrors.requiredService && (
          <p className="mt-1 text-xs text-[#cb4d3e]">{fieldErrors.requiredService}</p>
        )}
      </div>

      <div>
        <span className="block text-xs font-semibold tracking-wide text-slate-700 uppercase">
          Engagement Model <span className="text-[#cb4d3e]">*</span>
        </span>
        <div className="mt-2 grid gap-3 sm:grid-cols-2">
          <label
            className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-all ${
              engagementModel === 'Managed Monthly Consultation Retainer'
                ? 'border-[#292d6e] bg-[#292d6e]/5 ring-1 ring-[#292d6e]'
                : 'border-slate-200 hover:border-slate-300'
            }`}
          >
            <input
              type="radio"
              name="engagementModel"
              value="Managed Monthly Consultation Retainer"
              checked={engagementModel === 'Managed Monthly Consultation Retainer'}
              onChange={() => setEngagementModel('Managed Monthly Consultation Retainer')}
              className="mt-1 accent-[#292d6e]"
            />
            <div>
              <span className="block text-sm font-semibold text-[#17182b]">
                Managed Monthly Consultation Retainer
              </span>
              <span className="mt-0.5 block text-xs text-slate-500">
                Existing ongoing monthly studio partnership
              </span>
            </div>
          </label>

          <label
            className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-all ${
              engagementModel === 'Structured Project'
                ? 'border-[#292d6e] bg-[#292d6e]/5 ring-1 ring-[#292d6e]'
                : 'border-slate-200 hover:border-slate-300'
            }`}
          >
            <input
              type="radio"
              name="engagementModel"
              value="Structured Project"
              checked={engagementModel === 'Structured Project'}
              onChange={() => setEngagementModel('Structured Project')}
              className="mt-1 accent-[#292d6e]"
            />
            <div>
              <span className="block text-sm font-semibold text-[#17182b]">
                Structured Project
              </span>
              <span className="mt-0.5 block text-xs text-amber-700">
                Proposed option (subject to management confirmation)
              </span>
            </div>
          </label>
        </div>
      </div>

      <div>
        <label
          htmlFor="enq-desc"
          className="block text-xs font-semibold tracking-wide text-slate-700 uppercase"
        >
          Project Description <span className="text-[#cb4d3e]">*</span>
        </label>
        <textarea
          id="enq-desc"
          rows={4}
          value={projectDescription}
          onChange={(e) => setProjectDescription(e.target.value)}
          placeholder="Tell us about your scope, quantities (if printing/packaging), timeline, or business objectives..."
          className={`mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition-colors focus:ring-2 ${
            fieldErrors.projectDescription
              ? 'border-[#cb4d3e] focus:ring-[#cb4d3e]/20'
              : 'border-slate-300 focus:border-[#292d6e] focus:ring-[#292d6e]/15'
          }`}
          required
        />
        {fieldErrors.projectDescription && (
          <p className="mt-1 text-xs text-[#cb4d3e]">{fieldErrors.projectDescription}</p>
        )}
      </div>

      <div>
        <span className="block text-xs font-semibold tracking-wide text-slate-700 uppercase">
          Optional File Upload
        </span>
        <div className="mt-1.5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 px-4 py-3">
          <label className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-700">
            <FileUp className="h-4 w-4 text-[#292d6e]" />
            <span className="font-medium">
              {file ? file.name : 'Attach reference artwork, brief, or specification (max 10 MB)'}
            </span>
            <input
              type="file"
              className="sr-only"
              accept=".pdf,.png,.jpg,.jpeg,.webp,.svg,.ai,.eps,.doc,.docx,.zip"
              onChange={(e) => {
                const chosen = e.target.files?.[0] || null;
                if (chosen && chosen.size > 10 * 1024 * 1024) {
                  setErrorMsg('File exceeds maximum allowed size of 10 MB.');
                  return;
                }
                setFile(chosen);
              }}
            />
          </label>
          {file && (
            <button
              type="button"
              onClick={() => setFile(null)}
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-slate-500 hover:bg-slate-200"
            >
              <X className="h-3.5 w-3.5" />
              Remove
            </button>
          )}
        </div>
        <p className="mt-1 text-xs text-slate-500">
          Supported: PDF, PNG, JPG, SVG, AI, EPS, DOC, DOCX, ZIP.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-xl bg-[#292d6e] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#1e2257] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Submitting Consultation Request...
              </>
            ) : (
              <>
                <Send className="h-4 w-4" />
                Submit Consultation Request
              </>
            )}
          </button>

          <a
            href={`https://wa.me/918951038815?text=${whatsappText}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-xl border border-[#3f6b24]/30 bg-emerald-50/70 px-4 py-3 text-xs font-semibold text-[#3f6b24] transition-colors hover:bg-emerald-100"
          >
            <MessageSquareShare className="h-4 w-4" />
            Also Send via WhatsApp
          </a>
        </div>

        <span className="text-xs text-slate-500">
          Submitted securely to WIMPRESSION Studio Desk
        </span>
      </div>
    </form>
  );
}
