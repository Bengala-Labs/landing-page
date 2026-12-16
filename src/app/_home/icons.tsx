// Lucide icons (1.5px stroke, currentColor), inlined so the page ships no icon library.
type P = { className?: string };
const base = { width: 24, height: 24, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

export const CheckIcon = ({ className = "icon" }: P) => (
  <svg {...base} aria-hidden="true" className={className}><path d="M20 6 9 17l-5-5" /></svg>
);
export const PlayIcon = ({ className = "icon" }: P) => (
  <svg {...base} aria-hidden="true" className={className}><polygon points="6 3 20 12 6 21 6 3" /></svg>
);
export const CloseIcon = ({ className = "icon" }: P) => (
  <svg {...base} aria-hidden="true" className={className}><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
);
export const PlusIcon = ({ className = "icon" }: P) => (
  <svg {...base} aria-hidden="true" className={className}><path d="M5 12h14" /><path d="M12 5v14" /></svg>
);
