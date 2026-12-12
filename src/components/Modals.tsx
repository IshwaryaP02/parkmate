import { FormEvent, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { ToastItem } from '../types/parking';
import { BrandMark } from './BrandMark';

interface SignInModalProps {
  open: boolean;
  onClose: () => void;
  onSignIn: (name: string, email: string) => void;
}

export function SignInModal({ open, onClose, onSignIn }: SignInModalProps) {
  const [name, setName] = useState('Aarav Nair');
  const [email, setEmail] = useState('aarav.nair@example.in');

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSignIn(name.trim() || 'Aarav Nair', email.trim() || 'aarav.nair@example.in');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#17191C]/50 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white border border-[#DEDED6] rounded-xl p-6 sm:p-7 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <BrandMark />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sign in dialog"
            className="cursor-pointer p-1.5 text-[#5A6068] hover:text-[#17191C] rounded-lg"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <h2 className="font-display text-xl font-bold text-[#17191C]">
          Sign in to your PARKMATE account
        </h2>
        <p className="mt-1 text-xs text-[#5A6068]">
          Demo authentication — instantly access your Driver &amp; Owner Dashboard locally.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="signin-name"
              className="block text-xs font-medium text-[#5A6068] mb-1"
            >
              Full name
            </label>
            <input
              id="signin-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full h-11 px-3.5 text-sm bg-[#F8F8F5] border border-[#E2E2DA] rounded-lg focus:bg-white focus:border-[#17191C] focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="signin-email"
              className="block text-xs font-medium text-[#5A6068] mb-1"
            >
              Email or mobile
            </label>
            <input
              id="signin-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full h-11 px-3.5 text-sm bg-[#F8F8F5] border border-[#E2E2DA] rounded-lg focus:bg-white focus:border-[#17191C] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="cursor-pointer w-full py-3 bg-[#17191C] hover:bg-[#2B2F36] text-[#F8F8F5] text-sm font-semibold rounded-lg transition-colors"
          >
            Continue to Dashboard
          </button>
        </form>
      </div>
    </div>
  );
}

interface PartnerModalProps {
  open: boolean;
  onClose: () => void;
  onSubmitPartner: (orgName: string) => void;
}

export function PartnerModal({
  open,
  onClose,
  onSubmitPartner,
}: PartnerModalProps) {
  const [orgName, setOrgName] = useState('');
  const [propertyType, setPropertyType] = useState('Apartment Association');
  const [baysCount, setBaysCount] = useState('25 – 100 bays');
  const [contactEmail, setContactEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!orgName.trim() || !contactEmail.trim()) return;
    setSubmitted(true);
    onSubmitPartner(orgName.trim());
  };

  const handleClose = () => {
    setSubmitted(false);
    setOrgName('');
    setContactEmail('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#17191C]/50 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-lg bg-white border border-[#DEDED6] rounded-xl p-6 sm:p-7 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <p className="text-xs font-semibold text-[#5A6068]">
            PARKMATE Commercial Partnerships
          </p>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close partner dialog"
            className="cursor-pointer p-1.5 text-[#5A6068] hover:text-[#17191C] rounded-lg"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {submitted ? (
          <div className="py-6 text-center space-y-3">
            <CheckCircle2 className="h-9 w-9 text-[#17191C] mx-auto" />
            <h3 className="font-display text-xl font-bold text-[#17191C]">
              Partnership request recorded
            </h3>
            <p className="text-sm text-[#5A6068] max-w-sm mx-auto">
              Thank you. Your inquiry for <strong>{orgName}</strong> ({baysCount}) has been captured in this frontend demo.
            </p>
            <button
              type="button"
              onClick={handleClose}
              className="cursor-pointer mt-2 px-5 py-2.5 bg-[#17191C] text-[#F8F8F5] text-sm font-semibold rounded-lg"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <h2 className="font-display text-xl font-bold text-[#17191C]">
              Partner with PARKMATE
            </h2>
            <p className="text-xs text-[#5A6068]">
              Share your property details to model off-peak parking revenue across Chennai.
            </p>

            <div>
              <label
                htmlFor="partner-org"
                className="block text-xs font-medium text-[#5A6068] mb-1"
              >
                Property / Association Name
              </label>
              <input
                id="partner-org"
                type="text"
                required
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
                placeholder="e.g. Olympia Tech Park / Casagrand RWA"
                className="w-full h-11 px-3.5 text-sm bg-[#F8F8F5] border border-[#E2E2DA] rounded-lg focus:bg-white focus:border-[#17191C] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="partner-type"
                  className="block text-xs font-medium text-[#5A6068] mb-1"
                >
                  Property Category
                </label>
                <select
                  id="partner-type"
                  value={propertyType}
                  onChange={(e) => setPropertyType(e.target.value)}
                  className="w-full h-11 px-3 text-sm bg-[#F8F8F5] border border-[#E2E2DA] rounded-lg"
                >
                  <option>Apartment Association</option>
                  <option>Office Building / IT Park</option>
                  <option>Commercial Complex</option>
                  <option>Hotel / Hospitality</option>
                  <option>Shopping Mall</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="partner-bays"
                  className="block text-xs font-medium text-[#5A6068] mb-1"
                >
                  Estimated Idle Bays
                </label>
                <select
                  id="partner-bays"
                  value={baysCount}
                  onChange={(e) => setBaysCount(e.target.value)}
                  className="w-full h-11 px-3 text-sm bg-[#F8F8F5] border border-[#E2E2DA] rounded-lg"
                >
                  <option>10 – 25 bays</option>
                  <option>25 – 100 bays</option>
                  <option>100 – 300 bays</option>
                  <option>300+ bays</option>
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="partner-email"
                className="block text-xs font-medium text-[#5A6068] mb-1"
              >
                Work email
              </label>
              <input
                id="partner-email"
                type="email"
                required
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                placeholder="facilities@property.in"
                className="w-full h-11 px-3.5 text-sm bg-[#F8F8F5] border border-[#E2E2DA] rounded-lg focus:bg-white focus:border-[#17191C] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="cursor-pointer w-full py-3 bg-[#C7F36B] hover:bg-[#B8E857] text-[#17191C] text-sm font-semibold rounded-lg transition-colors"
            >
              Submit Partnership Inquiry
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

interface ToastStackProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

export function ToastStack({ toasts, onDismiss }: ToastStackProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-[calc(100vw-2.5rem)]"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className="bg-[#17191C] text-[#F8F8F5] border border-[#2F343C] rounded-lg px-4 py-3 shadow-lg flex items-center justify-between gap-3 text-xs font-medium"
        >
          <span className="leading-snug">{t.message}</span>
          <button
            type="button"
            onClick={() => onDismiss(t.id)}
            aria-label="Dismiss notification"
            className="cursor-pointer text-[#9EA4AE] hover:text-white shrink-0"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
