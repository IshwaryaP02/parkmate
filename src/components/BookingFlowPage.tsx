import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  ShieldCheck,
  Smartphone,
  Wallet,
} from 'lucide-react';
import { BookingDraft, BookingRecord } from '../types/parking';
import {
  calculateBookingPrice,
  calculateDurationHours,
  formatInr,
  formatTime12h,
} from '../utils/pricing';
import { SafeImage } from './SafeImage';

interface BookingFlowPageProps {
  draft: BookingDraft;
  onBackToDetails: () => void;
  onConfirmBooking: (booking: BookingRecord) => void;
  onGoToDashboard: () => void;
  onBackToFind: () => void;
}

type PaymentOptionId = 'upi' | 'card' | 'netbanking' | 'gate';

const PAYMENT_OPTIONS: {
  id: PaymentOptionId;
  label: string;
  subtitle: string;
  icon: typeof Smartphone;
}[] = [
  {
    id: 'upi',
    label: 'UPI (GPay, PhonePe, Paytm)',
    subtitle: 'Instant simulated UPI confirmation',
    icon: Smartphone,
  },
  {
    id: 'card',
    label: 'Debit / Credit Card',
    subtitle: 'Visa, Mastercard, RuPay (Demo only)',
    icon: CreditCard,
  },
  {
    id: 'netbanking',
    label: 'Net Banking',
    subtitle: 'HDFC, ICICI, SBI, Axis (Demo only)',
    icon: Building,
  },
  {
    id: 'gate',
    label: 'Pay at Gate (Demo Option)',
    subtitle: 'Reserve slot locally without upfront payment',
    icon: Wallet,
  },
];

