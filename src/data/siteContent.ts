import type { CustomerCategorySlug, Product } from '../types/store';

export const VAT_RATE = 0.2;

export function calcIncVatPence(exVatPence: number): number {
  return Math.round(exVatPence * (1 + VAT_RATE));
}

export function formatGBP(pence: number): string {
  return `£${(pence / 100).toFixed(2)}`;
}

export function isTimberCategory(categories: string[]): boolean {
  return categories.some((c) =>
    ['Decking', 'Dimensional Timber', 'Cladding', 'Timber Screening', 'Brazilian Slate'].includes(c),
  );
}

export interface CategoryGroup {
  slug: CustomerCategorySlug;
  title: string;
  subtitle: string;
  wcCategories: string[];
  image: string;
}

export const PRODUCT_CATEGORY_GROUPS: CategoryGroup[] = [
  {
    slug: 'timber-decking',
    title: 'Timber Decking',
    subtitle:
      'Clear & Better grade Southern Yellow Pine decking boards, radius-edge profiles, and anti-slip resin insert options.',
    wcCategories: ['Decking'],
    image: '/images/products/clear-grade-decking-25mm-x-140mm-with-anti-slip-inserts.jpg',
  },
  {
    slug: 'structural-timber',
    title: 'Structural & Dimensional Timber',
    subtitle:
      'Dense Select Structural joists and framing sections, #1 Construction grade posts (90×90mm and 140×140mm), and wide Clear Grade boards.',
    wcCategories: ['Dimensional Timber'],
    image: '/images/products/dense-select-structural-grade-38mm-x-140mm.jpg',
  },
  {
    slug: 'fixings',
    title: 'Decking Fixings',
    subtitle:
      'A2 and A4 marine-grade stainless-steel Torx drive decking screws and Timber-Fix hex-drive structural fasteners.',
    wcCategories: ['Deck Screws'],
    image: '/images/products/eurotec-floor-fix-a4-stainless-steel-torx-drive-deck-screw-4-8-x-75mm-250-box-plus-t20-torx-drive-head.jpg',
  },
  {
    slug: 'cladding-screening',
    title: 'Cladding & Timber Screening',
    subtitle:
      'Microline and Shiplap Clear Grade cladding, square-edge S4S screening slats, radius-edge battens, and balusters.',
    wcCategories: ['Cladding', 'Timber Screening'],
    image: '/images/products/clear-grade-19mm-x-138mm-microline-cladding.jpg',
  },
  {
    slug: 'woodcare',
    title: 'Woodcare & Maintenance',
    subtitle:
      'Penetrating deck sealers, semi-solid oils, transparent stains, cleaners, and exterior woodcare application brushes.',
    wcCategories: ['woodcare', 'brushes'],
    image: '/images/products/timber-shield-pro.jpg',
  },
  {
    slug: 'other-materials',
    title: 'Other Materials',
    subtitle:
      'Cloud Grey and Ebony calibrated Brazilian slate paving packs available alongside timber supply orders.',
    wcCategories: ['Brazilian Slate'],
    image: '/images/products/cloud-grey-brazilian-slate.jpg',
  },
];

export function matchesCategoryGroup(product: Product, groupSlug: CustomerCategorySlug): boolean {
  if (groupSlug === 'all') return true;
  const group = PRODUCT_CATEGORY_GROUPS.find((g) => g.slug === groupSlug);
  if (!group) return true;
  return product.categories.some((c) => group.wcCategories.includes(c));
}

export interface PortfolioProject {
  id: string;
  title: string;
  category: 'Residential' | 'Elevated & Screening' | 'Garden Structures' | 'Commercial';
  location: string;
  description: string;
  materials: string;
  image: string;
  span?: 'wide' | 'tall' | 'standard';
}

