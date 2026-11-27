import { X } from 'lucide-react';
import { VERIFIED_COMPANY } from '../data/siteContent';

export type PolicyType = 'terms' | 'privacy' | null;

interface PolicyModalProps {
  policy: PolicyType;
  onClose: () => void;
}

export function PolicyModal({ policy, onClose }: PolicyModalProps) {
  if (!policy) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={policy === 'terms' ? 'Terms and Conditions' : 'Privacy Policy'}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
    >
      <div className="bg-white rounded-xl max-w-2xl w-full max-h-[85vh] flex flex-col border border-[#E8E8E8] shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E8E8E8]">
          <h3 className="font-display text-xl font-bold text-[#1A1A1A]">
            {policy === 'terms' ? 'Terms & Conditions' : 'Privacy Policy'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close policy window"
            className="p-1.5 rounded-lg text-[#555555] hover:text-[#1A1A1A] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto text-sm text-[#333333] space-y-4 leading-relaxed">
          {policy === 'terms' ? (
            <>
              <p>
                <strong>{VERIFIED_COMPANY.name}</strong> operates both material supply orders and
                bespoke decking design and installation services under separate agreements.
              </p>
              <p>
                <strong>Pricing &amp; UK VAT:</strong> Catalogue prices are listed excluding VAT
                alongside their 20% VAT-inclusive equivalents so private and trade buyers can review
                total payable amounts prior to checkout.
              </p>
              <p>
                <strong>Delivery &amp; Yard Collection:</strong> Fixings and woodcare products ship
                via DPD courier (£9.60 inc VAT UK mainland, £15.00 inc VAT outside UK mainland
                including Scottish Highlands, free over £280 inc VAT). Timber deliveries are quoted
                per order by length, value, and distance from our Stockport yard (free over £450
                inc VAT in South Manchester). Collection from Unit 14, Swifts Yard, Stockport SK4
                1BJ is by prior arrangement only.
              </p>
              <p>
                <strong>Installation Projects:</strong> Installation quotations itemise material
                costs, installation labour, additional structures, and delivery separately based on
                site survey findings and project scope.
              </p>
            </>
          ) : (
            <>
              <p>
                <strong>{VERIFIED_COMPANY.name}</strong> (Registered Office: {VERIFIED_COMPANY.officeAddress})
                collects contact and project details solely to respond to product supply enquiries,
                process material orders, or prepare decking installation quotations.
              </p>
              <p>
                Delivery contact details (telephone number and email address) provided at checkout
                are shared with our courier partner DPD or transport carriers strictly to fulfil
                your delivery and provide tracking updates.
              </p>
              <p>
                For any data protection queries, contact{' '}
                <a href={`mailto:${VERIFIED_COMPANY.email}`} className="underline text-[#A35A00]">
                  {VERIFIED_COMPANY.email}
                </a>{' '}
                or call {VERIFIED_COMPANY.phone}.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
