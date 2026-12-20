export function BkashLogo({ className = 'h-6 w-auto' }: { className?: string }) {
  return (
    <img
      src="/images/payments/bkash.png"
      alt="bKash"
      className={`object-contain ${className}`}
    />
  );
}

export function NagadLogo({ className = 'h-6 w-auto' }: { className?: string }) {
  return (
    <img
      src="/images/payments/nagad.png"
      alt="Nagad"
      className={`object-contain ${className}`}
    />
  );
}

export function RocketLogo({ className = 'h-6 w-auto' }: { className?: string }) {
  return (
    <img
      src="/images/payments/rocket.png"
      alt="Rocket"
      className={`object-contain ${className}`}
    />
  );
}
