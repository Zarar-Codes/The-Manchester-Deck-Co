import { FormEvent, useState } from 'react';
import { CheckCircle2, ClipboardList, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import type { BasketItem, DeliveryZone } from '../types/store';
import { calcIncVatPence, formatGBP, isTimberCategory } from '../data/siteContent';

interface BasketDrawerProps {
  open: boolean;
  onClose: () => void;
  items: BasketItem[];
  onUpdateQty: (key: string, qty: number) => void;
  onRemove: (key: string) => void;
  onClear: () => void;
}

export function BasketDrawer({
  open,
  onClose,
  items,
  onUpdateQty,
  onRemove,
  onClear,
}: BasketDrawerProps) {
  const [deliveryZone, setDeliveryZone] = useState<DeliveryZone>('uk_mainland');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [postcode, setPostcode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState<{
    orderRef: string;
    deliveryDescription: string;
    totalIncVatPence: number;
    totalExVatPence: number;
    totalVatPence: number;
  } | null>(null);

  if (!open) return null;

  const goodsExVatPence = items.reduce((sum, i) => sum + i.unitPenceExVat * i.quantity, 0);
  const goodsIncVatPence = calcIncVatPence(goodsExVatPence);
  const goodsVatPence = goodsIncVatPence - goodsExVatPence;
  const hasTimber = items.some((i) => isTimberCategory(i.product.categories));

  let shippingIncVatPence = 0;
  let shippingLabel = '';

  if (deliveryZone === 'collection_stockport') {
    shippingIncVatPence = 0;
    shippingLabel = 'Collection by prior arrangement — Stockport SK4 1BJ (£0.00)';
  } else if (hasTimber) {
    if (deliveryZone === 'south_manchester_timber' && goodsIncVatPence >= 45000) {
      shippingIncVatPence = 0;
      shippingLabel = 'Free South Manchester timber delivery (orders over £450 inc VAT)';
    } else {
      shippingIncVatPence = 0;
      shippingLabel = 'Timber haulage quoted individually by length & distance before dispatch';
    }
  } else {
    if (goodsIncVatPence >= 28000) {
      shippingIncVatPence = 0;
      shippingLabel = 'Free DPD Next-Day delivery (orders over £280 inc VAT)';
    } else if (deliveryZone === 'highlands_non_mainland') {
      shippingIncVatPence = 1500;
      shippingLabel = 'DPD outside UK mainland / Scottish Highlands (£15.00 inc VAT)';
    } else {
      shippingIncVatPence = 960;
      shippingLabel = 'DPD UK mainland next-day courier (£9.60 inc VAT)';
    }
  }

  const grandTotalIncVatPence = goodsIncVatPence + shippingIncVatPence;

  const handleCheckout = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          deliveryZone,
          customer: { name, email, phone, address, postcode },
          items: items.map((i) => ({
            productId: i.product.id,
            variationId: i.variation?.id,
            quantity: i.quantity,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not process order.');
      } else {
        setReceipt({
          orderRef: data.orderRef,
          deliveryDescription: data.deliveryDescription,
          totalIncVatPence: data.summary.totalIncVatPence,
          totalExVatPence: data.summary.totalExVatPence,
          totalVatPence: data.summary.totalVatPence,
        });
        onClear();
      }
    } catch {
      setError('Network error submitting your order.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Basket"
      className="fixed inset-0 z-50 flex justify-end bg-black/55"
    >
      <div className="w-full max-w-lg bg-white h-full flex flex-col shadow-2xl border-l border-[#E8E8E8]">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E8E8E8] bg-[#1A1A1A] text-white">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#FF9900]" />
            <h3 className="font-display text-lg font-semibold text-white">Shopping Basket</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close basket"
            className="p-1.5 rounded-lg text-[#CCCCCC] hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {receipt ? (
            <div className="bg-[#FAFAF8] border border-[#E8E8E8] rounded-xl p-6">
              <CheckCircle2 className="w-8 h-8 text-[#2D6A3E] mb-3" />
              <h4 className="font-display text-xl font-bold text-[#1A1A1A]">
                Order Reference {receipt.orderRef}
              </h4>
              <p className="text-sm text-[#444444] mt-2 leading-relaxed">
                {receipt.deliveryDescription}
              </p>
              <dl className="mt-4 pt-4 border-t border-[#E8E8E8] space-y-1.5 text-sm font-mono tabular-nums">
                <div className="flex justify-between">
                  <dt className="text-[#555555]">Total ex VAT</dt>
                  <dd>{formatGBP(receipt.totalExVatPence)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#555555]">UK VAT (20%)</dt>
                  <dd>{formatGBP(receipt.totalVatPence)}</dd>
                </div>
                <div className="flex justify-between font-bold text-[#1A1A1A] pt-1.5 border-t border-[#E8E8E8]">
                  <dt>Total inc VAT</dt>
                  <dd>{formatGBP(receipt.totalIncVatPence)}</dd>
                </div>
              </dl>
              <button
                type="button"
                onClick={() => {
                  setReceipt(null);
                  onClose();
                }}
                className="mt-5 w-full py-2.5 rounded-lg bg-[#1A1A1A] text-white text-sm font-semibold cursor-pointer"
              >
                Continue Browsing
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="text-center py-16">
              <ShoppingBag className="w-10 h-10 text-[#CCCCCC] mx-auto mb-3" />
              <p className="font-display text-lg font-semibold text-[#1A1A1A]">
                Your basket is empty
              </p>
              <p className="text-sm text-[#555555] mt-1">
                Browse Southern Yellow Pine decking, structural timber, fixings, and woodcare.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              <ul className="divide-y divide-[#EEEEEE]">
                {items.map((item) => {
                  const lineEx = item.unitPenceExVat * item.quantity;
                  const lineInc = calcIncVatPence(lineEx);
                  return (
                    <li key={item.key} className="py-4 flex gap-3.5">
                      {item.product.image && (
                        <img
                          src={item.product.image}
                          alt={item.product.name}
                          className="w-16 h-16 rounded-lg object-cover bg-[#F5F5F5] shrink-0"
                        />
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-[#1A1A1A] leading-snug">
                          {item.product.name}
                        </p>
                        {item.variationLabel && (
                          <p className="text-xs text-[#666666] mt-0.5">{item.variationLabel}</p>
                        )}
                        <div className="mt-2 flex items-center justify-between gap-2">
                          <div className="inline-flex items-center border border-[#DDDDDD] rounded-lg">
                            <button
                              type="button"
                              aria-label="Decrease quantity"
                              onClick={() => onUpdateQty(item.key, item.quantity - 1)}
                              className="p-1.5 text-[#333333] hover:bg-[#F5F5F5] cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="px-2.5 text-xs font-mono tabular-nums font-semibold">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              aria-label="Increase quantity"
                              onClick={() => onUpdateQty(item.key, item.quantity + 1)}
                              className="p-1.5 text-[#333333] hover:bg-[#F5F5F5] cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <div className="text-right font-mono tabular-nums">
                            <p className="text-sm font-bold text-[#1A1A1A]">
                              {formatGBP(lineInc)} <span className="text-[11px] font-normal">inc VAT</span>
                            </p>
                            <p className="text-[11px] text-[#666666]">
                              {formatGBP(lineEx)} ex VAT
                            </p>
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        aria-label="Remove item"
                        onClick={() => onRemove(item.key)}
                        className="text-[#888888] hover:text-[#A63A2B] self-start p-1 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </li>
                  );
                })}
              </ul>

              {/* Delivery Region & Authoritative VAT Summary */}
              <div className="bg-[#FAFAF8] border border-[#E8E8E8] rounded-xl p-4 space-y-3">
                <div>
                  <label
                    htmlFor="basket-delivery-zone"
                    className="block text-xs font-semibold text-[#1A1A1A] mb-1.5"
                  >
                    Delivery or Collection Arrangement
                  </label>
                  <select
                    id="basket-delivery-zone"
                    value={deliveryZone}
                    onChange={(e) => setDeliveryZone(e.target.value as DeliveryZone)}
                    className="w-full px-3 py-2 rounded-lg border border-[#DDDDDD] bg-white text-xs font-medium text-[#1A1A1A]"
                  >
                    <option value="uk_mainland">
                      {hasTimber
                        ? 'UK Mainland Timber Delivery (Quoted by length & distance)'
                        : 'UK Mainland DPD Courier (£9.60 inc VAT, free over £280)'}
                    </option>
                    <option value="highlands_non_mainland">
                      {hasTimber
                        ? 'Outside UK Mainland / Highlands (Quoted haulage)'
                        : 'Outside UK Mainland / Highlands DPD (£15.00 inc VAT, free over £280)'}
                    </option>
                    {hasTimber && (
                      <option value="south_manchester_timber">
                        South Manchester Timber Delivery (Free over £450 inc VAT)
                      </option>
                    )}
                    <option value="collection_stockport">
                      Collection by prior arrangement — Stockport SK4 1BJ
                    </option>
                  </select>
                </div>

                <p className="text-xs text-[#555555]">{shippingLabel}</p>

                <dl className="space-y-1.5 pt-2 border-t border-[#E8E8E8] text-xs font-mono tabular-nums">
                  <div className="flex justify-between">
                    <dt className="text-[#555555]">Goods Subtotal (ex VAT)</dt>
                    <dd>{formatGBP(goodsExVatPence)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[#555555]">UK VAT (20%)</dt>
                    <dd>{formatGBP(goodsVatPence)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[#555555]">Goods Subtotal (inc VAT)</dt>
                    <dd>{formatGBP(goodsIncVatPence)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[#555555]">Delivery (inc VAT)</dt>
                    <dd>
                      {hasTimber && deliveryZone !== 'collection_stockport' && !(deliveryZone === 'south_manchester_timber' && goodsIncVatPence >= 45000)
                        ? 'Quoted'
                        : formatGBP(shippingIncVatPence)}
                    </dd>
                  </div>
                  <div className="flex justify-between text-sm font-bold text-[#1A1A1A] pt-2 border-t border-[#E8E8E8]">
                    <dt>Total Payable (inc VAT)</dt>
                    <dd>{formatGBP(grandTotalIncVatPence)}</dd>
                  </div>
                </dl>
              </div>

              <form onSubmit={handleCheckout} className="space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#555555]">
                  Material Order Details
                </p>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full name *"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#DDDDDD] text-sm"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email address *"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#DDDDDD] text-sm"
                  />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Phone number *"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#DDDDDD] text-sm"
                  />
                </div>
                {deliveryZone !== 'collection_stockport' && (
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Delivery street address *"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#DDDDDD] text-sm"
                  />
                )}
                <input
                  type="text"
                  required
                  value={postcode}
                  onChange={(e) => setPostcode(e.target.value)}
                  placeholder="Postcode *"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#DDDDDD] text-sm"
                />

                {error && (
                  <p className="text-xs font-medium text-[#A63A2B]" role="alert">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 rounded-lg bg-[#FF9900] text-[#1A1A1A] font-semibold text-sm hover:bg-[#E68A00] transition-colors cursor-pointer disabled:opacity-60"
                >
                  {submitting
                    ? 'Submitting Order...'
                    : `Confirm Order (${formatGBP(grandTotalIncVatPence)} inc VAT)`}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface QuoteListDrawerProps {
  open: boolean;
  onClose: () => void;
  items: BasketItem[];
  onUpdateQty: (key: string, qty: number) => void;
  onRemove: (key: string) => void;
  onClear: () => void;
}

export function QuoteListDrawer({
  open,
  onClose,
  items,
  onUpdateQty,
  onRemove,
  onClear,
}: QuoteListDrawerProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [postcode, setPostcode] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  if (!open) return null;

  const exVatPence = items.reduce((s, i) => s + i.unitPenceExVat * i.quantity, 0);
  const incVatPence = calcIncVatPence(exVatPence);

  const handleQuoteSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/quote-list', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          postcode,
          notes,
          items: items.map((i) => ({
            productId: i.product.id,
            variationId: i.variation?.id,
            quantity: i.quantity,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not submit quote list.');
      } else {
        setSubmittedRef(data.reference);
        onClear();
      }
    } catch {
      setError('Network error submitting quote list.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Material Quote List"
      className="fixed inset-0 z-50 flex justify-end bg-black/55"
    >
      <div className="w-full max-w-lg bg-white h-full flex flex-col shadow-2xl border-l border-[#E8E8E8]">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E8E8E8] bg-[#473822] text-white">
          <div className="flex items-center gap-2.5">
            <ClipboardList className="w-5 h-5 text-[#F5C557]" />
            <h3 className="font-display text-lg font-semibold text-white">
              Materials Quote List
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quote list"
            className="p-1.5 rounded-lg text-[#DDDDDD] hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <p className="text-xs text-[#555555] bg-[#FAFAF8] border border-[#E8E8E8] rounded-lg p-3 mb-5">
            For timber and product supply quotations only. Looking for a complete installed decking
            project instead? Use the dedicated <strong>Installation Enquiry</strong> form.
          </p>

          {submittedRef ? (
            <div className="bg-[#FAFAF8] border border-[#E8E8E8] rounded-xl p-6">
              <CheckCircle2 className="w-8 h-8 text-[#2D6A3E] mb-3" />
              <h4 className="font-display text-xl font-bold text-[#1A1A1A]">
                Quote List Submitted ({submittedRef})
              </h4>
              <p className="text-sm text-[#444444] mt-2 leading-relaxed">
                Our supply desk has received your material list with both ex-VAT and 20% VAT-inclusive
                calculations and will confirm haulage or Stockport collection options.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmittedRef(null);
                  onClose();
                }}
                className="mt-5 w-full py-2.5 rounded-lg bg-[#1A1A1A] text-white text-sm font-semibold cursor-pointer"
              >
                Done
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="text-center py-14">
              <ClipboardList className="w-10 h-10 text-[#CCCCCC] mx-auto mb-3" />
              <p className="font-display text-lg font-semibold text-[#1A1A1A]">
                Your product quote list is empty
              </p>
              <p className="text-sm text-[#555555] mt-1">
                Use &ldquo;Add to Quote&rdquo; on any product card to build a bulk or timber haulage quote.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              <ul className="divide-y divide-[#EEEEEE]">
                {items.map((item) => {
                  const lineEx = item.unitPenceExVat * item.quantity;
                  const lineInc = calcIncVatPence(lineEx);
                  return (
                    <li key={item.key} className="py-3 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#1A1A1A] truncate">
                          {item.product.name}
                        </p>
                        {item.variationLabel && (
                          <p className="text-xs text-[#666666]">{item.variationLabel}</p>
                        )}
                        <p className="text-xs font-mono tabular-nums text-[#444444] mt-1">
                          {formatGBP(lineInc)} inc VAT · {formatGBP(lineEx)} ex VAT
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <input
                          type="number"
                          min={1}
                          max={999}
                          value={item.quantity}
                          onChange={(e) => onUpdateQty(item.key, Number(e.target.value))}
                          className="w-16 px-2 py-1 rounded border border-[#DDDDDD] text-xs font-mono tabular-nums text-center"
                        />
                        <button
                          type="button"
                          onClick={() => onRemove(item.key)}
                          aria-label="Remove from quote"
                          className="text-[#888888] hover:text-[#A63A2B] p-1 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>

              <div className="bg-[#FAFAF8] border border-[#E8E8E8] rounded-lg p-3.5 text-xs font-mono tabular-nums space-y-1">
                <div className="flex justify-between">
                  <span className="text-[#555555]">Estimated Materials (ex VAT)</span>
                  <span>{formatGBP(exVatPence)}</span>
                </div>
                <div className="flex justify-between font-bold text-[#1A1A1A]">
                  <span>Estimated Materials (inc 20% VAT)</span>
                  <span>{formatGBP(incVatPence)}</span>
                </div>
              </div>

              <form onSubmit={handleQuoteSubmit} className="space-y-3">
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name *"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#DDDDDD] text-sm"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email address *"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#DDDDDD] text-sm"
                  />
                  <input
                    type="text"
                    required
                    value={postcode}
                    onChange={(e) => setPostcode(e.target.value)}
                    placeholder="Delivery postcode *"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#DDDDDD] text-sm"
                  />
                </div>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Preferred delivery timeframe or Stockport yard collection notes"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#DDDDDD] text-sm"
                />
                {error && (
                  <p className="text-xs font-medium text-[#A63A2B]" role="alert">
                    {error}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 rounded-lg bg-[#1A1A1A] text-white font-semibold text-sm hover:bg-[#333333] transition-colors cursor-pointer"
                >
                  {submitting ? 'Sending Quote List...' : 'Request Materials Quote'}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
