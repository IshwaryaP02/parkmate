import { AppView } from '../types/parking';
import { BrandMark } from './BrandMark';

interface FooterProps {
  onNavigate: (view: AppView, anchor?: string) => void;
  onOpenPartnerModal: () => void;
}

export function Footer({ onNavigate, onOpenPartnerModal }: FooterProps) {
  return (
    <footer className="border-t border-[#E5E5DE] bg-[#F8F8F5] mt-8">
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-[#E5E5DE]">
          <div className="md:col-span-5 space-y-3">
            <BrandMark />
            <p className="text-sm text-[#4F555D] max-w-sm leading-relaxed">
              Your parking space has potential. A peer-to-peer urban parking marketplace concept built for Indian cities, starting with Chennai.
            </p>
            <p className="text-xs text-[#5A6068]">
              Interactive frontend prototype · Listings, pricing estimates, and bookings use local demonstration data.
            </p>
          </div>

          <div className="md:col-span-2 space-y-2.5 text-sm">
            <p className="font-display font-semibold text-[#17191C]">
              Marketplace
            </p>
            <ul className="space-y-2 text-[#5A6068]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('find')}
                  className="cursor-pointer hover:text-[#17191C]"
                >
                  Find Parking
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('list')}
                  className="cursor-pointer hover:text-[#17191C]"
                >
                  List Your Space
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('dashboard')}
                  className="cursor-pointer hover:text-[#17191C]"
                >
                  User Dashboard
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-2.5 text-sm">
            <p className="font-display font-semibold text-[#17191C]">
              Platform
            </p>
            <ul className="space-y-2 text-[#5A6068]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('landing', 'how-it-works')}
                  className="cursor-pointer hover:text-[#17191C]"
                >
                  How It Works
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('landing', 'for-businesses')}
                  className="cursor-pointer hover:text-[#17191C]"
                >
                  For Businesses
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenPartnerModal}
                  className="cursor-pointer hover:text-[#17191C]"
                >
                  Partner With Us
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-2.5 text-sm">
            <p className="font-display font-semibold text-[#17191C]">
              Chennai Demo Hubs
            </p>
            <p className="text-xs text-[#5A6068] leading-relaxed">
              Poonamallee · Porur · Koyambedu · Guindy · Anna Nagar · T. Nagar · Velachery
            </p>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#5A6068]">
          <p>© {new Date().getFullYear()} PARKMATE Mobility Concepts. Frontend Prototype.</p>
          <p>Park smarter. Earn from the space you already own.</p>
        </div>
      </div>
    </footer>
  );
}
