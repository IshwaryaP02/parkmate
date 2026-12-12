import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { formatInr } from '../utils/pricing';

interface EarningsCalculatorProps {
  onStartListing: (suggestedRate: number) => void;
}

export function EarningsCalculator({ onStartListing }: EarningsCalculatorProps) {
  const [hourlyRate, setHourlyRate] = useState(30);
  const [hoursPerDay, setHoursPerDay] = useState(8);
  const [daysPerMonth, setDaysPerMonth] = useState(22);
  const [occupancyPct, setOccupancyPct] = useState(65);

  const totalBookableHours = hoursPerDay * daysPerMonth;
  const occupiedHours = Math.round(totalBookableHours * (occupancyPct / 100));
  const grossMonthly = occupiedHours * hourlyRate;
  const commissionRate = 0.15;
  const platformCommission = Math.round(grossMonthly * commissionRate);
  const ownerEarnings = grossMonthly - platformCommission;

  return (
    <div className="bg-[#17191C] text-[#F8F8F5] rounded-xl overflow-hidden border border-[#2A2E34]">
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left: Interactive Controls */}
        <div className="lg:col-span-7 p-6 sm:p-10 space-y-7 border-b lg:border-b-0 lg:border-r border-[#2B2F36]">
          <div>
            <p className="text-xs font-medium text-[#C7F36B] tracking-wide mb-2">
              Illustrative Earnings Estimator
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-balance text-white">
              An empty parking space is an opportunity.
            </h2>
            <p className="mt-3 text-[15px] text-[#B3B8C0] leading-relaxed max-w-xl">
              When you drive to work or travel out of town, your bay sits idle for 8 to 10 hours a day. Set your own schedule and hourly rate—adjust the assumptions below to model potential monthly payouts.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
            {/* Hourly Rate */}
            <div className="space-y-2.5">
              <div className="flex items-baseline justify-between">
                <label
                  htmlFor="calc-hourly"
                  className="text-sm font-medium text-[#D6D9DE]"
                >
                  Hourly parking price
                </label>
                <span className="font-mono text-base font-semibold text-[#C7F36B] tabular-nums">
                  {formatInr(hourlyRate)}/hr
                </span>
              </div>
              <input
                id="calc-hourly"
                type="range"
                min={15}
                max={100}
                step={5}
                value={hourlyRate}
                onChange={(e) => setHourlyRate(Number(e.target.value))}
                className="pm-range w-full"
              />
              <div className="flex justify-between text-[11px] text-[#8E949E] font-mono tabular-nums">
                <span>₹15</span>
                <span>₹50</span>
                <span>₹100</span>
              </div>
            </div>

            {/* Hours per Day */}
            <div className="space-y-2.5">
              <div className="flex items-baseline justify-between">
                <label
                  htmlFor="calc-hours"
                  className="text-sm font-medium text-[#D6D9DE]"
                >
                  Available hours / day
                </label>
                <span className="font-mono text-base font-semibold text-white tabular-nums">
                  {hoursPerDay} hrs
                </span>
              </div>
              <input
                id="calc-hours"
                type="range"
                min={2}
                max={16}
                step={1}
                value={hoursPerDay}
                onChange={(e) => setHoursPerDay(Number(e.target.value))}
                className="pm-range w-full"
              />
              <div className="flex justify-between text-[11px] text-[#8E949E] font-mono tabular-nums">
                <span>2 hrs</span>
                <span>8 hrs</span>
                <span>16 hrs</span>
              </div>
            </div>

            {/* Days per Month */}
            <div className="space-y-2.5">
              <div className="flex items-baseline justify-between">
                <label
                  htmlFor="calc-days"
                  className="text-sm font-medium text-[#D6D9DE]"
                >
                  Days available / month
                </label>
                <span className="font-mono text-base font-semibold text-white tabular-nums">
                  {daysPerMonth} days
                </span>
              </div>
              <input
                id="calc-days"
                type="range"
                min={5}
                max={30}
                step={1}
                value={daysPerMonth}
                onChange={(e) => setDaysPerMonth(Number(e.target.value))}
                className="pm-range w-full"
              />
              <div className="flex justify-between text-[11px] text-[#8E949E] font-mono tabular-nums">
                <span>5 days</span>
                <span>22 weekdays</span>
                <span>30 days</span>
              </div>
            </div>

            {/* Occupancy Percentage */}
            <div className="space-y-2.5">
              <div className="flex items-baseline justify-between">
                <label
                  htmlFor="calc-occ"
                  className="text-sm font-medium text-[#D6D9DE]"
                >
                  Expected occupancy
                </label>
                <span className="font-mono text-base font-semibold text-white tabular-nums">
                  {occupancyPct}%
                </span>
              </div>
              <input
                id="calc-occ"
                type="range"
                min={20}
                max={95}
                step={5}
                value={occupancyPct}
                onChange={(e) => setOccupancyPct(Number(e.target.value))}
                className="pm-range w-full"
              />
              <div className="flex justify-between text-[11px] text-[#8E949E] font-mono tabular-nums">
                <span>20% low</span>
                <span>60% typical</span>
                <span>95% peak</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Dynamic Breakdown Output */}
        <div className="lg:col-span-5 p-6 sm:p-10 bg-[#1E2126] flex flex-col justify-between">
          <div>
            <p className="text-xs font-medium text-[#9EA4AE] mb-2">
              Estimated Owner Earnings (Monthly)
            </p>
            <div className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#C7F36B] tabular-nums">
              {formatInr(ownerEarnings)}
              <span className="text-base font-normal text-[#9EA4AE] ml-1.5">
                / month
              </span>
            </div>
            <p className="mt-2 text-xs text-[#9EA4AE] tabular-nums">
              Based on ~{occupiedHours} booked hours out of {totalBookableHours} listed hours
            </p>

            <div className="mt-8 pt-6 border-t border-[#2E333B] space-y-3.5 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-[#B3B8C0]">Estimated gross monthly bookings</span>
                <span className="font-mono font-medium text-white tabular-nums">
                  {formatInr(grossMonthly)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#B3B8C0]">Platform commission (15%)</span>
                <span className="font-mono font-medium text-[#B3B8C0] tabular-nums">
                  − {formatInr(platformCommission)}
                </span>
              </div>
              <div className="pt-3.5 border-t border-[#2E333B] flex items-center justify-between">
                <span className="font-medium text-white">Estimated owner payout</span>
                <span className="font-mono text-base font-semibold text-[#C7F36B] tabular-nums">
                  {formatInr(ownerEarnings)}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-8 space-y-3">
            <button
              type="button"
              onClick={() => onStartListing(hourlyRate)}
              className="cursor-pointer w-full py-3.5 px-5 bg-[#C7F36B] hover:bg-[#B8E857] text-[#17191C] font-semibold text-[15px] rounded-lg transition-colors duration-150 inline-flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <span>Start Listing Your Space</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <p className="text-[11px] text-[#8E949E] leading-relaxed">
              Illustrative estimate only. Actual earnings depend on local Chennai demand, pricing, building rules, and space availability.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
