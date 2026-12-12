import rawCatalogue from './catalogue-seed.json';
import type { Category, CompanyProfile, ServiceItem } from '../types';

const CATEGORY_DESCRIPTIONS: Record<string, string> = {
  'cat-01': 'Visual identity systems, brand guidelines, graphic design, and marketing creatives.',
  'cat-02': 'Product labels, menus, tags, cards, stickers, and commercial print collateral.',
  'cat-03': 'Food packaging, pouch and wrapper artwork, jar and bottle labels, and structural mockups.',
  'cat-04': 'Acrylic cutting and engraving, business signage, nameplates, and promotional products.',
  'cat-05': 'Custom 3D printing, product prototyping, functional components, and small-batch manufacturing.',
  'cat-06': 'Business websites, WordPress platforms, e-commerce stores, web applications, and maintenance.',
  'cat-07': 'Social media management, paid Meta and Google campaigns, SEO, lead generation, and analytics.',
  'cat-08': 'Product, food, and commercial photography alongside video and social media content.',
  'cat-09': 'Custom ERP software, accounting, HR & payroll, inventory, CRM, process automation, and AI solutions.',
};

const seedServices = rawCatalogue.services as ServiceItem[];
const seedCategoriesBase = rawCatalogue.categories as Array<
  Omit<Category, 'description' | 'serviceCount' | 'subcategories'>
>;

export const FALLBACK_SERVICES: ServiceItem[] = seedServices.filter(
  (s) => s.status === 'Active' && s.publicVisible,
);

export const FALLBACK_CATEGORIES: Category[] = seedCategoriesBase
  .filter((c) => c.publicVisible)
  .map((cat) => {
    const active = FALLBACK_SERVICES.filter((s) => s.categoryId === cat.id);
    const subcategories = Array.from(
      new Set(active.map((s) => s.subcategory).filter((x): x is string => Boolean(x))),
    );
    return {
      ...cat,
      description: CATEGORY_DESCRIPTIONS[cat.id] || '',
      serviceCount: active.length,
      subcategories,
    };
  });

export const FALLBACK_COMPANY: CompanyProfile = {
  brandName: 'W[IMPRESSION]',
  companyName: 'WIMPRESSION Technologies',
  tagline: 'TECHNOLOGIES SIMPLIFIED.',
  positioning: 'A Multidisciplinary Creative, Production & Technology Studio.',
  philosophy: 'CREATE. PRODUCE. DIGITISE. GROW.',
  foundedYear: 2014,
  address: 'Sideeq Colony, Model Town A Road, Baramulla / Sopore, Jammu and Kashmir',
  phone: '+91 8951038815',
  phoneHref: 'tel:+918951038815',
  whatsappNumber: '918951038815',
  email: 'info@wimpression.in',
  website: 'https://www.wimpression.in/',
  instagram: 'https://instagram.com/wimpresson.in',
  linkedin: 'https://www.linkedin.com/company/w-impression',
  googleReviewsUrl: 'https://g.page/r/CS3EUKM_dG0dEBM/review',
  mapCoordinates: {
    lat: 34.26732490957713,
    lng: 74.45523786038369,
  },
  verifiedWorkingProcess: ['Enquiry', 'Quotation', 'Design', 'Your approval', 'Delivery'],
};
