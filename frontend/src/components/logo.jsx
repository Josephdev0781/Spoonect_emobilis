export default function Logo({ size = 30 }) {
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} fill="none">
      <circle cx="26" cy="14" r="9" stroke="currentColor" strokeWidth="2.4" />
      <path d="M26 14L7 34" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="7" cy="34" r="3.4" fill="currentColor" />
      <circle cx="26" cy="14" r="3.2" fill="currentColor" />
    </svg>
  );
}