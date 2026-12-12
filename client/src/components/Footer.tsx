import { Link } from 'react-router-dom';
import { ExternalLink, Mail, MapPin, Phone } from 'lucide-react';
import { SpectrumBar } from './SpectrumBar';

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-[#131533] text-slate-300">
      <SpectrumBar className="h-1" />
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-3 rounded-xl bg-white px-3.5 py-2 shadow-sm">
              <img
                src="/images/wimpression-logo.png"
                alt="WIMPRESSION Technologies"
                className="h-10 w-auto object-contain"
              />
            </div>
            <p className="text-sm font-semibold tracking-wide text-white">
              CREATE. PRODUCE. DIGITISE. GROW.
            </p>
            <p className="text-sm leading-relaxed text-slate-400">
              WIMPRESSION Technologies — A Multidisciplinary Creative, Production &amp; Technology Studio. Operating since 2014 as one integrated company.
            </p>
          </div>

          <div>
            <h3 className="font-display text-xs font-semibold tracking-wider text-white uppercase">
              Navigation
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/" className="transition-colors hover:text-white">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/services" className="transition-colors hover:text-white">
                  Services Catalogue
                </Link>
              </li>
              <li>
                <Link to="/crm" className="transition-colors hover:text-white">
                  CRM Project Showcase
                </Link>
              </li>
              <li>
                <Link to="/check-my-orders" className="transition-colors hover:text-white">
                  Check My Orders
                </Link>
              </li>
              <li>
                <Link to="/about" className="transition-colors hover:text-white">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact#enquiry" className="transition-colors hover:text-white">
                  Request Consultation
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-xs font-semibold tracking-wider text-white uppercase">
              Studio Contact
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-300">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#5c88be]" />
                <span>
                  Sideeq Colony, Model Town A Road, Baramulla / Sopore, Jammu and Kashmir
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#77a44f]" />
                <a href="tel:+918951038815" className="transition-colors hover:text-white">
                  +91 8951038815
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#eab636]" />
                <a href="mailto:info@wimpression.in" className="transition-colors hover:text-white">
                  info@wimpression.in
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-xs font-semibold tracking-wider text-white uppercase">
              Connect &amp; Portal
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <a
                  href="https://instagram.com/wimpresson.in"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-white"
                >
                  Instagram <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </li>
              <li>
                <a
                  href="https://www.linkedin.com/company/w-impression"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-white"
                >
                  LinkedIn <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </li>
              <li>
                <a
                  href="https://maps.google.com/maps?q=34.26732490957713,74.45523786038369"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-white"
                >
                  Google Maps Location <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </li>
              {/* Admin portal temporarily commented out for initial review
              <li className="pt-2">
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:bg-white/10"
                >
                  Authorised Admin Portal
                </Link>
              </li>
              */}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} WIMPRESSION Technologies (W[IMPRESSION]). Established 2014.
          </p>
          <p>
            Staged Review Build · CRM Order Tracking currently configured in Demonstration Mode pending company API access.
          </p>
        </div>
      </div>
    </footer>
  );
}
