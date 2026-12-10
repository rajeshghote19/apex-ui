// Minimal inline icon set (no icon package dependency) — stroke-based,
// sized via className so they inherit text color/size from their container.
type IconProps = { className?: string };

export function DocumentIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 2.5H6a1.5 1.5 0 0 0-1.5 1.5v16A1.5 1.5 0 0 0 6 21.5h12a1.5 1.5 0 0 0 1.5-1.5V8.5L13.5 2.5H9Z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M13 2.5V8h5.5" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M8 13h8M8 16.5h8M8 9.5h2" />
    </svg>
  );
}

export function ShieldCheckIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 2.75 4.5 5.75v6c0 5 3.3 8 7.5 9.5 4.2-1.5 7.5-4.5 7.5-9.5v-6L12 2.75Z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.25l2.25 2.25 4-4.25" />
    </svg>
  );
}

export function SparklesIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9.5 3 11 7l4 1.5L11 10l-1.5 4L8 10 4 8.5 8 7l1.5-4Z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M17.5 13 18.5 15.75 21 16.75 18.5 17.75 17.5 20.5 16.5 17.75 14 16.75 16.5 15.75 17.5 13Z" />
    </svg>
  );
}

export function UploadIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 15.5V4.5M8 8.5 12 4.5l4 4" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 15.5v3a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-3" />
    </svg>
  );
}

export function DownloadIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v11M8 12l4 4 4-4" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 16.5v3a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-3" />
    </svg>
  );
}

export function ClipboardListIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className={className}>
      <rect x="5" y="4" width="14" height="17" rx="2" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 2.5h6a1 1 0 0 1 1 1V5H8V3.5a1 1 0 0 1 1-1Z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M8.5 11h7M8.5 14.5h7M8.5 18h4.5" />
    </svg>
  );
}

export function ChevronDownIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 9l6 6 6-6" />
    </svg>
  );
}

export function LinkIcon({ className = "h-3.5 w-3.5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9.5 14.5l5-5M9 8.5 7 10.5a3 3 0 0 0 4.24 4.24l2-2M15 15.5l2-2a3 3 0 0 0-4.24-4.24l-2 2" />
    </svg>
  );
}

export function ChatBubbleIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 5.5h16v10.5H9.5L5.5 19.5v-3.5H4V5.5Z" />
    </svg>
  );
}

export function SendIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12 20 4.5 13 19l-2-6-6.5-1Z" />
    </svg>
  );
}

export function PresentationIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className={className}>
      <rect x="3.5" y="4" width="17" height="11" rx="1.5" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v5M8.5 20h7" />
    </svg>
  );
}
