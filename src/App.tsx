import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Check,
  ClipboardList,
  Menu,
  Package,
  Phone,
  Search,
  ShoppingBag,
  Sparkles,
  Star,
  Truck,
  X,
} from 'lucide-react';
import productsData from './data/products.json';
import type {
  BasketItem,
  CustomerCategorySlug,
  EnquiryMode,
  Product,
  ProductVariation,
} from './types/store';
import {
  PORTFOLIO_PROJECTS,
  VERIFIED_COMPANY,
  VERIFIED_REVIEWS,
  calcIncVatPence,
  formatGBP,
} from './data/siteContent';
import { DeckAssembly3D } from './components/DeckAssembly3D';
import { ShopSection } from './components/ShopSection';
import { ProductDetailModal } from './components/ProductDetailModal';
import { BasketDrawer, QuoteListDrawer } from './components/ShopDrawers';
import { EnquirySection } from './components/EnquirySection';
import { PolicyModal, type PolicyType } from './components/PolicyModal';

const INITIAL_PRODUCTS = productsData as Product[];

export default function App() {
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [selectedCategory, setSelectedCategory] = useState<CustomerCategorySlug>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [inspectingProduct, setInspectingProduct] = useState<Product | null>(null);

  const [basket, setBasket] = useState<BasketItem[]>([]);
  const [quoteList, setQuoteList] = useState<BasketItem[]>([]);
  const [basketOpen, setBasketOpen] = useState(false);
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [enquiryMode, setEnquiryMode] = useState<EnquiryMode>('installation');
  const [prefilledSector, setPrefilledSector] = useState<'Residential' | 'Commercial'>('Residential');
  const [prefilledProduct, setPrefilledProduct] = useState<string>('');

  const [portfolioFilter, setPortfolioFilter] = useState<string>('All');
  const [policyModal, setPolicyModal] = useState<PolicyType>(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    fetch('/api/products')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.products && Array.isArray(data.products)) {
          setProducts(data.products);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const openInstallationEnquiry = (sector: 'Residential' | 'Commercial' = 'Residential') => {
    setPrefilledSector(sector);
    setEnquiryMode('installation');
    scrollToSection('enquiries');
  };

  const openProductEnquiry = (material = '') => {
    if (material) setPrefilledProduct(material);
    setEnquiryMode('product');
    scrollToSection('enquiries');
  };

  const addItemToList = (
    setter: React.Dispatch<React.SetStateAction<BasketItem[]>>,
    product: Product,
    variation?: ProductVariation,
    variationLabel?: string,
  ) => {
    const key = `${product.id}-${variation?.id ?? 'base'}`;
    const unitPenceExVat = variation ? variation.pricePenceExVat : product.pricePenceExVat;
    setter((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) => (i.key === key ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [...prev, { key, product, variation, variationLabel, unitPenceExVat, quantity: 1 }];
    });
  };

  const basketCount = basket.reduce((sum, i) => sum + i.quantity, 0);
  const quoteCount = quoteList.reduce((sum, i) => sum + i.quantity, 0);

  const woodcareProducts = products
    .filter((p) => p.categories.includes('woodcare') || p.categories.includes('brushes'))
    .slice(0, 4);

  const filteredPortfolio =
    portfolioFilter === 'All'
      ? PORTFOLIO_PROJECTS
      : PORTFOLIO_PROJECTS.filter((p) => p.category === portfolioFilter);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAF8] text-[#333333]">
      {/* Sticky Header & Dual-Journey Navigation */}
      <header
        className={`sticky top-0 z-40 transition-colors duration-200 border-b ${
          scrolled
            ? 'bg-[#141210]/98 border-white/15 shadow-lg'
            : 'bg-[#141210] border-white/10'
        }`}
      >
        <div className="max-w-[1360px] mx-auto px-4 md:px-8 h-16 md:h-20 flex items-center justify-between gap-4">
          {/* Original Company Logo */}
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('home');
            }}
            className="shrink-0 flex items-center"
            aria-label="The Manchester Deck Co — Home"
          >
            <img
              src="/images/brand/manchester-deck-logo.png"
              alt="The Manchester Deck Co."
              className="h-10 md:h-12 w-auto object-contain"
            />
          </a>

          {/* Primary Single-Line Navigation */}
          <nav
            aria-label="Primary Navigation"
            className="hidden xl:flex items-center gap-6 text-sm font-medium text-[#E5E5E5]"
          >
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('home');
              }}
              className="hover:text-[#FF9900] transition-colors whitespace-nowrap shrink-0"
            >
              Home
            </a>
            <a
              href="#installation"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('installation');
              }}
              className="hover:text-[#FF9900] transition-colors whitespace-nowrap shrink-0"
            >
              Installation
            </a>
            <a
              href="#products"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('products');
              }}
              className="hover:text-[#FF9900] transition-colors whitespace-nowrap shrink-0"
            >
              Timber &amp; Products
            </a>
            <a
              href="#projects"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('projects');
              }}
              className="hover:text-[#FF9900] transition-colors whitespace-nowrap shrink-0"
            >
              Projects
            </a>
            <a
              href="#about"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('about');
              }}
              className="hover:text-[#FF9900] transition-colors whitespace-nowrap shrink-0"
            >
              About
            </a>
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('contact');
              }}
              className="hover:text-[#FF9900] transition-colors whitespace-nowrap shrink-0"
            >
              Contact
            </a>
          </nav>

          {/* Distinct Shop Utilities + Two Separated Journey CTAs */}
          <div className="flex items-center gap-2 md:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                scrollToSection('catalogue-grid');
              }}
              aria-label="Search products"
              className="hidden sm:inline-flex items-center justify-center p-2 rounded-lg text-[#DDDDDD] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <Search className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setQuoteOpen(true)}
              aria-label="Open product quote list"
              className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-semibold text-[#E5E5E5] hover:text-white hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap"
            >
              <ClipboardList className="w-4 h-4 text-[#F5C557]" />
              <span className="hidden md:inline">Quote</span>
              <span className="font-mono tabular-nums text-[#F5C557]">({quoteCount})</span>
            </button>

            <button
              type="button"
              onClick={() => setBasketOpen(true)}
              aria-label="Open shopping basket"
              className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-semibold text-[#E5E5E5] hover:text-white hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap"
            >
              <ShoppingBag className="w-4 h-4 text-[#FF9900]" />
              <span className="hidden md:inline">Basket</span>
              <span className="font-mono tabular-nums text-[#FF9900]">({basketCount})</span>
            </button>

            <button
              type="button"
              onClick={() => scrollToSection('products')}
              className="hidden md:inline-flex items-center px-3.5 py-2 rounded-lg border border-white/25 text-xs font-semibold text-white hover:border-[#F5C557] hover:text-[#F5C557] transition-colors cursor-pointer whitespace-nowrap"
            >
              Shop Products
            </button>

            <button
              type="button"
              onClick={() => openInstallationEnquiry('Residential')}
              className="hidden sm:inline-flex items-center px-3.5 py-2 rounded-lg bg-[#FF9900] text-[#1A1A1A] text-xs font-bold hover:bg-[#E68A00] transition-colors cursor-pointer whitespace-nowrap"
            >
              Request an Installation Quote
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="xl:hidden p-2 rounded-lg text-white hover:bg-white/10 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu Drawer */}
        {mobileMenuOpen && (
          <div className="xl:hidden bg-[#1A1815] border-t border-white/10 px-5 py-4 space-y-4">
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  scrollToSection('products');
                }}
                className="py-2.5 px-3 rounded-lg border border-white/25 text-xs font-semibold text-white text-center cursor-pointer"
              >
                Shop Products
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  openInstallationEnquiry('Residential');
                }}
                className="py-2.5 px-3 rounded-lg bg-[#FF9900] text-[#1A1A1A] text-xs font-bold text-center cursor-pointer"
              >
                Installation Quote
              </button>
            </div>
            <nav className="grid grid-cols-2 gap-y-2 text-sm text-[#E5E5E5]">
              {[
                ['Home', 'home'],
                ['Installation', 'installation'],
                ['Timber & Products', 'products'],
                ['Projects', 'projects'],
                ['Delivery', 'delivery'],
                ['About', 'about'],
                ['Contact', 'contact'],
              ].map(([label, target]) => (
                <a
                  key={target}
                  href={`#${target}`}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection(target);
                  }}
                  className="py-1.5 hover:text-[#FF9900]"
                >
                  {label}
                </a>
              ))}
            </nav>
          </div>
        )}
      </header>

      <main>
        {/* 5. HERO SECTION — TWO CLEAR CUSTOMER PATHWAYS */}
        <section id="home" className="bg-[#141210] text-white pt-10 pb-16 md:pt-14 md:pb-24">
          <div className="max-w-[1280px] mx-auto px-5 md:px-8">
            <div className="max-w-3xl mb-10 md:mb-12">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#F5C557] mb-3">
                Premium Timber · Thoughtful Design · Expert Installation
              </p>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-bold tracking-tight text-white leading-[1.08]">
                Build Better Outdoor Spaces with Premium Timber.
              </h1>
              <p className="text-base md:text-lg text-[#CCCCCC] mt-4 leading-relaxed max-w-2xl">
                From beautifully designed decking installations to premium Southern Yellow Pine
                timber and components, The Manchester Deck Co helps homeowners, builders and trade
                professionals create lasting outdoor spaces.
              </p>
            </div>

            {/* Two Visually Distinct, Balanced Customer Pathways */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
              {/* PATHWAY A — DECKING DESIGN & INSTALLATION */}
              <div className="bg-[#1F1D1A] border border-white/12 rounded-xl overflow-hidden flex flex-col justify-between">
                <div>
                  <div className="aspect-[16/10] w-full overflow-hidden bg-[#2A2622] relative">
                    <img
                      src="/images/projects/hero-deck.jpg"
                      alt="Completed Southern Yellow Pine garden timber decking installation by The Manchester Deck Co"
                      fetchPriority="high"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#1F1D1A] via-transparent to-transparent" />
                  </div>
                  <div className="p-6 md:p-7">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#FF9900]">
                      Pathway A · Design &amp; Build Service
                    </p>
                    <h2 className="font-display text-2xl md:text-[1.65rem] font-bold text-white mt-2">
                      Looking for a Complete Decking Installation?
                    </h2>
                    <p className="text-sm md:text-base text-[#CCCCCC] mt-2.5 leading-relaxed">
                      Planning a new garden deck or outdoor timber structure? Explore our design and
                      installation service, from initial advice and site survey through to materials
                      and construction.
                    </p>
                  </div>
                </div>
                <div className="px-6 pb-6 md:px-7 md:pb-7 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => scrollToSection('installation')}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#FF9900] text-[#1A1A1A] text-sm font-bold hover:bg-[#E68A00] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Explore Installation <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => openInstallationEnquiry('Residential')}
                    className="inline-flex items-center px-4 py-3 rounded-lg border border-white/25 text-sm font-semibold text-white hover:border-[#FF9900] hover:text-[#FF9900] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Request a Site Survey
                  </button>
                </div>
              </div>

              {/* PATHWAY B — BUY TIMBER & DECKING MATERIALS */}
              <div className="bg-[#FAF8F4] text-[#1A1A1A] border border-[#E8E2D7] rounded-xl overflow-hidden flex flex-col justify-between">
                <div>
                  <div className="aspect-[16/10] w-full overflow-hidden bg-[#EFECE6] relative">
                    <img
                      src="/images/projects/syp-closeup.jpg"
                      alt="Southern Yellow Pine decking boards and precision timber sections supplied by The Manchester Deck Co"
                      fetchPriority="high"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-6 md:p-7">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#473822]">
                      Pathway B · Timber &amp; Materials Supply
                    </p>
                    <h2 className="font-display text-2xl md:text-[1.65rem] font-bold text-[#1A1A1A] mt-2">
                      Buying Timber or Decking Materials?
                    </h2>
                    <p className="text-sm md:text-base text-[#444444] mt-2.5 leading-relaxed">
                      Browse our range of Southern Yellow Pine decking, structural timber, fixings,
                      cladding, screening and woodcare products for your own project.
                    </p>
                  </div>
                </div>
                <div className="px-6 pb-6 md:px-7 md:pb-7 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory('all');
                      scrollToSection('products');
                    }}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#1A1A1A] text-white text-sm font-bold hover:bg-[#333333] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Shop Products <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory('timber-decking');
                      scrollToSection('catalogue-grid');
                    }}
                    className="inline-flex items-center px-4 py-3 rounded-lg border border-[#1A1A1A] text-sm font-semibold text-[#1A1A1A] hover:bg-[#1A1A1A] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Browse Timber
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 6. TRUST AND EXPERIENCE STRIP */}
        <section className="bg-white border-b border-[#E8E8E8]">
          <div className="max-w-[1280px] mx-auto px-5 md:px-8 py-8 grid grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
            <div>
              <p className="font-display text-2xl md:text-3xl font-bold text-[#1A1A1A] tabular-nums">
                900+
              </p>
              <p className="text-sm text-[#555555] mt-1">Completed decking &amp; timber projects</p>
            </div>
            <div>
              <p className="font-display text-2xl md:text-3xl font-bold text-[#1A1A1A] tabular-nums">
                25+ Years
              </p>
              <p className="text-sm text-[#555555] mt-1">Industry &amp; timber specification experience</p>
            </div>
            <div>
              <p className="font-display text-2xl md:text-3xl font-bold text-[#1A1A1A] tabular-nums">
                Since 1998
              </p>
              <p className="text-sm text-[#555555] mt-1">Crafting outdoor spaces in Manchester</p>
            </div>
            <div>
              <p className="font-display text-2xl md:text-3xl font-bold text-[#1A1A1A] tabular-nums">
                USA SYP 1999
              </p>
              <p className="text-sm text-[#555555] mt-1">
                Sourcing Southern Yellow Pine directly since 1999
              </p>
            </div>
          </div>
        </section>

        {/* 7. CUSTOMER TYPE SECTION */}
        <section className="py-20 md:py-24 bg-[#FAFAF8]">
          <div className="max-w-[1280px] mx-auto px-5 md:px-8">
            <div className="max-w-2xl mb-12">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A35A00] mb-2">
                Who We Serve
              </p>
              <h2 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-[#1A1A1A]">
                Different Projects. The Same Commitment to Quality Timber.
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Homeowners */}
              <div className="bg-white border border-[#E8E8E8] rounded-xl p-6 md:p-7 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#A35A00]">
                    01. Homeowners
                  </p>
                  <h3 className="font-display text-xl font-bold text-[#1A1A1A] mt-2">
                    Gardens &amp; Outdoor Living
                  </h3>
                  <p className="text-sm text-[#555555] mt-2 leading-relaxed">
                    For private homeowners improving their gardens, whether commissioning a complete
                    installation or ordering timber for a DIY build.
                  </p>
                  <ul className="mt-4 space-y-2 text-sm text-[#333333]">
                    {[
                      'New timber decking',
                      'Raised decking areas',
                      'Garden structures & summer houses',
                      'Outdoor entertaining areas',
                      'Decking replacement',
                      'Timber materials for DIY projects',
                    ].map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-[#FF9900] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <button
                  type="button"
                  onClick={() => openInstallationEnquiry('Residential')}
                  className="mt-6 w-full py-3 px-4 rounded-lg bg-[#FF9900] text-[#1A1A1A] text-sm font-bold hover:bg-[#E68A00] transition-colors cursor-pointer"
                >
                  Plan Your Garden Deck
                </button>
              </div>

              {/* Builders and Landscapers */}
              <div className="bg-white border border-[#E8E8E8] rounded-xl p-6 md:p-7 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#473822]">
                    02. Builders &amp; Landscapers
                  </p>
                  <h3 className="font-display text-xl font-bold text-[#1A1A1A] mt-2">
                    Trade Materials &amp; Components
                  </h3>
                  <p className="text-sm text-[#555555] mt-2 leading-relaxed">
                    For landscaping and building professionals sourcing consistent Southern Yellow
                    Pine sections, stainless fixings, and cladding.
                  </p>
                  <ul className="mt-4 space-y-2 text-sm text-[#333333]">
                    {[
                      'Structural timber & framing joists',
                      'Clear Grade decking boards',
                      'A2 & A4 stainless-steel fixings',
                      'S4S timber screening & battens',
                      'Microline & Shiplap cladding',
                      'Project-specific material quantities',
                    ].map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-[#473822] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('structural-timber');
                    scrollToSection('catalogue-grid');
                  }}
                  className="mt-6 w-full py-3 px-4 rounded-lg bg-[#1A1A1A] text-white text-sm font-bold hover:bg-[#333333] transition-colors cursor-pointer"
                >
                  Browse Trade Materials
                </button>
              </div>

              {/* Commercial Clients and Contractors */}
              <div className="bg-white border border-[#E8E8E8] rounded-xl p-6 md:p-7 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#A35A00]">
                    03. Commercial &amp; Contractors
                  </p>
                  <h3 className="font-display text-xl font-bold text-[#1A1A1A] mt-2">
                    Selected Commercial Projects
                  </h3>
                  <p className="text-sm text-[#555555] mt-2 leading-relaxed">
                    For commercial hospitality, retail, and landscape architecture briefs aligned
                    with our specialist timber supply and selected installation capacity.
                  </p>
                  <ul className="mt-4 space-y-2 text-sm text-[#333333]">
                    {[
                      'Selected commercial decking installations',
                      'Direct timber & anti-slip board supply',
                      'Architectural timber structures & bridges',
                      'Project-specific material sourcing',
                      'Installation coordination with partners',
                    ].map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-[#FF9900] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <button
                  type="button"
                  onClick={() => openInstallationEnquiry('Commercial')}
                  className="mt-6 w-full py-3 px-4 rounded-lg border border-[#1A1A1A] text-[#1A1A1A] text-sm font-bold hover:bg-[#1A1A1A] hover:text-white transition-colors cursor-pointer"
                >
                  Discuss a Commercial Project
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* 8. INSTALLATION SERVICE — COMPLETE CUSTOMER JOURNEY */}
        <section id="installation" className="py-20 md:py-28 bg-white border-t border-[#E8E8E8]">
          <div className="max-w-[1280px] mx-auto px-5 md:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end mb-14">
              <div className="lg:col-span-7">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A35A00] mb-2">
                  Pathway A · Installation Process
                </p>
                <h2 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-[#1A1A1A]">
                  From First Ideas to Finished Decking.
                </h2>
                <p className="text-base text-[#444444] mt-3 leading-relaxed">
                  Every installed project follows a transparent six-stage workflow so you know
                  exactly what is being surveyed, specified, priced, and built before work begins.
                </p>
              </div>
              <div className="lg:col-span-5 lg:text-right">
                <button
                  type="button"
                  onClick={() => openInstallationEnquiry('Residential')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#FF9900] text-[#1A1A1A] text-sm font-bold hover:bg-[#E68A00] transition-colors cursor-pointer"
                >
                  Discuss Your Project <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                {
                  step: '01',
                  title: 'Initial Enquiry',
                  body: 'Share your property postcode, intended decking area, preferred style, intended use, and any initial dimensions or site photographs.',
                },
                {
                  step: '02',
                  title: 'Site Survey & Consultation',
                  body: 'Where confirmed for your area, we offer a free site survey and no-obligation quotation assessing space, ground conditions, access, layout, height changes, and practical requirements.',
                },
                {
                  step: '03',
                  title: 'Design & Material Selection',
                  body: 'Review decking layout, board direction, timber grade, finishing details, screening, steps, transitions, and any accompanying outdoor timber structures.',
                },
                {
                  step: '04',
                  title: 'Quotation & Project Agreement',
                  body: 'Receive a clear written quotation separating material costs, installation costs, additional structures, and delivery or transport charges where applicable.',
                },
                {
                  step: '05',
                  title: 'Installation',
                  body: 'Agreed works are completed by our installation team or trusted installation partners whom we have trained over many years, depending on project scope.',
                },
                {
                  step: '06',
                  title: 'Completion & Aftercare',
                  body: 'At handover we provide practical aftercare guidance and match your timber finish with suitable cleaners, oils, and sealants from our woodcare range.',
                },
              ].map((stage) => (
                <div
                  key={stage.step}
                  className="bg-[#FAFAF8] border border-[#E8E8E8] rounded-xl p-6 flex flex-col justify-between"
                >
                  <div>
                    <span className="font-mono tabular-nums text-xs font-semibold text-[#A35A00]">
                      Stage {stage.step}
                    </span>
                    <h3 className="font-display text-lg font-bold text-[#1A1A1A] mt-1.5">
                      {stage.title}
                    </h3>
                    <p className="text-sm text-[#444444] mt-2.5 leading-relaxed">{stage.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 9. SOUTHERN YELLOW PINE — SIGNATURE MATERIAL + 3D INTERACTIVE EXPLORER */}
        <section
          id="southern-yellow-pine"
          className="py-20 md:py-28 bg-[#141210] text-white border-t border-white/10"
        >
          <div className="max-w-[1280px] mx-auto px-5 md:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center mb-14">
              <div className="lg:col-span-6">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#F5C557] mb-2">
                  Signature Material Since 1999
                </p>
                <h2 className="font-display text-3xl md:text-4xl font-bold text-white tracking-tight">
                  Why We Build with Southern Yellow Pine.
                </h2>
                <p className="text-base text-[#CCCCCC] mt-4 leading-relaxed">
                  Since 1999, The Manchester Deck Co has sourced Southern Yellow Pine (SYP) from the
                  United States for decking, structural framing, and outdoor architectural joinery.
                  It combines dense structural strength and rich natural grain with straightforward
                  workability and lower cost than many imported hardwoods.
                </p>

                <dl className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div className="bg-[#1F1D1A] border border-white/10 rounded-lg p-4">
                    <dt className="font-semibold text-[#F5C557]">Structural Strength &amp; Grades</dt>
                    <dd className="text-[#CCCCCC] mt-1 leading-relaxed">
                      Stocked in Clear &amp; Better grade for surface boards and screening, #1
                      Construction grade posts, and Dense Select Structural joists.
                    </dd>
                  </div>
                  <div className="bg-[#1F1D1A] border border-white/10 rounded-lg p-4">
                    <dt className="font-semibold text-[#F5C557]">Treatment &amp; Renewable Supply</dt>
                    <dd className="text-[#CCCCCC] mt-1 leading-relaxed">
                      Renewable US-grown pine that accepts preservative treatment deeply and finishes
                      cleanly with penetrating oils and stains.
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="lg:col-span-6 grid grid-cols-2 gap-4 items-stretch">
                <div className="rounded-xl overflow-hidden border border-white/10 aspect-[4/5]">
                  <img
                    src="/images/projects/syp-closeup.jpg"
                    alt="Close-up grain and radius edge finish of Southern Yellow Pine decking boards"
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="rounded-xl overflow-hidden border border-white/10 aspect-[4/5]">
                  <img
                    src="/images/projects/planter-5.jpg"
                    alt="Southern Yellow Pine planter and horizontal slatted screening craftsmanship"
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>

            {/* Interactive Three.js 3D Southern Yellow Pine Deck Assembly */}
            <DeckAssembly3D />
          </div>
        </section>

        {/* 10 & 11. PRODUCT CATEGORIES & VAT-TRANSPARENT E-COMMERCE SHOP */}
        <ShopSection
          products={products}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onAddToBasket={(p, v, label) => addItemToList(setBasket, p, v, label)}
          onAddToQuoteList={(p, v, label) => addItemToList(setQuoteList, p, v, label)}
          onInspectProduct={(p) => setInspectingProduct(p)}
          onAskSupplyQuestion={(name) => openProductEnquiry(name)}
        />

        {/* 15. PRODUCT EDUCATION AND BUYING GUIDANCE */}
        <section className="py-20 bg-white border-t border-[#E8E8E8]">
          <div className="max-w-[1280px] mx-auto px-5 md:px-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A35A00] mb-2">
                  Specification &amp; Buying Guidance
                </p>
                <h2 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-[#1A1A1A]">
                  Choose the Right Timber for Your Project.
                </h2>
                <p className="text-base text-[#444444] mt-3 leading-relaxed">
                  Match your board thickness, structural joist section, fastener grade, and surface
                  finish to the conditions of your site before ordering.
                </p>
              </div>
              <button
                type="button"
                onClick={() => openProductEnquiry('Timber specification & quantity advice')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#1A1A1A] text-white text-sm font-bold hover:bg-[#333333] transition-colors cursor-pointer whitespace-nowrap self-start lg:self-auto"
              >
                Need Help Choosing? <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                {
                  title: 'Board Dimensions & Profiles',
                  desc: 'Choose 25×90mm or 25×140mm Clear Grade radius-edge decking, or 25×140mm boards factory-fitted with dual anti-slip resin inserts for steps and shaded areas.',
                },
                {
                  title: 'Timber Grades & Subframes',
                  desc: 'Pair Clear & Better surface boards with Dense Select Structural 38×90mm or 38×140mm framing joists and #1 Construction grade 90×90mm or 140×140mm posts.',
                },
                {
                  title: 'Stainless-Steel Fixings',
                  desc: 'Use Eurotec Floor-Fix A4 marine-grade stainless Torx screws (4.2×42mm, 4.2×55mm, 4.8×75mm) for surface boards and Timber-Fix hex screws (6.3×100mm / 150mm) for structural framing.',
                },
                {
                  title: 'Finish & Ongoing Care',
                  desc: 'Allow fresh exterior timber to weather slightly where directed by the woodcare manufacturer before applying penetrating sealers, transparent stains, or semi-solid oils.',
                },
              ].map((card) => (
                <div
                  key={card.title}
                  className="bg-[#FAFAF8] border border-[#E8E8E8] rounded-xl p-5"
                >
                  <h3 className="font-display text-base font-bold text-[#1A1A1A]">{card.title}</h3>
                  <p className="text-sm text-[#444444] mt-2 leading-relaxed">{card.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 13. DELIVERY AND COLLECTION INFORMATION */}
        <section id="delivery" className="py-20 bg-[#F5F5F5] border-t border-[#E8E8E8]">
          <div className="max-w-[1280px] mx-auto px-5 md:px-8">
            <div className="max-w-2xl mb-10">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A35A00] mb-2">
                Logistics &amp; Yard Collection
              </p>
              <h2 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-[#1A1A1A]">
                Two Clear Delivery Systems: Parcel Courier vs Timber Haulage.
              </h2>
              <p className="text-base text-[#444444] mt-3 leading-relaxed">
                Fixings and woodcare tins ship by next-day parcel courier, whereas long-length
                structural timber and decking boards are routed separately by length and distance.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* DPD Courier */}
              <div className="bg-white border border-[#E8E8E8] rounded-xl p-6 md:p-7 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2.5 text-[#A35A00] text-xs font-semibold uppercase tracking-wider">
                    <Package className="w-4 h-4" /> Fixings &amp; Deck Care Products
                  </div>
                  <h3 className="font-display text-2xl font-bold text-[#1A1A1A] mt-2">
                    DPD Next-Day Courier Service
                  </h3>
                  <ul className="mt-4 space-y-2.5 text-sm text-[#333333]">
                    <li className="flex justify-between border-b border-[#F0F0EE] pb-2">
                      <span>UK mainland flat-rate delivery</span>
                      <strong className="font-mono tabular-nums text-[#1A1A1A]">
                        £9.60 inc VAT
                      </strong>
                    </li>
                    <li className="flex justify-between border-b border-[#F0F0EE] pb-2">
                      <span>Outside UK mainland &amp; Scottish Highlands</span>
                      <strong className="font-mono tabular-nums text-[#1A1A1A]">
                        £15.00 inc VAT
                      </strong>
                    </li>
                    <li className="flex justify-between border-b border-[#F0F0EE] pb-2">
                      <span>Orders over £280 including VAT</span>
                      <strong className="font-mono text-[#2D6A3E]">Free Delivery</strong>
                    </li>
                    <li className="text-xs text-[#555555] pt-1">
                      Orders received before 11am are always endeavoured to be dispatched the same
                      day. Include courier safe-place notes, email, and contact number for DPD.
                    </li>
                  </ul>
                </div>
              </div>

              {/* Timber Deliveries */}
              <div className="bg-white border border-[#E8E8E8] rounded-xl p-6 md:p-7 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2.5 text-[#473822] text-xs font-semibold uppercase tracking-wider">
                    <Truck className="w-4 h-4" /> Timber &amp; Structural Orders
                  </div>
                  <h3 className="font-display text-2xl font-bold text-[#1A1A1A] mt-2">
                    Quoted Timber Haulage &amp; Stockport Collection
                  </h3>
                  <ul className="mt-4 space-y-2.5 text-sm text-[#333333]">
                    <li>
                      Timber delivery is calculated per order by <strong>timber length</strong>,{' '}
                      <strong>order value</strong>, <strong>delivery timing</strong>, and{' '}
                      <strong>distance</strong> from our Stockport storage yard.
                    </li>
                    <li className="flex justify-between border-y border-[#F0F0EE] py-2">
                      <span>South Manchester timber orders over £450 inc VAT</span>
                      <strong className="font-mono text-[#2D6A3E]">Free Delivery</strong>
                    </li>
                    <li>
                      Mainland UK deliveries via our own 3.5-tonne Mercedes Sprinter van, transport
                      partners, and pallet network.
                    </li>
                    <li className="text-xs text-[#555555]">
                      <strong>Collection:</strong> Available strictly by prior arrangement from{' '}
                      {VERIFIED_COMPANY.yardAddress}.
                    </li>
                  </ul>
                </div>
                <div className="mt-5">
                  <button
                    type="button"
                    onClick={() => openProductEnquiry('Timber delivery quote / yard collection')}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#1A1A1A] text-white text-xs font-semibold hover:bg-[#333333] transition-colors cursor-pointer"
                  >
                    View Delivery Information / Request Haulage Quote
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 14. PROJECT PORTFOLIO */}
        <section id="projects" className="py-20 md:py-28 bg-white border-t border-[#E8E8E8]">
          <div className="max-w-[1280px] mx-auto px-5 md:px-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A35A00] mb-2">
                  Completed Installations
                </p>
                <h2 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-[#1A1A1A]">
                  Built Projects. Real Outdoor Spaces.
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {['All', 'Residential', 'Elevated & Screening', 'Garden Structures', 'Commercial'].map(
                  (cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setPortfolioFilter(cat)}
                      className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        portfolioFilter === cat
                          ? 'bg-[#1A1A1A] text-white'
                          : 'bg-[#F5F5F5] text-[#333333] hover:bg-[#EAEAEA]'
                      }`}
                    >
                      {cat}
                    </button>
                  ),
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredPortfolio.map((project, idx) => (
                <article
                  key={project.id}
                  className={`group bg-[#FAFAF8] border border-[#E8E8E8] rounded-xl overflow-hidden flex flex-col justify-between ${
                    idx === 1 && portfolioFilter === 'All' ? 'lg:col-span-2' : ''
                  }`}
                >
                  <div>
                    <div
                      className={`w-full overflow-hidden bg-[#EAEAEA] ${
                        idx === 1 && portfolioFilter === 'All'
                          ? 'aspect-[16/9]'
                          : 'aspect-[4/3]'
                      }`}
                    >
                      <img
                        src={project.image}
                        alt={project.title}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="p-5 md:p-6">
                      <div className="flex items-center gap-2 text-xs text-[#666666]">
                        <span className="font-semibold text-[#A35A00]">{project.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{project.location}</span>
                      </div>
                      <h3 className="font-display text-lg md:text-xl font-bold text-[#1A1A1A] mt-1.5">
                        {project.title}
                      </h3>
                      <p className="text-sm text-[#444444] mt-2 leading-relaxed">
                        {project.description}
                      </p>
                      <p className="text-xs text-[#666666] mt-3 pt-3 border-t border-[#EAEAEA]">
                        <strong>Materials:</strong> {project.materials}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <div className="mt-10 text-center">
              <button
                type="button"
                onClick={() => openInstallationEnquiry('Residential')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#FF9900] text-[#1A1A1A] text-sm font-bold hover:bg-[#E68A00] transition-colors cursor-pointer"
              >
                Discuss a Similar Project <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>

        {/* 16. AFTERCARE AND MAINTENANCE */}
        <section className="py-20 bg-[#FAFAF8] border-t border-[#E8E8E8]">
          <div className="max-w-[1280px] mx-auto px-5 md:px-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A35A00] mb-2">
                  Aftercare &amp; Maintenance
                </p>
                <h2 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-[#1A1A1A]">
                  Preserve Timber Appearance &amp; Surface Condition.
                </h2>
                <p className="text-base text-[#444444] mt-3 leading-relaxed">
                  Following manufacturer product instructions helps protect exterior timber against
                  UV weathering, moisture exposure, and surface algae. Optional maintenance support is
                  also available through our trusted partners.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('woodcare');
                  scrollToSection('catalogue-grid');
                }}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#1A1A1A] text-white text-sm font-bold hover:bg-[#333333] transition-colors cursor-pointer whitespace-nowrap self-start lg:self-auto"
              >
                Shop Woodcare Products <Sparkles className="w-4 h-4 text-[#F5C557]" />
              </button>
            </div>

            {/* 5-Step Product Pathway */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-10">
              {[
                '1. Clean the timber',
                '2. Inspect the surface',
                '3. Select suitable treatment',
                '4. Apply per manufacturer instructions',
                '5. Maintain periodically as required',
              ].map((step) => (
                <div
                  key={step}
                  className="bg-white border border-[#E8E8E8] rounded-xl p-4 text-sm font-semibold text-[#1A1A1A]"
                >
                  {step}
                </div>
              ))}
            </div>

            {/* Linked Woodcare Products */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {woodcareProducts.map((p) => (
                <div
                  key={p.id}
                  className="bg-white border border-[#E8E8E8] rounded-xl p-4 flex flex-col justify-between"
                >
                  <div>
                    <div className="aspect-[4/3] bg-[#F5F5F5] rounded-lg overflow-hidden mb-3">
                      <img
                        src={p.image}
                        alt={p.name}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <h3 className="font-display text-sm font-bold text-[#1A1A1A]">{p.name}</h3>
                    <p className="font-mono tabular-nums text-sm font-bold text-[#1A1A1A] mt-2">
                      {formatGBP(calcIncVatPence(p.pricePenceExVat))} inc VAT
                    </p>
                    <p className="font-mono tabular-nums text-xs text-[#666666]">
                      {formatGBP(p.pricePenceExVat)} ex VAT
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setInspectingProduct(p)}
                    className="mt-3 w-full py-2 rounded-lg border border-[#DDDDDD] text-xs font-semibold text-[#1A1A1A] hover:border-[#1A1A1A] cursor-pointer"
                  >
                    View Woodcare Product
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 17. ABOUT THE COMPANY */}
        <section id="about" className="py-20 md:py-28 bg-white border-t border-[#E8E8E8]">
          <div className="max-w-[1280px] mx-auto px-5 md:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5">
              <div className="rounded-xl overflow-hidden border border-[#E8E8E8] aspect-[4/3] bg-[#F5F5F5]">
                <img
                  src="/images/projects/chris-lowe-thumb.jpg"
                  alt="Chris Lowe discussing Southern Yellow Pine decking timber"
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-7">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A35A00] mb-2">
                Our Story Since 1998
              </p>
              <h2 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-[#1A1A1A]">
                Built on a Passion for Outdoor Living.
              </h2>
              <div className="mt-4 space-y-4 text-base text-[#444444] leading-relaxed">
                <p>
                  Inspired by the outdoor-living culture of Australia, founder{' '}
                  <strong>Chris Lowe</strong> established The Manchester Deck Co in{' '}
                  <strong>1998</strong> to design and build practical, architectural timber spaces.
                </p>
                <p>
                  Finding consistent, high-grade exterior timber difficult to source in the UK at the
                  time, Chris turned to the United States and began importing{' '}
                  <strong>Southern Yellow Pine in 1999</strong>—a specialist material that remains
                  central to the business today.
                </p>
                <p>
                  Today, the company focuses on supplying Southern Yellow Pine timber, fixings,
                  cladding, screening, and woodcare to private buyers, builders, and commercial
                  clients, alongside selected installation projects delivered with trusted teams
                  trained by the company over many years.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 18. TRUST AND CUSTOMER REVIEWS */}
        <section className="py-20 bg-[#F5F5F5] border-t border-[#E8E8E8]">
          <div className="max-w-[1280px] mx-auto px-5 md:px-8">
            <div className="max-w-2xl mb-10">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A35A00] mb-2">
                Verified Customer Feedback
              </p>
              <h2 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-[#1A1A1A]">
                Trusted for Materials, Advice and Workmanship.
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {VERIFIED_REVIEWS.map((review) => (
                <blockquote
                  key={review.id}
                  className="bg-white border border-[#E8E8E8] rounded-xl p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="text-xs font-semibold text-[#A35A00]">
                        {review.customerType}
                      </span>
                      <span className="inline-flex items-center gap-0.5 text-[#FF9900]" aria-label="5 stars">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 fill-current" />
                        ))}
                      </span>
                    </div>
                    <p className="text-sm text-[#333333] leading-relaxed">
                      &ldquo;{review.quote}&rdquo;
                    </p>
                  </div>
                  <footer className="mt-5 pt-4 border-t border-[#F0F0EE] text-xs text-[#666666]">
                    <strong className="text-[#1A1A1A]">{review.author}</strong> · {review.source} ·{' '}
                    {review.date}
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>

        {/* 12 & 19. SEPARATE ENQUIRY SYSTEMS & CONTACT DETAILS */}
        <EnquirySection
          activeMode={enquiryMode}
          onModeChange={setEnquiryMode}
          prefilledSector={prefilledSector}
          prefilledProduct={prefilledProduct}
        />
      </main>

      {/* 20. STRUCTURED FOOTER */}
      <footer className="bg-[#0E0D0B] text-[#CCCCCC] border-t border-white/10 pt-14 pb-10">
        <div className="max-w-[1280px] mx-auto px-5 md:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-white/10">
            <div>
              <img
                src="/images/brand/manchester-deck-logo.png"
                alt="The Manchester Deck Co."
                className="h-11 w-auto object-contain mb-4"
              />
              <p className="text-sm text-[#AAAAAA] leading-relaxed">
                Specialist Southern Yellow Pine timber supplier and decking design &amp;
                installation company serving private and commercial customers since 1998.
              </p>
              <div className="flex items-center gap-4 mt-4 text-xs font-semibold">
                <a
                  href={VERIFIED_COMPANY.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white hover:text-[#FF9900]"
                >
                  Instagram
                </a>
                <a
                  href={VERIFIED_COMPANY.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white hover:text-[#FF9900]"
                >
                  Facebook
                </a>
              </div>
            </div>

            <div>
              <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white mb-3">
                Installation Services
              </h3>
              <ul className="space-y-2 text-sm text-[#AAAAAA]">
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('installation')}
                    className="hover:text-[#FF9900] cursor-pointer"
                  >
                    6-Stage Installation Process
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('projects')}
                    className="hover:text-[#FF9900] cursor-pointer"
                  >
                    Completed Project Portfolio
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => openInstallationEnquiry('Residential')}
                    className="hover:text-[#FF9900] cursor-pointer"
                  >
                    Request an Installation Quote
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => openInstallationEnquiry('Commercial')}
                    className="hover:text-[#FF9900] cursor-pointer"
                  >
                    Commercial Enquiries
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white mb-3">
                Timber &amp; Shop Supply
              </h3>
              <ul className="space-y-2 text-sm text-[#AAAAAA]">
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory('timber-decking');
                      scrollToSection('catalogue-grid');
                    }}
                    className="hover:text-[#FF9900] cursor-pointer"
                  >
                    Timber Decking
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory('structural-timber');
                      scrollToSection('catalogue-grid');
                    }}
                    className="hover:text-[#FF9900] cursor-pointer"
                  >
                    Structural &amp; Dimensional Timber
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory('fixings');
                      scrollToSection('catalogue-grid');
                    }}
                    className="hover:text-[#FF9900] cursor-pointer"
                  >
                    Decking Fixings
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory('woodcare');
                      scrollToSection('catalogue-grid');
                    }}
                    className="hover:text-[#FF9900] cursor-pointer"
                  >
                    Woodcare &amp; Maintenance
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => openProductEnquiry('Timber supply enquiry')}
                    className="hover:text-[#FF9900] cursor-pointer"
                  >
                    Make a Product Enquiry
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('delivery')}
                    className="hover:text-[#FF9900] cursor-pointer"
                  >
                    Delivery Information
                  </button>
                </li>
              </ul>
            </div>

            <div className="space-y-3 text-sm text-[#AAAAAA]">
              <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
                Offices &amp; Timber Yard
              </h3>
              <p>
                <strong className="text-white">Office:</strong> {VERIFIED_COMPANY.officeAddress}
              </p>
              <p>
                <strong className="text-white">Timber Yard (by arrangement):</strong>{' '}
                {VERIFIED_COMPANY.yardAddress}
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-[#FF9900]" />
                <span>
                  {VERIFIED_COMPANY.phone} / {VERIFIED_COMPANY.mobile}
                </span>
              </p>
              <p>
                <a
                  href={`mailto:${VERIFIED_COMPANY.email}`}
                  className="text-white hover:text-[#FF9900]"
                >
                  {VERIFIED_COMPANY.email}
                </a>
              </p>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#888888]">
            <p>© {new Date().getFullYear()} {VERIFIED_COMPANY.name} All rights reserved.</p>
            <div className="flex items-center gap-5">
              <button
                type="button"
                onClick={() => setPolicyModal('terms')}
                className="hover:text-white cursor-pointer"
              >
                Terms &amp; Conditions
              </button>
              <button
                type="button"
                onClick={() => setPolicyModal('privacy')}
                className="hover:text-white cursor-pointer"
              >
                Privacy Policy
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Modals & Drawers */}
      <ProductDetailModal
        product={inspectingProduct}
        onClose={() => setInspectingProduct(null)}
        onAddToBasket={(p, v, label) => addItemToList(setBasket, p, v, label)}
        onAddToQuoteList={(p, v, label) => addItemToList(setQuoteList, p, v, label)}
        onAskSupplyQuestion={(name) => openProductEnquiry(name)}
      />

      <BasketDrawer
        open={basketOpen}
        onClose={() => setBasketOpen(false)}
        items={basket}
        onUpdateQty={(key, qty) => {
          if (qty <= 0) setBasket((prev) => prev.filter((i) => i.key !== key));
          else setBasket((prev) => prev.map((i) => (i.key === key ? { ...i, quantity: qty } : i)));
        }}
        onRemove={(key) => setBasket((prev) => prev.filter((i) => i.key !== key))}
        onClear={() => setBasket([])}
      />

      <QuoteListDrawer
        open={quoteOpen}
        onClose={() => setQuoteOpen(false)}
        items={quoteList}
        onUpdateQty={(key, qty) => {
          const safe = Math.max(1, qty || 1);
          setQuoteList((prev) => prev.map((i) => (i.key === key ? { ...i, quantity: safe } : i)));
        }}
        onRemove={(key) => setQuoteList((prev) => prev.filter((i) => i.key !== key))}
        onClear={() => setQuoteList([])}
      />

      <PolicyModal policy={policyModal} onClose={() => setPolicyModal(null)} />
    </div>
  );
}
