interface GenomeMarkProps {
  className?: string;
}

export function GenomeMark({ className = 'w-5 h-5' }: GenomeMarkProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M5 4.5H19M5 19.5H19"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <path
        d="M7.5 4.5V19.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <path
        d="M12 4.5V19.5"
        stroke="#0F5C5C"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <path
        d="M16.5 4.5V19.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <path
        d="M7.5 9H12M12 15H16.5"
        stroke="#0F5C5C"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