export const PORTFOLIO_PROJECTS: PortfolioProject[] = [
  {
    id: 'bents-bridge',
    title: 'Bents Home & Garden — Night Walk Timber Bridge',
    category: 'Commercial',
    location: 'Glazebury, Warrington (Client: Wright Landscapes)',
    description:
      'Commissioned by Wright Landscapes to construct a bespoke structural timber bridge as part of the Alice in Wonderland night walk installation at Bents Home & Garden.',
    materials: 'Structural Southern Yellow Pine framing & heavy-duty walkway timbers',
    image: '/images/projects/bents-garden.jpg',
    span: 'tall',
  },
  {
    id: 'heaton-mersey',
    title: 'Elevated Decking Area & Privacy Screening',
    category: 'Elevated & Screening',
    location: 'Heaton Mersey, Stockport',
    description:
      'Multi-level domestic installation resolving steep garden access and persistent waterlogging by building an elevated Southern Yellow Pine terrace with integrated screening.',
    materials: 'Clear Grade SYP decking, structural subframe & S4S screening',
    image: '/images/projects/heaton-mersey.jpeg',
    span: 'wide',
  },
  {
    id: 'wilmslow-studio',
    title: 'Bespoke Garden Office & Creative Studio',
    category: 'Garden Structures',
    location: 'Wilmslow, Cheshire · 14-day build',
    description:
      'Design and build of a fully insulated summer house, creative studio, and garden office with an integrated timber deck entrance for year-round studio use.',
    materials: 'Insulated timber structure, exterior cladding & SYP decking terrace',
    image: '/images/projects/wilmslow-office.jpeg',
    span: 'wide',
  },
  {
    id: 'residential-terrace',
    title: 'Contemporary Garden Deck & Steps',
    category: 'Residential',
    location: 'Greater Manchester',
    description:
      'Clean-lined Clear & Better grade Southern Yellow Pine garden terrace with wide step transitions and concealed stainless-steel fixings.',
    materials: 'Clear Grade 25×140mm Radius Edge SYP & A4 stainless screws',
    image: '/images/projects/hero-deck.jpg',
    span: 'standard',
  },
  {
    id: 'planter-seating',
    title: 'Bespoke Timber Planters & Slatted Screening',
    category: 'Elevated & Screening',
    location: 'South Manchester',
    description:
      'Custom architectural planters and horizontal screening slats crafted to frame outdoor seating and soften boundary walls.',
    materials: 'Clear Grade 19×88mm S4S slats & structural SYP framing',
    image: '/images/projects/planter-5.jpg',
    span: 'standard',
  },
  {
    id: 'summerhouse-deck',
    title: 'Summer House Wrap-Around Timber Terrace',
    category: 'Garden Structures',
    location: 'Cheshire',
    description:
      'Bespoke summer house and low-level Southern Yellow Pine deck designed to link lawn levels with sheltered outdoor seating.',
    materials: 'Southern Yellow Pine decking & Clear Grade cladding',
    image: '/images/projects/summerhouse.jpeg',
    span: 'standard',
  },
  {
    id: 'garden-entertaining',
    title: 'Multi-Zone Outdoor Entertaining Deck',
    category: 'Residential',
    location: 'Manchester',
    description:
      'Expansive garden decking layout engineered with board direction changes to define dining and lounge areas.',
    materials: '25×140mm Southern Yellow Pine boards & 38×140mm structural joists',
    image: '/images/projects/project-2.jpeg',
    span: 'standard',
  },
  {
    id: 'timber-steps-detail',
    title: 'Precision Mitred Steps & Edge Trim',
    category: 'Residential',
    location: 'Greater Manchester',
    description:
      'Crisp radius-edge board alignment with bespoke fascia detailing and flush stainless-steel Torx fasteners.',
    materials: 'Clear Grade SYP & Eurotec A4 Torx fasteners',
    image: '/images/projects/project-7.jpeg',
    span: 'standard',
  },
];

export interface CustomerReview {
  id: string;
  author: string;
  date: string;
  source: string;
  customerType: 'Installation Customer' | 'Product Supply Customer';
  quote: string;
}

export const VERIFIED_REVIEWS: CustomerReview[] = [
  {
    id: 'creely',
    author: 'Denise & Steve Creely',
    date: 'January 17, 2024',
    source: 'Google Review',
    customerType: 'Installation Customer',
    quote:
      'We had some fence screening installed along with new decking and a couple of gates in a small garden. We couldn’t be happier with the results. The team assigned to our project were really friendly, incredibly knowledgeable and hard working. They even added an olive planter at short notice for us. We are truly thrilled with the results and cannot recommend Manchester Deck Company enough.',
  },
  {
    id: 'bilsborough',
    author: 'Tim Bilsborough',
    date: 'December 6, 2023',
    source: 'Google Review',
    customerType: 'Product Supply Customer',
    quote:
      'Excellent product/service. Chris and Andy are both very knowledgable and super helpful. Nothings ever a problem.',
  },
  {
    id: 'margaret',
    author: 'Margaret',
    date: 'August 29, 2023',
    source: 'Google Review',
    customerType: 'Product Supply Customer',
    quote:
      'Ordered screws from Manchester Deck company — very easy system to order. Unfortunately the delivery company did not deliver as contracted much to management’s dismay. However Chris saved the day by going out of his way to deliver the order in person. Much appreciated Chris, true businessman.',
  },
];

export const VERIFIED_COMPANY = {
  name: 'The Manchester Deck Co Ltd.',
  foundedYear: 1998,
  sypImportYear: 1999,
  founder: 'Chris Lowe',
  phone: '0161 706 2801',
  mobile: '07989 764 932',
  email: 'andi@manchesterdeck.co.uk',
  officeAddress: '161 Ullswater Road, Flixton, Manchester, M41 8SW',
  yardAddress: 'Unit 14, Swifts Yard, Higher Bury Street, Stockport, SK4 1BJ',
  instagram: 'https://www.instagram.com/the_manchester_deck_co/',
  facebook: 'https://www.facebook.com/TheManchesterDeckCompanyLtd/',
  website: 'https://manchesterdeck.co.uk/',
};
