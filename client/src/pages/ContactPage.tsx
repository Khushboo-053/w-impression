import { useSearchParams } from 'react-router-dom';
import { ExternalLink, Mail, MapPin, MessageSquare, Phone } from 'lucide-react';
import { EnquiryForm } from '../components/EnquiryForm';

export function ContactPage() {
  const [searchParams] = useSearchParams();
  const preselectedService = searchParams.get('service') || '';
  const preselectedModel = searchParams.get('model') || '';

  return (
    <div className="bg-[#fcfcfd] pb-20">
      <section className="border-b border-slate-200 bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="font-mono-code inline-flex items-center rounded-full bg-[#292d6e]/10 px-3 py-1 text-xs font-semibold tracking-wider text-[#292d6e] uppercase">
            Contact &amp; Consultation
          </span>
          <h1 className="font-display mt-3 text-3xl font-bold text-[#17182b] sm:text-5xl">
            Request a Studio Consultation
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-600">
            Share your project or ongoing retainer requirements using our structured consultation form. Attach optional reference artwork or project documents directly.
          </p>
        </div>
      </section>

      <section
        id="enquiry"
        className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8"
      >
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Structured Enquiry Form */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:col-span-8">
            <h2 className="font-display text-2xl font-bold text-[#17182b]">
              Structured Enquiry Form
            </h2>
            <p className="mt-1 mb-6 text-sm text-slate-600">
              Fields marked with <span className="text-[#cb4d3e]">*</span> are required.
            </p>
            <EnquiryForm
              initialService={preselectedService}
              initialModel={preselectedModel}
            />
          </div>

          {/* Direct Studio Details */}
          <aside className="space-y-6 lg:col-span-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-7">
              <h2 className="font-display text-lg font-bold text-[#17182b]">
                Direct Studio Channels
              </h2>

              <div className="mt-5 space-y-4 text-sm text-slate-700">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#cb4d3e]" />
                  <div>
                    <span className="block font-semibold text-[#17182b]">Studio Address</span>
                    <span className="text-slate-600">
                      Sideeq Colony, Model Town A Road, Baramulla / Sopore, Jammu and Kashmir
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#77a44f]" />
                  <div>
                    <span className="block font-semibold text-[#17182b]">Phone</span>
                    <a
                      href="tel:+918951038815"
                      className="text-[#292d6e] hover:underline"
                    >
                      +91 8951038815
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#5c88be]" />
                  <div>
                    <span className="block font-semibold text-[#17182b]">Email</span>
                    <a
                      href="mailto:info@wimpression.in"
                      className="text-[#292d6e] hover:underline"
                    >
                      info@wimpression.in
                    </a>
                  </div>
                </div>
              </div>

              <div className="mt-6 space-y-2.5 border-t border-slate-100 pt-5">
                <a
                  href="https://wa.me/918951038815"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#3f6b24] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#32561c]"
                >
                  <MessageSquare className="h-4 w-4" />
                  Chat on WhatsApp
                </a>
                <a
                  href="https://maps.google.com/maps?q=34.26732490957713,74.45523786038369"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Open Studio Location in Google Maps
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <iframe
                title="WIMPRESSION Studio Google Map"
                src="https://maps.google.com/maps?q=34.26732490957713,74.45523786038369&hl=en&z=16&output=embed"
                className="h-60 w-full border-0"
                loading="lazy"
              />
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
