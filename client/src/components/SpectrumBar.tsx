interface SpectrumBarProps {
  className?: string;
}

export function SpectrumBar({ className = 'h-1.5' }: SpectrumBarProps) {
  return <div className={`spectrum-bar w-full ${className}`} aria-hidden="true" />;
}