export function BookingFlowPage({
  draft,
  onBackToDetails,
  onConfirmBooking,
  onGoToDashboard,
  onBackToFind,
}: BookingFlowPageProps) {
  const [step, setStep] = useState<'review' | 'payment' | 'confirmed'>('review');
  const [paymentMethod, setPaymentMethod] = useState<PaymentOptionId>('upi');
  const [upiId, setUpiId] = useState('aarav.nair@okhdfcbank');
  const [driverPhone, setDriverPhone] = useState('+91 98401 44210');
  const [confirmedRecord, setConfirmedRecord] = useState<BookingRecord | null>(
    null
  );
  const [copiedCode, setCopiedCode] = useState(false);

  const hours = calculateDurationHours(draft.startTime, draft.endTime);
  const pricing = calculateBookingPrice(
    draft.listing.hourlyPrice,
    draft.listing.dailyPrice,
    hours
  );

  const handleCompleteDemoBooking = () => {
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const selectedPayment =
      PAYMENT_OPTIONS.find((p) => p.id === paymentMethod)?.label || 'UPI';

    const newBooking: BookingRecord = {
      id: `PM-CHN-${randomSuffix}`,
      listingId: draft.listing.id,
      listingTitle: draft.listing.title,
      area: draft.listing.area,
      address: draft.listing.address,
      image: draft.listing.images[0],
      date: draft.date,
      startTime: draft.startTime,
      endTime: draft.endTime,
      hours: pricing.hours,
      vehicleType: draft.vehicleType,
      vehiclePlate: draft.vehiclePlate,
      hourlyRate: draft.listing.hourlyPrice,
      subtotal: pricing.subtotal,
      platformFee: pricing.platformFee,
      gst: pricing.gst,
      totalAmount: pricing.total,
      paymentMethod: `${selectedPayment} (Demo)`,
      status: 'Upcoming',
      accessCode: `PM-${randomSuffix}`,
      accessInstructions: draft.listing.accessInstructions,
      gateAccess: draft.listing.gateAccess,
      createdAt: new Date().toISOString(),
    };

    setConfirmedRecord(newBooking);
    onConfirmBooking(newBooking);
    setStep('confirmed');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCopyAccess = () => {
    if (!confirmedRecord) return;
    navigator.clipboard?.writeText(confirmedRecord.accessCode).catch(() => {});
    setCopiedCode(true);
    window.setTimeout(() => setCopiedCode(false), 1800);
  };

  // STEP 3: BOOKING SUCCESS SCREEN
  if (step === 'confirmed' && confirmedRecord) {
    return (
      <div className="max-w-3xl mx-auto px-5 sm:px-8 pt-10 pb-20">
        <div className="bg-white border border-[#DEDED6] rounded-xl overflow-hidden shadow-[0_12px_36px_rgba(23,25,28,0.06)]">
          {/* Dark Confirmation Header */}
          <div className="bg-[#17191C] text-[#F8F8F5] px-6 sm:px-8 py-8">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-[#C7F36B] mb-3">
              <CheckCircle2 className="h-4 w-4" />
              <span>Demo Booking Confirmed · Saved Locally</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Your parking slot is reserved.
            </h1>
            <p className="mt-2 text-sm text-[#B3B8C0]">
              Present your booking reference and access code at the entrance. This booking is now saved in your Driver Dashboard.
            </p>
          </div>

          <div className="p-6 sm:p-8 space-y-7">
            {/* Booking Reference + Access Code */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#F8F8F5] border border-[#E5E5DE] rounded-xl p-5">
              <div>
                <p className="text-xs text-[#5A6068]">Booking ID</p>
                <p className="mt-1 font-mono text-lg font-bold text-[#17191C] tabular-nums">
                  {confirmedRecord.id}
                </p>
              </div>
              <div className="flex items-center justify-between sm:justify-end gap-4">
                <div className="sm:text-right">
                  <p className="text-xs text-[#5A6068]">Gate Access Pass</p>
                  <p className="mt-1 font-mono text-lg font-bold text-[#17191C] tabular-nums">
                    {confirmedRecord.accessCode}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCopyAccess}
                  className="cursor-pointer px-3 py-2 bg-[#17191C] text-[#F8F8F5] text-xs font-semibold rounded-lg hover:bg-[#2B2F36] inline-flex items-center gap-1.5"
                >
                  {copiedCode ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#C7F36B]" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Summary Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
              <div>
                <p className="text-xs text-[#5A6068]">Parking Location</p>
                <p className="mt-1 font-display font-semibold text-[#17191C]">
                  {confirmedRecord.listingTitle}
                </p>
                <p className="mt-0.5 text-xs text-[#5A6068] leading-relaxed">
                  {confirmedRecord.address}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#5A6068]">Date &amp; Time</p>
                <p className="mt-1 font-semibold text-[#17191C] tabular-nums">
                  {confirmedRecord.date}
                </p>
                <p className="mt-0.5 text-xs text-[#5A6068] tabular-nums">
                  {formatTime12h(confirmedRecord.startTime)} –{' '}
                  {formatTime12h(confirmedRecord.endTime)} ({confirmedRecord.hours}{' '}
                  {confirmedRecord.hours === 1 ? 'hour' : 'hours'})
                </p>
              </div>
              <div>
                <p className="text-xs text-[#5A6068]">Vehicle</p>
                <p className="mt-1 font-semibold text-[#17191C]">
                  {confirmedRecord.vehicleType} ·{' '}
                  <span className="font-mono">{confirmedRecord.vehiclePlate}</span>
                </p>
              </div>
              <div>
                <p className="text-xs text-[#5A6068]">Amount</p>
                <p className="mt-1 font-mono text-base font-bold text-[#17191C] tabular-nums">
                  {formatInr(confirmedRecord.totalAmount)}
                </p>
                <p className="text-xs text-[#5A6068]">
                  {confirmedRecord.paymentMethod}
                </p>
              </div>
            </div>

            {/* Access Instructions */}
            <div className="pt-6 border-t border-[#EFEFE9]">
              <p className="text-xs font-semibold text-[#17191C] mb-1.5">
                Entry &amp; Access Instructions ({confirmedRecord.gateAccess})
              </p>
              <p className="text-sm text-[#4F555D] leading-relaxed">
                {confirmedRecord.accessInstructions}
              </p>
            </div>

            {/* Actions */}
            <div className="pt-4 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onGoToDashboard}
                className="cursor-pointer px-5 py-3 bg-[#17191C] hover:bg-[#2B2F36] text-[#F8F8F5] text-sm font-semibold rounded-lg transition-colors inline-flex items-center gap-2"
              >
                <span>View in Driver Dashboard</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onBackToFind}
                className="cursor-pointer px-5 py-3 bg-[#F1F1EC] hover:bg-[#E5E5DE] text-[#17191C] text-sm font-semibold rounded-lg transition-colors"
              >
                Explore More Spaces
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1120px] mx-auto px-5 sm:px-8 pt-6 pb-20">
      <button
        type="button"
        onClick={onBackToDetails}
        className="cursor-pointer inline-flex items-center gap-2 text-sm font-medium text-[#4F555D] hover:text-[#17191C] mb-6"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to space details</span>
      </button>

      {/* Progress Steps */}
      <div className="flex items-center gap-6 text-xs font-medium mb-8 border-b border-[#E5E5DE] pb-4">
        <button
          type="button"
          onClick={() => setStep('review')}
          className={`cursor-pointer ${
            step === 'review' ? 'text-[#17191C] font-semibold' : 'text-[#5A6068]'
          }`}
        >
          01. Review Booking
        </button>
        <span className="text-[#D4D4CC]">/</span>
        <button
          type="button"
          onClick={() => setStep('payment')}
          className={`cursor-pointer ${
            step === 'payment' ? 'text-[#17191C] font-semibold' : 'text-[#5A6068]'
          }`}
        >
          02. Payment Selection (Demo)
        </button>
        <span className="text-[#D4D4CC]">/</span>
        <span className="text-[#9AA0A8]">03. Confirmation</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Step Form */}
        <div className="lg:col-span-7 space-y-6">
          {step === 'review' ? (
            <div className="bg-white border border-[#E5E5DE] rounded-xl p-6 sm:p-7 space-y-6">
              <div>
                <h1 className="font-display text-2xl font-bold text-[#17191C]">
                  Review your booking details
                </h1>
                <p className="mt-1 text-sm text-[#5A6068]">
                  Confirm your arrival window and vehicle information before selecting a demo payment method.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-4 border-t border-[#EFEFE9] text-sm">
                <div>
                  <p className="text-xs text-[#5A6068]">Arrival Date</p>
                  <p className="mt-1 font-semibold text-[#17191C] tabular-nums">
                    {draft.date}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#5A6068]">Time Slot</p>
                  <p className="mt-1 font-semibold text-[#17191C] tabular-nums">
                    {formatTime12h(draft.startTime)} –{' '}
                    {formatTime12h(draft.endTime)} ({pricing.hours} hrs)
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#5A6068]">Vehicle Type</p>
                  <p className="mt-1 font-semibold text-[#17191C]">
                    {draft.vehicleType}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#5A6068]">Registration Number</p>
                  <p className="mt-1 font-mono font-semibold text-[#17191C]">
                    {draft.vehiclePlate}
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-[#EFEFE9]">
                <label
                  htmlFor="booking-phone"
                  className="block text-xs font-medium text-[#5A6068] mb-1.5"
                >
                  Driver contact number (for gate access coordination)
                </label>
                <input
                  id="booking-phone"
                  type="tel"
                  value={driverPhone}
                  onChange={(e) => setDriverPhone(e.target.value)}
                  className="w-full h-11 px-3.5 text-sm bg-[#F8F8F5] border border-[#E2E2DA] rounded-lg focus:bg-white focus:border-[#17191C] focus:outline-none tabular-nums"
                />
              </div>

              <div className="bg-[#F8F8F5] border border-[#E5E5DE] rounded-lg p-4 text-xs text-[#4F555D] leading-relaxed">
                <p className="font-semibold text-[#17191C] mb-1">
                  Cancellation &amp; Host Gate Policy
                </p>
                {draft.listing.cancellationPolicy} Gate method:{' '}
                {draft.listing.gateAccess}.
              </div>

              <button
                type="button"
                onClick={() => setStep('payment')}
                className="cursor-pointer w-full py-3.5 px-5 bg-[#17191C] hover:bg-[#2B2F36] text-[#F8F8F5] text-sm font-semibold rounded-lg transition-colors inline-flex items-center justify-center gap-2"
              >
                <span>Continue to Payment Selection</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="bg-white border border-[#E5E5DE] rounded-xl p-6 sm:p-7 space-y-6">
              <div>
                <h1 className="font-display text-2xl font-bold text-[#17191C]">
                  Select demo payment method
                </h1>
                <p className="mt-1 text-sm text-[#5A6068]">
                  Frontend prototype only — no real payment gateway is connected and no money is debited.
                </p>
              </div>

              <div className="space-y-3">
                {PAYMENT_OPTIONS.map((opt) => {
                  const Icon = opt.icon;
                  const active = paymentMethod === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPaymentMethod(opt.id)}
                      className={`cursor-pointer w-full text-left p-4 rounded-xl border transition-colors flex items-center justify-between gap-4 ${
                        active
                          ? 'bg-[#F8F8F5] border-[#17191C]'
                          : 'bg-white border-[#E5E5DE] hover:border-[#17191C]/40'
                      }`}
                    >
                      <div className="flex items-center gap-3.5">
                        <div
                          className={`p-2 rounded-lg ${
                            active
                              ? 'bg-[#17191C] text-[#C7F36B]'
                              : 'bg-[#F1F1EC] text-[#17191C]'
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-[#17191C]">
                            {opt.label}
                          </p>
                          <p className="text-xs text-[#5A6068]">
                            {opt.subtitle}
                          </p>
                        </div>
                      </div>
                      <div
                        className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                          active ? 'border-[#17191C]' : 'border-[#C8C8C0]'
                        }`}
                      >
                        {active && (
                          <span className="w-2 h-2 rounded-full bg-[#17191C]" />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              {paymentMethod === 'upi' && (
                <div>
                  <label
                    htmlFor="demo-upi"
                    className="block text-xs font-medium text-[#5A6068] mb-1.5"
                  >
                    Sample UPI ID (simulated)
                  </label>
                  <input
                    id="demo-upi"
                    type="text"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    className="w-full h-11 px-3.5 font-mono text-sm bg-[#F8F8F5] border border-[#E2E2DA] rounded-lg focus:bg-white focus:border-[#17191C] focus:outline-none"
                  />
                </div>
              )}

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setStep('review')}
                  className="cursor-pointer px-4 py-3.5 bg-[#F1F1EC] hover:bg-[#E5E5DE] text-[#17191C] text-sm font-semibold rounded-lg"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={handleCompleteDemoBooking}
                  className="cursor-pointer flex-1 py-3.5 px-5 bg-[#C7F36B] hover:bg-[#B8E857] text-[#17191C] text-[15px] font-semibold rounded-lg transition-colors inline-flex items-center justify-center gap-2"
                >
                  <span>Confirm Demo Booking · {formatInr(pricing.total)}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right: Order Summary Card */}
        <aside className="lg:col-span-5">
          <div className="bg-white border border-[#E5E5DE] rounded-xl p-6 space-y-5">
            <div className="flex gap-4">
              <div className="w-24 h-20 rounded-lg overflow-hidden bg-[#ECECE5] shrink-0">
                <SafeImage
                  src={draft.listing.images[0]}
                  alt={draft.listing.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-[#5A6068]">
                  {draft.listing.area}, Chennai · {draft.listing.structure}
                </p>
                <h2 className="font-display text-base font-semibold text-[#17191C] leading-snug mt-0.5">
                  {draft.listing.title}
                </h2>
                <p className="text-xs text-[#5A6068] mt-1 truncate">
                  {draft.listing.landmark}
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-[#EFEFE9] space-y-2.5 text-sm">
              <div className="flex justify-between text-[#4F555D]">
                <span>
                  Parking ({pricing.hours}{' '}
                  {pricing.hours === 1 ? 'hr' : 'hrs'} ×{' '}
                  {formatInr(draft.listing.hourlyPrice)})
                </span>
                <span className="font-mono text-[#17191C] tabular-nums">
                  {formatInr(pricing.subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-[#4F555D]">
                <span>Platform fee</span>
                <span className="font-mono text-[#17191C] tabular-nums">
                  {formatInr(pricing.platformFee)}
                </span>
              </div>
              <div className="flex justify-between text-[#4F555D]">
                <span>GST (18% on fee)</span>
                <span className="font-mono text-[#17191C] tabular-nums">
                  {formatInr(pricing.gst)}
                </span>
              </div>
              <div className="pt-3 border-t border-[#EFEFE9] flex justify-between items-baseline">
                <span className="font-semibold text-[#17191C]">
                  Total Payable (Demo)
                </span>
                <span className="font-mono text-xl font-bold text-[#17191C] tabular-nums">
                  {formatInr(pricing.total)}
                </span>
              </div>
            </div>

            <div className="pt-4 border-t border-[#EFEFE9] flex items-start gap-2.5 text-xs text-[#5A6068]">
              <ShieldCheck className="h-4 w-4 text-[#17191C] shrink-0 mt-0.5" />
              <span>
                Instant bay assignment &amp; gate code generated immediately upon demo confirmation.
              </span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
