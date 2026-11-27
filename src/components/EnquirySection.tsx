import { ChangeEvent, FormEvent, useEffect, useState } from 'react';
import { CheckCircle2, Hammer, Mail, MapPin, Package, Phone } from 'lucide-react';
import type { EnquiryMode } from '../types/store';
import { VERIFIED_COMPANY } from '../data/siteContent';

interface EnquirySectionProps {
  activeMode: EnquiryMode;
  onModeChange: (mode: EnquiryMode) => void;
  prefilledSector?: 'Residential' | 'Commercial';
  prefilledProduct?: string;
}

export function EnquirySection({
  activeMode,
  onModeChange,
  prefilledSector,
  prefilledProduct,
}: EnquirySectionProps) {
  // System A — Installation Enquiry state
  const [instName, setInstName] = useState('');
  const [instEmail, setInstEmail] = useState('');
  const [instPhone, setInstPhone] = useState('');
  const [instPostcode, setInstPostcode] = useState('');
  const [instSector, setInstSector] = useState<'Residential' | 'Commercial'>(
    prefilledSector || 'Residential',
  );
  const [instProjectType, setInstProjectType] = useState('New Timber Decking');
  const [instDimensions, setInstDimensions] = useState('');
  const [instTimber, setInstTimber] = useState('Southern Yellow Pine (Radius Edge)');
  const [instDescription, setInstDescription] = useState('');
  const [instImageName, setInstImageName] = useState('');
  const [instContactMethod, setInstContactMethod] = useState('Phone or Email');
  const [instWebsite, setInstWebsite] = useState(''); // spam honeypot
  const [instBusy, setInstBusy] = useState(false);
  const [instError, setInstError] = useState('');
  const [instSuccess, setInstSuccess] = useState<{ reference: string; message: string } | null>(null);

  // System B — Product / Supply Enquiry state
  const [supName, setSupName] = useState('');
  const [supBusiness, setSupBusiness] = useState('');
  const [supEmail, setSupEmail] = useState('');
  const [supPhone, setSupPhone] = useState('');
  const [supMaterial, setSupMaterial] = useState(prefilledProduct || '');
  const [supQuantity, setSupQuantity] = useState('');
  const [supDimensions, setSupDimensions] = useState('');
  const [supPostcode, setSupPostcode] = useState('');
  const [supFulfilment, setSupFulfilment] = useState('Delivery to site / home');
  const [supNotes, setSupNotes] = useState('');
  const [supWebsite, setSupWebsite] = useState(''); // spam honeypot
  const [supBusy, setSupBusy] = useState(false);
  const [supError, setSupError] = useState('');
  const [supSuccess, setSupSuccess] = useState<{ reference: string; message: string } | null>(null);

  useEffect(() => {
    if (prefilledSector) setInstSector(prefilledSector);
  }, [prefilledSector]);

  useEffect(() => {
    if (prefilledProduct) setSupMaterial(prefilledProduct);
  }, [prefilledProduct]);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    setInstImageName(f ? f.name : '');
  };

  const submitInstallation = async (e: FormEvent) => {
    e.preventDefault();
    setInstError('');
    setInstBusy(true);
    try {
      const res = await fetch('/api/enquiry/installation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: instName,
          email: instEmail,
          phone: instPhone,
          postcode: instPostcode,
          propertySector: instSector,
          projectType: instProjectType,
          dimensions: instDimensions,
          preferredTimber: instTimber,
          description: instDescription,
          attachmentName: instImageName,
          preferredContactMethod: instContactMethod,
          website: instWebsite,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setInstError(data.error || 'Please check your installation enquiry details.');
      } else {
        setInstSuccess({ reference: data.reference, message: data.message });
      }
    } catch {
      setInstError('Network error submitting installation enquiry.');
    } finally {
      setInstBusy(false);
    }
  };

  const submitProduct = async (e: FormEvent) => {
    e.preventDefault();
    setSupError('');
    setSupBusy(true);
    try {
      const res = await fetch('/api/enquiry/product', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: supName,
          businessName: supBusiness,
          email: supEmail,
          phone: supPhone,
          materialRequired: supMaterial,
          quantity: supQuantity,
          dimensions: supDimensions,
          postcode: supPostcode,
          fulfilment: supFulfilment,
          additionalRequirements: supNotes,
          website: supWebsite,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSupError(data.error || 'Please check your product supply enquiry details.');
      } else {
        setSupSuccess({ reference: data.reference, message: data.message });
      }
    } catch {
      setSupError('Network error submitting product enquiry.');
    } finally {
      setSupBusy(false);
    }
  };

  return (
    <section id="contact" className="py-20 md:py-28 bg-[#141210] text-white">
      <div className="max-w-[1280px] mx-auto px-5 md:px-8">
        {/* Final Conversion Header */}
        <div className="max-w-3xl mb-12">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#FF9900] mb-2">
            Two Separate Enquiry Journeys
          </p>
          <h2 className="font-display text-3xl md:text-4xl font-bold text-white tracking-tight">
            What Are You Planning to Build?
          </h2>
          <p className="text-base text-[#CCCCCC] mt-3 leading-relaxed">
            Whether you need premium timber for your own project or want a complete decking
            installation, our team can help you identify the right next step.
          </p>
        </div>

        {/* Two Separate Action Panels */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-10">
          <button
            type="button"
            onClick={() => onModeChange('installation')}
            className={`text-left p-6 rounded-xl border transition-all cursor-pointer ${
              activeMode === 'installation'
                ? 'bg-[#1F1D1A] border-[#FF9900] ring-1 ring-[#FF9900]'
                : 'bg-[#1A1815] border-white/10 hover:border-white/30'
            }`}
          >
            <div className="flex items-center justify-between gap-4">
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#FF9900]">
                <Hammer className="w-4 h-4" /> System A · Design &amp; Build
              </span>
              <span className="text-xs text-[#CCCCCC]">
                {activeMode === 'installation' ? 'Selected Form' : 'Switch to Form →'}
              </span>
            </div>
            <h3 className="font-display text-xl font-bold text-white mt-2">
              Need a Decking Installation?
            </h3>
            <p className="text-sm text-[#CCCCCC] mt-1.5">
              For complete garden decks, raised platforms, screening, and outdoor timber structures.
            </p>
            <span className="inline-block mt-4 px-4 py-2 rounded-lg bg-[#FF9900] text-[#1A1A1A] text-xs font-bold">
              Request an Installation Quote
            </span>
          </button>

          <button
            type="button"
            onClick={() => onModeChange('product')}
            className={`text-left p-6 rounded-xl border transition-all cursor-pointer ${
              activeMode === 'product'
                ? 'bg-[#1F1D1A] border-[#F5C557] ring-1 ring-[#F5C557]'
                : 'bg-[#1A1815] border-white/10 hover:border-white/30'
            }`}
          >
            <div className="flex items-center justify-between gap-4">
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#F5C557]">
                <Package className="w-4 h-4" /> System B · Timber &amp; Materials
              </span>
              <span className="text-xs text-[#CCCCCC]">
                {activeMode === 'product' ? 'Selected Form' : 'Switch to Form →'}
              </span>
            </div>
            <h3 className="font-display text-xl font-bold text-white mt-2">
              Looking for Timber or Products?
            </h3>
            <p className="text-sm text-[#CCCCCC] mt-1.5">
              For Southern Yellow Pine boards, joists, posts, stainless fixings, haulage, and yard collection.
            </p>
            <span className="inline-block mt-4 px-4 py-2 rounded-lg bg-white text-[#1A1A1A] text-xs font-bold">
              Make a Product Enquiry
            </span>
          </button>
        </div>

        {/* Form + Verified Locations Grid */}
        <div id="enquiries" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 bg-white text-[#1A1A1A] rounded-xl p-6 md:p-8 border border-[#E8E8E8]">
            {activeMode === 'installation' ? (
              instSuccess ? (
                <div className="py-8">
                  <CheckCircle2 className="w-9 h-9 text-[#2D6A3E] mb-3" />
                  <h3 className="font-display text-2xl font-bold text-[#1A1A1A]">
                    Installation Enquiry Received ({instSuccess.reference})
                  </h3>
                  <p className="text-sm text-[#444444] mt-2 leading-relaxed max-w-xl">
                    {instSuccess.message}
                  </p>
                  <button
                    type="button"
                    onClick={() => setInstSuccess(null)}
                    className="mt-5 px-4 py-2.5 rounded-lg bg-[#1A1A1A] text-white text-sm font-semibold cursor-pointer"
                  >
                    Submit Another Installation Enquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={submitInstallation} className="space-y-4">
                  <div className="border-b border-[#EEEEEE] pb-4 mb-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#A35A00]">
                      System A — Installation Enquiry
                    </p>
                    <h3 className="font-display text-2xl font-bold text-[#1A1A1A] mt-1">
                      Request an Installation Quote
                    </h3>
                  </div>

                  {/* Honeypot field hidden from human users */}
                  <input
                    type="text"
                    name="website"
                    value={instWebsite}
                    onChange={(e) => setInstWebsite(e.target.value)}
                    tabIndex={-1}
                    autoComplete="off"
                    className="hidden"
                    aria-hidden="true"
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="inst-name" className="block text-xs font-semibold mb-1">
                        Name *
                      </label>
                      <input
                        id="inst-name"
                        type="text"
                        required
                        value={instName}
                        onChange={(e) => setInstName(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#DDDDDD] text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="inst-email" className="block text-xs font-semibold mb-1">
                        Email *
                      </label>
                      <input
                        id="inst-email"
                        type="email"
                        required
                        value={instEmail}
                        onChange={(e) => setInstEmail(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#DDDDDD] text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="inst-phone" className="block text-xs font-semibold mb-1">
                        Phone *
                      </label>
                      <input
                        id="inst-phone"
                        type="tel"
                        required
                        value={instPhone}
                        onChange={(e) => setInstPhone(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#DDDDDD] text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="inst-postcode" className="block text-xs font-semibold mb-1">
                        Property Postcode *
                      </label>
                      <input
                        id="inst-postcode"
                        type="text"
                        required
                        value={instPostcode}
                        onChange={(e) => setInstPostcode(e.target.value)}
                        placeholder="e.g. M20 2RN"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#DDDDDD] text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label htmlFor="inst-sector" className="block text-xs font-semibold mb-1">
                        Residential or Commercial *
                      </label>
                      <select
                        id="inst-sector"
                        value={instSector}
                        onChange={(e) =>
                          setInstSector(e.target.value as 'Residential' | 'Commercial')
                        }
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#DDDDDD] text-sm bg-white"
                      >
                        <option value="Residential">Residential</option>
                        <option value="Commercial">Commercial</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="inst-type" className="block text-xs font-semibold mb-1">
                        Project Type *
                      </label>
                      <select
                        id="inst-type"
                        value={instProjectType}
                        onChange={(e) => setInstProjectType(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#DDDDDD] text-sm bg-white"
                      >
                        <option value="New Timber Decking">New Timber Decking</option>
                        <option value="Raised / Multi-Level Decking">
                          Raised / Multi-Level Decking
                        </option>
                        <option value="Decking & Timber Screening">
                          Decking &amp; Timber Screening
                        </option>
                        <option value="Garden Room / Timber Structure">
                          Garden Room / Timber Structure
                        </option>
                        <option value="Decking Replacement">Decking Replacement</option>
                        <option value="Commercial Timber Installation">
                          Commercial Timber Installation
                        </option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="inst-dims" className="block text-xs font-semibold mb-1">
                        Approximate Dimensions
                      </label>
                      <input
                        id="inst-dims"
                        type="text"
                        value={instDimensions}
                        onChange={(e) => setInstDimensions(e.target.value)}
                        placeholder="e.g. 5m × 4m"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#DDDDDD] text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="inst-timber" className="block text-xs font-semibold mb-1">
                        Preferred Timber or Material
                      </label>
                      <select
                        id="inst-timber"
                        value={instTimber}
                        onChange={(e) => setInstTimber(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#DDDDDD] text-sm bg-white"
                      >
                        <option value="Southern Yellow Pine (Radius Edge)">
                          Southern Yellow Pine (Radius Edge)
                        </option>
                        <option value="Southern Yellow Pine with Anti-Slip Inserts">
                          Southern Yellow Pine with Anti-Slip Inserts
                        </option>
                        <option value="Timber Decking + Slatted Screening">
                          Timber Decking + Slatted Screening
                        </option>
                        <option value="Need advice on material options">
                          Need advice on material options
                        </option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="inst-contact" className="block text-xs font-semibold mb-1">
                        Preferred Contact Method
                      </label>
                      <select
                        id="inst-contact"
                        value={instContactMethod}
                        onChange={(e) => setInstContactMethod(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#DDDDDD] text-sm bg-white"
                      >
                        <option value="Phone or Email">Phone or Email</option>
                        <option value="Phone">Phone</option>
                        <option value="Email">Email</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="inst-desc" className="block text-xs font-semibold mb-1">
                      Project Description *
                    </label>
                    <textarea
                      id="inst-desc"
                      rows={3}
                      required
                      value={instDescription}
                      onChange={(e) => setInstDescription(e.target.value)}
                      placeholder="Describe intended use, garden levels, access, or steps/screening ideas..."
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#DDDDDD] text-sm"
                    />
                  </div>

                  <div>
                    <label htmlFor="inst-photo" className="block text-xs font-semibold mb-1">
                      Optional Site Photograph
                    </label>
                    <input
                      id="inst-photo"
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="block w-full text-xs text-[#555555] file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border file:border-[#DDDDDD] file:bg-[#FAFAF8] file:text-xs file:font-semibold file:text-[#1A1A1A] hover:file:bg-[#EAEAEA]"
                    />
                  </div>

                  {instError && (
                    <p className="text-xs font-medium text-[#A63A2B]" role="alert">
                      {instError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={instBusy}
                    className="w-full sm:w-auto px-6 py-3 rounded-lg bg-[#FF9900] text-[#1A1A1A] font-semibold text-sm hover:bg-[#E68A00] transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {instBusy ? 'Submitting...' : 'Request an Installation Quote'}
                  </button>
                </form>
              )
            ) : supSuccess ? (
              <div className="py-8">
                <CheckCircle2 className="w-9 h-9 text-[#2D6A3E] mb-3" />
                <h3 className="font-display text-2xl font-bold text-[#1A1A1A]">
                  Product Supply Enquiry Received ({supSuccess.reference})
                </h3>
                <p className="text-sm text-[#444444] mt-2 leading-relaxed max-w-xl">
                  {supSuccess.message}
                </p>
                <button
                  type="button"
                  onClick={() => setSupSuccess(null)}
                  className="mt-5 px-4 py-2.5 rounded-lg bg-[#1A1A1A] text-white text-sm font-semibold cursor-pointer"
                >
                  Send Another Product Enquiry
                </button>
              </div>
            ) : (
              <form onSubmit={submitProduct} className="space-y-4">
                <div className="border-b border-[#EEEEEE] pb-4 mb-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#473822]">
                    System B — Product / Supply Enquiry
                  </p>
                  <h3 className="font-display text-2xl font-bold text-[#1A1A1A] mt-1">
                    Send Product Enquiry
                  </h3>
                </div>

                {/* Honeypot */}
                <input
                  type="text"
                  name="website"
                  value={supWebsite}
                  onChange={(e) => setSupWebsite(e.target.value)}
                  tabIndex={-1}
                  autoComplete="off"
                  className="hidden"
                  aria-hidden="true"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="sup-name" className="block text-xs font-semibold mb-1">
                      Name *
                    </label>
                    <input
                      id="sup-name"
                      type="text"
                      required
                      value={supName}
                      onChange={(e) => setSupName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#DDDDDD] text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="sup-business" className="block text-xs font-semibold mb-1">
                      Business Name (optional)
                    </label>
                    <input
                      id="sup-business"
                      type="text"
                      value={supBusiness}
                      onChange={(e) => setSupBusiness(e.target.value)}
                      placeholder="Landscaping / trade business"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#DDDDDD] text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="sup-email" className="block text-xs font-semibold mb-1">
                      Email *
                    </label>
                    <input
                      id="sup-email"
                      type="email"
                      required
                      value={supEmail}
                      onChange={(e) => setSupEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#DDDDDD] text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="sup-phone" className="block text-xs font-semibold mb-1">
                      Phone *
                    </label>
                    <input
                      id="sup-phone"
                      type="tel"
                      required
                      value={supPhone}
                      onChange={(e) => setSupPhone(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#DDDDDD] text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="sup-material" className="block text-xs font-semibold mb-1">
                      Product or Material Required *
                    </label>
                    <input
                      id="sup-material"
                      type="text"
                      required
                      value={supMaterial}
                      onChange={(e) => setSupMaterial(e.target.value)}
                      placeholder="e.g. Clear Grade 25×140mm SYP Decking"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#DDDDDD] text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="sup-qty" className="block text-xs font-semibold mb-1">
                      Product Quantity *
                    </label>
                    <input
                      id="sup-qty"
                      type="text"
                      required
                      value={supQuantity}
                      onChange={(e) => setSupQuantity(e.target.value)}
                      placeholder="e.g. 45 boards / 3 boxes screws"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#DDDDDD] text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label htmlFor="sup-dims" className="block text-xs font-semibold mb-1">
                      Dimensions / Specifications
                    </label>
                    <input
                      id="sup-dims"
                      type="text"
                      value={supDimensions}
                      onChange={(e) => setSupDimensions(e.target.value)}
                      placeholder="e.g. 4280mm lengths"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#DDDDDD] text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="sup-postcode" className="block text-xs font-semibold mb-1">
                      Delivery Postcode *
                    </label>
                    <input
                      id="sup-postcode"
                      type="text"
                      required
                      value={supPostcode}
                      onChange={(e) => setSupPostcode(e.target.value)}
                      placeholder="e.g. SK4 1BJ"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#DDDDDD] text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="sup-fulfilment" className="block text-xs font-semibold mb-1">
                      Collection or Delivery *
                    </label>
                    <select
                      id="sup-fulfilment"
                      value={supFulfilment}
                      onChange={(e) => setSupFulfilment(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#DDDDDD] text-sm bg-white"
                    >
                      <option value="Delivery to site / home">Delivery to site / home</option>
                      <option value="Collection from Stockport yard (by arrangement)">
                        Collection from Stockport yard (by arrangement)
                      </option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="sup-notes" className="block text-xs font-semibold mb-1">
                    Additional Requirements
                  </label>
                  <textarea
                    id="sup-notes"
                    rows={3}
                    value={supNotes}
                    onChange={(e) => setSupNotes(e.target.value)}
                    placeholder="Vehicle access notes, target delivery date, or woodcare pairing advice..."
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#DDDDDD] text-sm"
                  />
                </div>

                {supError && (
                  <p className="text-xs font-medium text-[#A63A2B]" role="alert">
                    {supError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={supBusy}
                  className="w-full sm:w-auto px-6 py-3 rounded-lg bg-[#1A1A1A] text-white font-semibold text-sm hover:bg-[#333333] transition-colors cursor-pointer disabled:opacity-60"
                >
                  {supBusy ? 'Sending...' : 'Send Product Enquiry'}
                </button>
              </form>
            )}
          </div>

          {/* Verified Contact Details & Distinct Office vs Stockport Timber Yard */}
          <aside className="lg:col-span-4 space-y-5">
            <div className="bg-[#1F1D1A] border border-white/10 rounded-xl p-6 space-y-4">
              <h3 className="font-display text-lg font-semibold text-white">
                Direct Contact Details
              </h3>
              <div className="space-y-3 text-sm text-[#DDDDDD]">
                <a
                  href={`tel:${VERIFIED_COMPANY.phone.replace(/\s+/g, '')}`}
                  className="flex items-center gap-3 hover:text-[#FF9900] transition-colors"
                >
                  <Phone className="w-4 h-4 text-[#FF9900] shrink-0" />
                  <span>Office: {VERIFIED_COMPANY.phone}</span>
                </a>
                <a
                  href={`tel:${VERIFIED_COMPANY.mobile.replace(/\s+/g, '')}`}
                  className="flex items-center gap-3 hover:text-[#FF9900] transition-colors"
                >
                  <Phone className="w-4 h-4 text-[#FF9900] shrink-0" />
                  <span>Mobile / Yard: {VERIFIED_COMPANY.mobile}</span>
                </a>
                <a
                  href={`mailto:${VERIFIED_COMPANY.email}`}
                  className="flex items-center gap-3 hover:text-[#FF9900] transition-colors"
                >
                  <Mail className="w-4 h-4 text-[#FF9900] shrink-0" />
                  <span>{VERIFIED_COMPANY.email}</span>
                </a>
              </div>
            </div>

            <div className="bg-[#1F1D1A] border border-white/10 rounded-xl p-6 space-y-4">
              <h3 className="font-display text-lg font-semibold text-white">
                Two Distinct Locations
              </h3>

              <div className="pb-4 border-b border-white/10">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#FF9900]">
                  Registered Office
                </p>
                <p className="text-sm text-[#DDDDDD] mt-1.5 flex items-start gap-2.5 leading-relaxed">
                  <MapPin className="w-4 h-4 text-[#FF9900] shrink-0 mt-0.5" />
                  <span>{VERIFIED_COMPANY.officeAddress}</span>
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#F5C557]">
                  Stockport Timber Yard (By Prior Arrangement Only)
                </p>
                <p className="text-sm text-[#DDDDDD] mt-1.5 flex items-start gap-2.5 leading-relaxed">
                  <MapPin className="w-4 h-4 text-[#F5C557] shrink-0 mt-0.5" />
                  <span>{VERIFIED_COMPANY.yardAddress}</span>
                </p>
                <p className="text-xs text-[#AAAAAA] mt-2 leading-relaxed">
                  Collections must be arranged in advance by phone or email before visiting the
                  Stockport storage yard.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
