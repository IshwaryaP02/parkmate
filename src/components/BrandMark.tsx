interface BrandMarkProps {
  inverted?: boolean;
}

export function BrandMark({ inverted = false }: BrandMarkProps) {
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <svg
        width="26"
        height="26"
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          width="28"
          height="28"
          rx="7"
          fill={inverted ? '#C7F36B' : '#17191C'}
        />
        {/* Geometric P + parking bay location frame */}
        <path
          d="M9.5 20V8.5H15.2C17.4 8.5 19 9.9 19 12.1C19 14.3 17.4 15.7 15.2 15.7H12.2V20H9.5Z"
          fill={inverted ? '#17191C' : '#F8F8F5'}
        />
        <rect
          x="12.2"
          y="10.9"
          width="2.8"
          height="2.4"
          rx="0.8"
          fill={inverted ? '#C7F36B' : '#17191C'}
        />
        <circle
          cx="18.5"
          cy="18.7"
          r="2.1"
          fill={inverted ? '#17191C' : '#C7F36B'}
        />
      </svg>
      <span
        className={`font-display text-[17px] font-bold tracking-[-0.03em] ${
          inverted ? 'text-[#F8F8F5]' : 'text-[#17191C]'
        }`}
      >
        PARKMATE
      </span>
    </span>
  );
}
