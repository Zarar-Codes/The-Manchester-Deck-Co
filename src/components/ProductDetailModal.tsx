import { useState } from 'react';
import { ClipboardList, ExternalLink, MessageSquare, ShoppingBag, Truck, X } from 'lucide-react';
import type { Product, ProductVariation } from '../types/store';
import { calcIncVatPence, formatGBP, isTimberCategory } from '../data/siteContent';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToBasket: (product: Product, variation?: ProductVariation, variationLabel?: string) => void;
  onAddToQuoteList: (product: Product, variation?: ProductVariation, variationLabel?: string) => void;
  onAskSupplyQuestion: (productName: string) => void;
}

export function ProductDetailModal({
  product,
  onClose,
  onAddToBasket,
  onAddToQuoteList,
  onAskSupplyQuestion,
}: ProductDetailModalProps) {
  const [selectedVarId, setSelectedVarId] = useState<number | undefined>(
    product?.variations[0]?.id,
  );

  if (!product) return null;

  const activeVar =
    product.variations.find((v) => v.id === selectedVarId) ?? product.variations[0];
  const variationLabel = activeVar
    ? activeVar.attributes.map((a) => a.value).join(' · ')
    : undefined;
  const exVatPence = activeVar ? activeVar.pricePenceExVat : product.pricePenceExVat;
  const incVatPence = calcIncVatPence(exVatPence);
  const available = activeVar ? activeVar.inStock : product.inStock;
  const isTimber = isTimberCategory(product.categories);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 overflow-y-auto"
    >
      <div className="bg-white rounded-xl max-w-4xl w-full overflow-hidden border border-[#E8E8E8] shadow-2xl my-8">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E8E8E8] bg-[#FAFAF8]">
          <p className="text-xs font-medium text-[#555555]">
            {product.categories.join(' · ')}
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product specification"
            className="p-2 rounded-lg text-[#555555] hover:text-[#1A1A1A] hover:bg-[#EAEAEA] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2">
          <div className="bg-[#F5F5F5] flex items-center justify-center p-6">
            {product.image ? (
              <img
                src={product.image}
                alt={product.name}
                referrerPolicy="no-referrer"
                className="w-full max-h-[380px] object-contain rounded-lg"
              />
            ) : (
              <div className="h-64 flex items-center justify-center text-sm text-[#666666]">
                Product image unavailable
              </div>
            )}
          </div>

          <div className="p-6 md:p-7 flex flex-col justify-between gap-5">
            <div>
              <div className="flex items-center gap-3 text-xs font-medium mb-2">
                <span className={available ? 'text-[#2D6A3E]' : 'text-[#A63A2B]'}>
                  {available ? 'In stock' : 'Currently out of stock'}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono text-[#666666]">Product #{product.id}</span>
              </div>

              <h3 className="font-display text-2xl font-bold text-[#1A1A1A] leading-snug">
                {product.name}
              </h3>

              {/* Explicit Dual VAT Pricing */}
              <div className="mt-4 p-4 rounded-lg bg-[#FAFAF8] border border-[#E8E8E8]">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs font-medium text-[#555555]">
                    Price incl. 20% UK VAT
                  </span>
                  <span className="font-mono tabular-nums text-2xl font-bold text-[#1A1A1A]">
                    {formatGBP(incVatPence)} inc VAT
                  </span>
                </div>
                <div className="flex items-baseline justify-between mt-1.5 pt-1.5 border-t border-[#E8E8E8]">
                  <span className="text-xs text-[#666666]">Trade / ex-VAT price</span>
                  <span className="font-mono tabular-nums text-sm font-semibold text-[#333333]">
                    {formatGBP(exVatPence)} ex VAT
                  </span>
                </div>
              </div>

              {product.variations.length > 0 && (
                <div className="mt-4">
                  <label
                    htmlFor="modal-variation-select"
                    className="block text-xs font-semibold text-[#333333] mb-1.5"
                  >
                    Available Options ({product.variations[0]?.attributes[0]?.name || 'Variant'})
                  </label>
                  <select
                    id="modal-variation-select"
                    value={activeVar?.id}
                    onChange={(e) => setSelectedVarId(Number(e.target.value))}
                    className="w-full px-3 py-2.5 rounded-lg border border-[#DDDDDD] bg-white text-sm font-medium text-[#1A1A1A]"
                  >
                    {product.variations.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.attributes.map((a) => a.value).join(' / ')} —{' '}
                        {formatGBP(calcIncVatPence(v.pricePenceExVat))} inc VAT (
                        {formatGBP(v.pricePenceExVat)} ex VAT)
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {product.attributes.length > 0 && (
                <dl className="mt-4 grid grid-cols-1 gap-1.5 text-xs border-t border-[#F0F0EE] pt-3">
                  {product.attributes
                    .filter((a) => a.name.toLowerCase() !== 'price' && a.terms[0] !== 'N/A')
                    .map((attr) => (
                      <div key={attr.name} className="flex justify-between gap-4">
                        <dt className="text-[#666666]">{attr.name}</dt>
                        <dd className="font-medium text-[#1A1A1A] text-right">
                          {attr.terms.join(', ')}
                        </dd>
                      </div>
                    ))}
                </dl>
              )}

              <p className="text-sm text-[#444444] mt-4 leading-relaxed max-h-36 overflow-y-auto">
                {(product.description || product.shortDescription || 'Contact our Stockport supply desk for detailed timber specifications.')
                  .replace(/^Description\s*/i, '')}
              </p>

              <div className="mt-4 flex items-start gap-2.5 text-xs text-[#444444] bg-[#F5F5F5] rounded-lg p-3">
                <Truck className="w-4 h-4 text-[#A35A00] shrink-0 mt-0.5" />
                <span>
                  {isTimber
                    ? 'Timber & slate delivery is quoted by length, order value, and distance from our Stockport yard (free over £450 inc VAT in South Manchester). Collection available by prior arrangement.'
                    : 'DPD Next-Day courier: £9.60 inc VAT (UK mainland), £15.00 inc VAT (Highlands & islands), free over £280 inc VAT.'}
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-2.5 pt-2">
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={!available}
                  onClick={() => {
                    onAddToBasket(product, activeVar, variationLabel);
                    onClose();
                  }}
                  className={`inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg text-sm font-semibold transition-colors ${
                    available
                      ? 'bg-[#FF9900] text-[#1A1A1A] hover:bg-[#E68A00] cursor-pointer'
                      : 'bg-[#E8E8E8] text-[#777777] cursor-not-allowed'
                  }`}
                >
                  <ShoppingBag className="w-4 h-4" />
                  {available ? 'Add to Basket' : 'Out of Stock'}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onAddToQuoteList(product, activeVar, variationLabel);
                    onClose();
                  }}
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg border border-[#1A1A1A] text-sm font-semibold text-[#1A1A1A] hover:bg-[#1A1A1A] hover:text-white transition-colors cursor-pointer"
                >
                  <ClipboardList className="w-4 h-4" />
                  Add to Quote List
                </button>
              </div>

              <div className="flex items-center justify-between gap-4 pt-1 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onAskSupplyQuestion(product.name);
                  }}
                  className="inline-flex items-center gap-1.5 font-semibold text-[#A35A00] hover:text-[#1A1A1A] cursor-pointer"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  Ask a Product Supply Question
                </button>

                <a
                  href={product.permalink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#666666] hover:text-[#1A1A1A]"
                >
                  Live WooCommerce Page <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
