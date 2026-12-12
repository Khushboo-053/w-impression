import { useEffect, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Clock,
  Info,
  Loader2,
  PackageCheck,
  PackageSearch,
  Phone,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { api, ApiError } from '../lib/api';
import type { CustomerSafeOrder, OrderConfig, OrderStatus } from '../types';

const STATUS_STEPS: OrderStatus[] = ['Received', 'In Production', 'Ready', 'Delivered'];

export function CheckOrderPage() {
  const [searchParams] = useSearchParams();
  const initialOrder = searchParams.get('order') || '';
  const initialPhone = searchParams.get('phone') || '';

  const [config, setConfig] = useState<OrderConfig | null>(null);
  const [orderNumber, setOrderNumber] = useState(initialOrder);
  const [phoneNumber, setPhoneNumber] = useState(initialPhone);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [rateLimitedSeconds, setRateLimitedSeconds] = useState<number | null>(null);
  const [orderResult, setOrderResult] = useState<CustomerSafeOrder | null>(null);

  useEffect(() => {
    let mounted = true;
    api
      .getOrderConfig()
      .then((res) => {
        if (mounted) setConfig(res);
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (initialOrder && initialPhone) {
      setOrderNumber(initialOrder);
      setPhoneNumber(initialPhone);
      void performLookup(initialOrder, initialPhone);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialOrder, initialPhone]);

  const performLookup = async (ord: string, ph: string) => {
    setErrorMsg(null);
    setRateLimitedSeconds(null);
    setOrderResult(null);

    if (!ord.trim() || ph.replace(/\D/g, '').length < 7) {
      setErrorMsg('Please enter both your Order Number and Registered Phone Number.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.lookupOrder(ord.trim(), ph.trim());
      setOrderResult(res.order);
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMsg(err.message);
        if (err.status === 429 && typeof err.data?.retryAfterSeconds === 'number') {
          setRateLimitedSeconds(err.data.retryAfterSeconds);
        }
      } else {
        setErrorMsg('Unable to check order status right now. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void performLookup(orderNumber, phoneNumber);
  };

  const activeStepIndex = orderResult
    ? STATUS_STEPS.indexOf(orderResult.status)
    : -1;

  return (
    <div className="bg-[#fcfcfd] pb-20">
      <section className="border-b border-slate-200 bg-white py-14">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <span className="font-mono-code inline-flex items-center gap-1.5 rounded-full bg-[#292d6e]/10 px-3 py-1 text-xs font-semibold tracking-wider text-[#292d6e] uppercase">
            <PackageSearch className="h-3.5 w-3.5" />
            Customer Order Tracking
          </span>
          <h1 className="font-display mt-3 text-3xl font-bold text-[#17182b] sm:text-5xl">
            Check My Orders
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-600">
            Enter your WIMPRESSION Order Number and Registered Phone Number. Your request is verified securely on the backend without exposing internal studio records or credentials.
          </p>

          {/* Transparent Demo Mode Notice */}
          <div className="mt-6 flex items-start gap-3 rounded-2xl border border-amber-300/80 bg-amber-50 p-4 text-sm text-amber-950">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
            <div className="space-y-1">
              <p className="font-semibold">
                {config?.liveConnectionActive
                  ? 'Live CRM Adapter Connected'
                  : 'Demonstration Mode — Sample Data Only (Pending Live CRM Integration)'}
              </p>
              <p className="text-xs leading-relaxed text-amber-900">
                {config?.liveConnectionActive
                  ? 'Connected securely to the configured company CRM via server-side API adapter.'
                  : 'This order tracker demonstrates the complete secure backend workflow using clearly labelled sample demonstration data. Live CRM integration remains configurable until WIMPRESSION provides its CRM platform name, API documentation, and access credentials.'}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 pt-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Lookup Form */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:col-span-7">
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div>
                <label
                  htmlFor="ord-number"
                  className="block text-xs font-semibold tracking-wide text-slate-700 uppercase"
                >
                  Order Number <span className="text-[#cb4d3e]">*</span>
                </label>
                <input
                  id="ord-number"
                  type="text"
                  value={orderNumber}
                  onChange={(e) => setOrderNumber(e.target.value)}
                  placeholder="e.g., WIMP-2026-1001"
                  className="font-mono-code mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm uppercase outline-none focus:border-[#292d6e] focus:ring-2 focus:ring-[#292d6e]/15"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="ord-phone"
                  className="block text-xs font-semibold tracking-wide text-slate-700 uppercase"
                >
                  Registered Phone Number <span className="text-[#cb4d3e]">*</span>
                </label>
                <div className="relative mt-1.5">
                  <Phone className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="ord-phone"
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="Registered phone used on order"
                    className="w-full rounded-xl border border-slate-300 py-2.5 pr-3.5 pl-10 text-sm outline-none focus:border-[#292d6e] focus:ring-2 focus:ring-[#292d6e]/15"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#292d6e] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1e2257] disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Verifying with Backend...
                  </>
                ) : (
                  <>
                    <PackageSearch className="h-4 w-4" />
                    Check Order Status
                  </>
                )}
              </button>
            </form>

            {errorMsg && (
              <div
                role="alert"
                className={`mt-5 rounded-xl border p-4 text-sm ${
                  rateLimitedSeconds
                    ? 'border-amber-300 bg-amber-50 text-amber-950'
                    : 'border-[#cb4d3e]/40 bg-red-50 text-[#9c2e21]'
                }`}
              >
                <p className="font-medium">{errorMsg}</p>
                {rateLimitedSeconds && (
                  <p className="font-mono-code mt-1 text-xs">
                    Cooldown window: ~{Math.ceil(rateLimitedSeconds / 60)} minute(s).
                  </p>
                )}
              </div>
            )}

            <div className="mt-6 flex items-start gap-2.5 border-t border-slate-100 pt-5 text-xs text-slate-500">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#77a44f]" />
              <span>
                Security controls: All lookups route through the WIMPRESSION backend, strip internal staff notes, and temporarily pause verification after repeated incorrect attempts.
              </span>
            </div>
          </div>

          {/* Sample Demo Helper Box */}
          <aside className="space-y-5 lg:col-span-5">
            {config?.demoHelperVisible && config.sampleTestOrders.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <span className="font-mono-code text-xs font-semibold tracking-wider text-[#292d6e] uppercase">
                  Sample Data for Review
                </span>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  Click any sample demonstration order below to autofill and test the verification flow:
                </p>

                <div className="mt-4 space-y-2.5">
                  {config.sampleTestOrders.map((sample) => (
                    <button
                      key={sample.orderNumber}
                      type="button"
                      onClick={() => {
                        setOrderNumber(sample.orderNumber);
                        setPhoneNumber(sample.phoneNumber);
                        void performLookup(sample.orderNumber, sample.phoneNumber);
                      }}
                      className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-left transition-colors hover:border-[#292d6e] hover:bg-[#292d6e]/5"
                    >
                      <div>
                        <span className="font-mono-code block text-xs font-bold text-[#292d6e]">
                          {sample.orderNumber}
                        </span>
                        <span className="block text-[11px] text-slate-500">
                          {sample.label}
                        </span>
                      </div>
                      <span className="font-mono-code text-[11px] text-slate-600">
                        {sample.phoneNumber}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="rounded-2xl border border-slate-200 bg-white p-6 text-xs leading-relaxed text-slate-600">
              <h3 className="font-display text-sm font-bold text-[#17182b]">
                Workflow Architecture
              </h3>
              <ol className="mt-3 space-y-1.5">
                <li>1. Customer submits Order Number &amp; Phone Number</li>
                <li>2. Backend enforces rate limiting &amp; calls CRM Adapter</li>
                <li>3. CRM verifies match &amp; excludes internal staff notes</li>
                <li>4. Payment figures appear only when approved by management</li>
              </ol>
            </div>
          </aside>
        </div>

        {/* Matched Order Display */}
        {orderResult && (
          <div className="animate-fade-up mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-mono-code text-xl font-bold text-[#292d6e]">
                    {orderResult.orderNumber}
                  </span>
                  {orderResult.isSampleDemo && (
                    <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900">
                      Sample Demo Record
                    </span>
                  )}
                </div>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                  <Calendar className="h-3.5 w-3.5" />
                  Order Date: {orderResult.orderDate}
                </p>
              </div>

              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#292d6e]/10 px-4 py-1.5 text-sm font-semibold text-[#292d6e]">
                {orderResult.status === 'Delivered' ? (
                  <CheckCircle2 className="h-4 w-4 text-[#77a44f]" />
                ) : orderResult.status === 'Ready' ? (
                  <PackageCheck className="h-4 w-4 text-[#77a44f]" />
                ) : orderResult.status === 'In Production' ? (
                  <Clock className="h-4 w-4 text-[#5c88be]" />
                ) : (
                  <Truck className="h-4 w-4 text-[#eab636]" />
                )}
                {orderResult.status}
              </span>
            </div>

            {/* Progress Bar */}
            <div className="mt-6">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {STATUS_STEPS.map((step, idx) => {
                  const completed = idx <= activeStepIndex;
                  return (
                    <div
                      key={step}
                      className={`rounded-xl border p-3 ${
                        completed
                          ? 'border-[#292d6e] bg-[#292d6e]/5'
                          : 'border-slate-200 bg-slate-50 opacity-60'
                      }`}
                    >
                      <span className="font-mono-code block text-[11px] font-bold text-[#292d6e]">
                        0{idx + 1}
                      </span>
                      <span className="mt-0.5 block text-xs font-semibold text-[#17182b]">
                        {step}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-6 grid gap-6 sm:grid-cols-2">
              <div className="rounded-xl bg-slate-50 p-4">
                <span className="block text-xs font-semibold tracking-wide text-slate-500 uppercase">
                  Services Ordered
                </span>
                <ul className="mt-2 space-y-1.5 text-sm font-medium text-[#17182b]">
                  {orderResult.servicesOrdered.map((svc, idx) => (
                    <li key={idx} className="flex items-center gap-2">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#77a44f]" />
                      {svc}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-4">
                <div className="rounded-xl bg-slate-50 p-4">
                  <span className="block text-xs font-semibold tracking-wide text-slate-500 uppercase">
                    Expected Delivery Date
                  </span>
                  <span className="font-mono-code mt-1 block text-base font-bold text-[#17182b]">
                    {orderResult.expectedDeliveryDate || 'To be confirmed'}
                  </span>
                </div>

                {orderResult.paymentVisible ? (
                  <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-200 bg-white p-4">
                    <div>
                      <span className="block text-[11px] font-semibold text-slate-500 uppercase">
                        Amount Paid
                      </span>
                      <span className="font-mono-code mt-1 block text-sm font-bold text-[#3f6b24]">
                        {orderResult.amountPaid}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[11px] font-semibold text-slate-500 uppercase">
                        Amount Due
                      </span>
                      <span className="font-mono-code mt-1 block text-sm font-bold text-[#17182b]">
                        {orderResult.amountDue}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600">
                    <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#5c88be]" />
                    <span>
                      Amount Paid / Amount Due display is hidden until approved by WIMPRESSION management.
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
