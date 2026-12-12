export function formatInr(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export function calculateDurationHours(startTime: string, endTime: string): number {
  const [sh, sm] = startTime.split(':').map(Number);
  const [eh, em] = endTime.split(':').map(Number);
  if (Number.isNaN(sh) || Number.isNaN(eh)) return 3;
  const startMins = sh * 60 + (sm || 0);
  const endMins = eh * 60 + (em || 0);
  const diff = endMins - startMins;
  if (diff <= 0) return 1;
  return Math.max(1, Math.ceil(diff / 60));
}

export function calculateBookingPrice(
  hourlyRate: number,
  dailyRate: number,
  hours: number
) {
  const rawHourly = hourlyRate * hours;
  const subtotal = hours >= 8 ? Math.min(rawHourly, dailyRate) : rawHourly;
  const platformFee = Math.max(10, Math.round(subtotal * 0.1));
  const gst = Math.round(platformFee * 0.18);
  const total = subtotal + platformFee + gst;

  return {
    hours,
    subtotal,
    platformFee,
    gst,
    total,
    dailyCapApplied: hours >= 8 && dailyRate < rawHourly,
  };
}

export function formatTime12h(time24: string): string {
  const [hStr, mStr] = time24.split(':');
  const h = Number(hStr);
  const m = Number(mStr || 0);
  if (Number.isNaN(h)) return time24;
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return m === 0
    ? `${hour12} ${period}`
    : `${hour12}:${String(m).padStart(2, '0')} ${period}`;
}

export const TIME_SLOTS = [
  '06:00',
  '07:00',
  '08:00',
  '09:00',
  '09:30',
  '10:00',
  '11:00',
  '12:00',
  '13:00',
  '14:00',
  '15:00',
  '16:00',
  '17:00',
  '18:00',
  '18:30',
  '19:00',
  '20:00',
  '21:00',
  '22:00',
];
