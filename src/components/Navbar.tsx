import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { AppView, UserProfile } from '../types/parking';
import { BrandMark } from './BrandMark';

interface NavbarProps {
  activeView: AppView;
  user: UserProfile;
  onNavigate: (view: AppView, anchor?: string) => void;
  onOpenSignIn: () => void;
}

export function Navbar({
  activeView,
  user,
  onNavigate,
  onOpenSignIn,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLink = (view: AppView, anchor?: string) => {
    setMobileOpen(false);
    onNavigate(view, anchor);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F8F8F5]/95 backdrop-blur-sm border-b border-[#E5E5DE]">
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand wordmark only */}
        <button
          type="button"
          onClick={() => handleLink('landing')}
          className="cursor-pointer whitespace-nowrap shrink-0 text-left focus-visible:rounded-md"
          aria-label="PARKMATE Home"
        >
          <BrandMark />
        </button>

        {/* Zone 2: 5 clean single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-7 text-[14px] font-medium text-[#4F555D]"
        >
          <button
            type="button"
            onClick={() => handleLink('find')}
            className={`cursor-pointer transition-colors duration-150 whitespace-nowrap shrink-0 py-1 border-b-2 ${
              activeView === 'find' || activeView === 'details'
                ? 'text-[#17191C] border-[#17191C]'
                : 'border-transparent hover:text-[#17191C] hover:border-[#17191C]/30'
            }`}
          >
            Find Parking
          </button>
          <button
            type="button"
            onClick={() => handleLink('list')}
            className={`cursor-pointer transition-colors duration-150 whitespace-nowrap shrink-0 py-1 border-b-2 ${
              activeView === 'list'
                ? 'text-[#17191C] border-[#17191C]'
                : 'border-transparent hover:text-[#17191C] hover:border-[#17191C]/30'
            }`}
          >
            List Your Space
          </button>
          <button
            type="button"
            onClick={() => handleLink('landing', 'how-it-works')}
            className="cursor-pointer transition-colors duration-150 whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:text-[#17191C] hover:border-[#17191C]/30"
          >
            How It Works
          </button>
          <button
            type="button"
            onClick={() => handleLink('landing', 'for-businesses')}
            className="cursor-pointer transition-colors duration-150 whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:text-[#17191C] hover:border-[#17191C]/30"
          >
            For Businesses
          </button>
          {user.signedIn ? (
            <button
              type="button"
              onClick={() => handleLink('dashboard')}
              className={`cursor-pointer transition-colors duration-150 whitespace-nowrap shrink-0 py-1 border-b-2 ${
                activeView === 'dashboard'
                  ? 'text-[#17191C] border-[#17191C]'
                  : 'border-transparent hover:text-[#17191C] hover:border-[#17191C]/30'
              }`}
            >
              Dashboard
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenSignIn}
              className="cursor-pointer transition-colors duration-150 whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:text-[#17191C] hover:border-[#17191C]/30"
            >
              Sign In
            </button>
          )}
        </nav>

        {/* Zone 3: Single primary action button */}
        <div className="hidden lg:flex items-center shrink-0">
          {activeView === 'find' ? (
            <button
              type="button"
              onClick={() => handleLink('list')}
              className="cursor-pointer px-4 py-2 text-[14px] font-semibold bg-[#C7F36B] text-[#17191C] rounded-lg hover:bg-[#B8E857] transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              Earn with Your Space
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleLink('find')}
              className="cursor-pointer px-4 py-2 text-[14px] font-semibold bg-[#17191C] text-[#F8F8F5] rounded-lg hover:bg-[#2A2E33] transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              Find Parking
            </button>
          )}
        </div>

        {/* Mobile menu trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="lg:hidden p-2.5 -mr-2 text-[#17191C] rounded-lg hover:bg-[#ECECE5] transition-colors"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#F8F8F5] border-b border-[#E5E5DE] px-5 py-4 space-y-1">
          <button
            type="button"
            onClick={() => handleLink('find')}
            className="w-full text-left px-3 py-2.5 text-[15px] font-medium text-[#17191C] rounded-lg hover:bg-[#ECECE5]"
          >
            Find Parking
          </button>
          <button
            type="button"
            onClick={() => handleLink('list')}
            className="w-full text-left px-3 py-2.5 text-[15px] font-medium text-[#17191C] rounded-lg hover:bg-[#ECECE5]"
          >
            List Your Space
          </button>
          <button
            type="button"
            onClick={() => handleLink('landing', 'how-it-works')}
            className="w-full text-left px-3 py-2.5 text-[15px] font-medium text-[#17191C] rounded-lg hover:bg-[#ECECE5]"
          >
            How It Works
          </button>
          <button
            type="button"
            onClick={() => handleLink('landing', 'for-businesses')}
            className="w-full text-left px-3 py-2.5 text-[15px] font-medium text-[#17191C] rounded-lg hover:bg-[#ECECE5]"
          >
            For Businesses
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              if (user.signedIn) {
                onNavigate('dashboard');
              } else {
                onOpenSignIn();
              }
            }}
            className="w-full text-left px-3 py-2.5 text-[15px] font-medium text-[#17191C] rounded-lg hover:bg-[#ECECE5]"
          >
            {user.signedIn ? 'Dashboard' : 'Sign In / Demo Dashboard'}
          </button>
          <div className="pt-3 flex gap-2">
            <button
              type="button"
              onClick={() => handleLink('find')}
              className="flex-1 px-4 py-2.5 text-sm font-semibold bg-[#17191C] text-[#F8F8F5] rounded-lg"
            >
              Find Parking
            </button>
            <button
              type="button"
              onClick={() => handleLink('list')}
              className="flex-1 px-4 py-2.5 text-sm font-semibold bg-[#C7F36B] text-[#17191C] rounded-lg"
            >
              List Space
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
