interface Props {
  variant?: 'full' | 'compact';
  className?: string;
}

export default function PBLogo({ className = '' }: Props) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src="/logo.png" alt="PB Finanses" className={className} />
  );
}
