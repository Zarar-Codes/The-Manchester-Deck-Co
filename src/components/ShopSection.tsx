import { useMemo, useState } from 'react';
import { Check, ClipboardList, Eye, Search, ShoppingBag, SlidersHorizontal, X } from 'lucide-react';
import type { CustomerCategorySlug, Product, ProductVariation } from '../types/store';
import {
  PRODUCT_CATEGORY_GROUPS,
  calcIncVatPence,
  formatGBP,
  isTimberCategory,
  matchesCategoryGroup,
} from '../data/siteContent';

interface ShopSectionProps {
  products: Product[];
  selectedCategory: CustomerCategorySlug;
  onSelectCategory: (slug: CustomerCategorySlug) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onAddToBasket: (product: Product, variation?: ProductVariation, variationLabel?: string) => void;
  onAddToQuoteList: (product: Product, variation?: ProductVariation, variationLabel?: string) => void;
  onInspectProduct: (product: Product) => void;
  onAskSupplyQuestion: (productName: string) => void;
}

export function ShopSection({
  products,
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  onAddToBasket,
  onAddToQuoteList,
  onInspectProduct,
  onAskSupplyQuestion,
}: ShopSectionProps) {
  const [inStockOnly, setInStockOnly] = useState(false);
  const [selectedVariations, setSelectedVariations] = useState<Record<number, number>>({});
  const [recentAction, setRecentAction] = useState<Record<string, boolean>>({});

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (!matchesCategoryGroup(p, selectedCategory)) return false;
      if (inStockOnly && !p.inStock) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q) ||
        p.categories.some((c) => c.toLowerCase().includes(q))
      );
    });
  }, [products, selectedCategory, inStockOnly, searchQuery]);

  const flashAction = (key: string) => {
    setRecentAction((prev) => ({ ...prev, [key]: true }));
    window.setTimeout(() => {
      setRecentAction((prev) => ({ ...prev, [key]: false }));
    }, 1200);
  };

  return (
    <section id="products" className="py-20 md:py-28 bg-[#FAFAF8] border-t border-[#E8E8E8]">
      <div className="max-w-[1280px] mx-auto px-5 md:px-8">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A35A00] mb-2">
              Pathway B · Timber &amp; Materials Supply
            </p>
            <h2 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-[#1A1A1A]">
              Timber, Fixings &amp; Woodcare Catalogue
            </h2>
            <p className="text-base text-[#333333] mt-3 leading-relaxed">
              Every product shows both the <strong className="text-[#1A1A1A]">VAT-inclusive price</strong> for
              private buyers and the <strong className="text-[#1A1A1A]">ex-VAT price</strong> for trade and
              business customers before checkout (standard 20% UK VAT).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onAskSupplyQuestion('General timber & materials specification')}
              className="px-4 py-2.5 rounded-lg border border-[#1A1A1A] text-sm font-semibold text-[#1A1A1A] hover:bg-[#1A1A1A] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              Need Help Choosing?
            </button>
          </div>
        </div>

        {/* 6 Customer-Facing Category Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-14">
          {PRODUCT_CATEGORY_GROUPS.map((group) => {
            const active = selectedCategory === group.slug;
            const count = products.filter((p) => matchesCategoryGroup(p, group.slug)).length;
            return (
              <button
                key={group.slug}
                type="button"
                onClick={() => {
                  onSelectCategory(active ? 'all' : group.slug);
                  const el = document.getElementById('catalogue-grid');
                  el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                className={`group text-left rounded-xl overflow-hidden border transition-all duration-200 cursor-pointer flex flex-col ${
                  active
                    ? 'bg-[#1A1A1A] text-white border-[#1A1A1A] shadow-md'
                    : 'bg-white text-[#1A1A1A] border-[#E8E8E8] hover:border-[#473822]/40 hover:-translate-y-0.5'
                }`}
              >
                <div className="aspect-[16/9] w-full bg-[#F5F5F5] overflow-hidden relative">
                  <img
                    src={group.image}
                    alt={group.title}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3
                        className={`font-display text-lg font-semibold ${
                          active ? 'text-white' : 'text-[#1A1A1A]'
                        }`}
                      >
                        {group.title}
                      </h3>
                      <span
                        className={`text-xs font-mono tabular-nums ${
                          active ? 'text-[#FF9900]' : 'text-[#666666]'
                        }`}
                      >
                        {count} items
                      </span>
                    </div>
                    <p
                      className={`text-sm mt-1.5 leading-relaxed ${
                        active ? 'text-[#CCCCCC]' : 'text-[#555555]'
                      }`}
                    >
                      {group.subtitle}
                    </p>
                  </div>
                  <span
                    className={`inline-flex items-center text-xs font-semibold ${
                      active ? 'text-[#FF9900]' : 'text-[#A35A00] group-hover:text-[#1A1A1A]'
                    }`}
                  >
                    {active ? 'Showing Category (Click to Show All)' : `Shop ${group.title} →`}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Interactive Filter & Search Toolbar */}
        <div
          id="catalogue-grid"
          className="bg-white border border-[#E8E8E8] rounded-xl p-4 md:p-5 mb-8 flex flex-col gap-4"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-[#666666] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search boards, joists, A4 screws, oils, slate..."
                aria-label="Search timber and decking products"
                className="w-full pl-10 pr-9 py-2.5 rounded-lg border border-[#DDDDDD] bg-[#FAFAF8] text-sm text-[#1A1A1A] placeholder:text-[#777777] focus:outline-none focus:border-[#FF9900]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#666666] hover:text-[#1A1A1A] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-2 text-sm text-[#333333] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="w-4 h-4 accent-[#FF9900] rounded cursor-pointer"
                />
                <span>In stock only</span>
              </label>

              <span className="text-xs font-mono tabular-nums text-[#666666] flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5" />
                {filteredProducts.length} of {products.length} products
              </span>
            </div>
          </div>

          {/* Segmented Category Filter Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => onSelectCategory('all')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedCategory === 'all'
                  ? 'bg-[#1A1A1A] text-white'
                  : 'bg-[#F5F5F5] text-[#333333] hover:bg-[#EAEAEA]'
              }`}
            >
              All Products ({products.length})
            </button>
            {PRODUCT_CATEGORY_GROUPS.map((g) => {
              const active = selectedCategory === g.slug;
              return (
                <button
                  key={g.slug}
                  type="button"
                  onClick={() => onSelectCategory(g.slug)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#1A1A1A] text-white'
                      : 'bg-[#F5F5F5] text-[#333333] hover:bg-[#EAEAEA]'
                  }`}
                >
                  {g.title}
                </button>
              );
            })}
          </div>
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="bg-white border border-[#E8E8E8] rounded-xl p-12 text-center">
            <p className="font-display text-lg font-semibold text-[#1A1A1A]">
              No matching products found
            </p>
            <p className="text-sm text-[#555555] mt-1">
              Try clearing your search filter or send a product enquiry for bespoke timber lengths.
            </p>
            <div className="flex justify-center gap-3 mt-5">
              <button
                type="button"
                onClick={() => {
                  onSelectCategory('all');
                  onSearchChange('');
                  setInStockOnly(false);
                }}
                className="px-4 py-2 rounded-lg bg-[#1A1A1A] text-white text-sm font-medium cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map((product) => {
              const chosenVarId = selectedVariations[product.id] ?? product.variations[0]?.id;
              const chosenVar = product.variations.find((v) => v.id === chosenVarId);
              const variationLabel = chosenVar
                ? chosenVar.attributes.map((a) => `${a.value}`).join(' · ')
                : undefined;

              const activeExVatPence = chosenVar ? chosenVar.pricePenceExVat : product.pricePenceExVat;
              const activeIncVatPence = calcIncVatPence(activeExVatPence);
              const isAvailable = chosenVar ? chosenVar.inStock : product.inStock;
              const isTimber = isTimberCategory(product.categories);

              const basketFlashed = recentAction[`basket-${product.id}`];
              const quoteFlashed = recentAction[`quote-${product.id}`];

              return (
                <article
                  key={product.id}
                  className="bg-white border border-[#E8E8E8] rounded-xl overflow-hidden flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div>
                    {/* Product Photography */}
                    <button
                      type="button"
                      onClick={() => onInspectProduct(product)}
                      className="block w-full aspect-[4/3] bg-[#F5F5F5] overflow-hidden relative cursor-pointer group"
                    >
                      {product.image ? (
                        <img
                          src={product.image}
                          alt={product.name}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-xs text-[#666666] p-4">
                          {product.name}
                        </div>
                      )}
                    </button>

                    {/* Clean Unboxed Metadata */}
                    <div className="p-5 pb-3">
                      <div className="flex items-center justify-between gap-2 text-xs text-[#666666] mb-1.5">
                        <span className="truncate">{product.categories.join(' · ')}</span>
                        <span
                          className={`font-medium shrink-0 ${
                            isAvailable ? 'text-[#2D6A3E]' : 'text-[#A63A2B]'
                          }`}
                        >
                          {isAvailable ? 'In stock' : 'Out of stock'}
                        </span>
                      </div>

                      <h3 className="font-display text-base font-semibold text-[#1A1A1A] leading-snug">
                        <button
                          type="button"
                          onClick={() => onInspectProduct(product)}
                          className="text-left hover:text-[#A35A00] transition-colors cursor-pointer"
                        >
                          {product.name}
                        </button>
                      </h3>

                      {product.shortDescription && (
                        <p className="text-xs text-[#555555] mt-2 line-clamp-2 leading-relaxed">
                          {product.shortDescription.replace(/^Description\s*/i, '')}
                        </p>
                      )}

                      {/* Variation Selector (if variable product) */}
                      {product.variations.length > 0 && (
                        <div className="mt-3">
                          <label
                            htmlFor={`var-${product.id}`}
                            className="block text-xs font-medium text-[#444444] mb-1"
                          >
                            Select {product.variations[0]?.attributes[0]?.name || 'option'}
                          </label>
                          <select
                            id={`var-${product.id}`}
                            value={chosenVarId}
                            onChange={(e) =>
                              setSelectedVariations((prev) => ({
                                ...prev,
                                [product.id]: Number(e.target.value),
                              }))
                            }
                            className="w-full px-3 py-2 rounded-lg border border-[#DDDDDD] bg-[#FAFAF8] text-xs font-medium text-[#1A1A1A] focus:outline-none focus:border-[#FF9900]"
                          >
                            {product.variations.map((v) => {
                              const label = v.attributes.map((a) => a.value).join(' / ');
                              return (
                                <option key={v.id} value={v.id}>
                                  {label} — {formatGBP(calcIncVatPence(v.pricePenceExVat))} inc VAT (
                                  {formatGBP(v.pricePenceExVat)} ex VAT)
                                </option>
                              );
                            })}
                          </select>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Transparent VAT Pricing & Actions */}
                  <div className="p-5 pt-3 border-t border-[#F0F0EE] bg-[#FCFCFA]">
                    <div className="flex items-baseline justify-between gap-2 mb-3">
                      <div>
                        <p className="font-mono tabular-nums text-lg font-bold text-[#1A1A1A]">
                          {formatGBP(activeIncVatPence)}{' '}
                          <span className="text-xs font-semibold text-[#444444]">inc VAT</span>
                        </p>
                        <p className="font-mono tabular-nums text-xs font-medium text-[#555555] mt-0.5">
                          {formatGBP(activeExVatPence)} ex VAT
                        </p>
                      </div>
                      <span className="text-[11px] text-[#666666] text-right">
                        {isTimber ? 'Yard / quoted haulage' : 'DPD courier eligible'}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        disabled={!isAvailable}
                        onClick={() => {
                          onAddToBasket(product, chosenVar, variationLabel);
                          flashAction(`basket-${product.id}`);
                        }}
                        className={`inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                          !isAvailable
                            ? 'bg-[#E8E8E8] text-[#777777] cursor-not-allowed'
                            : basketFlashed
                              ? 'bg-[#2D6A3E] text-white cursor-pointer'
                              : 'bg-[#FF9900] text-[#1A1A1A] hover:bg-[#E68A00] cursor-pointer'
                        }`}
                      >
                        {basketFlashed ? (
                          <>
                            <Check className="w-3.5 h-3.5" /> Added
                          </>
                        ) : (
                          <>
                            <ShoppingBag className="w-3.5 h-3.5" />{' '}
                            {isAvailable ? 'Add to Basket' : 'Out of Stock'}
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          onAddToQuoteList(product, chosenVar, variationLabel);
                          flashAction(`quote-${product.id}`);
                        }}
                        className={`inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                          quoteFlashed
                            ? 'border-[#2D6A3E] bg-[#2D6A3E]/10 text-[#2D6A3E]'
                            : 'border-[#DDDDDD] bg-white text-[#1A1A1A] hover:border-[#1A1A1A]'
                        }`}
                      >
                        <ClipboardList className="w-3.5 h-3.5" />
                        {quoteFlashed ? 'In Quote List' : 'Add to Quote'}
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onInspectProduct(product)}
                      className="mt-2.5 w-full inline-flex items-center justify-center gap-1.5 py-1.5 text-xs font-medium text-[#555555] hover:text-[#1A1A1A] cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" /> View Specifications &amp; Delivery Info
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
