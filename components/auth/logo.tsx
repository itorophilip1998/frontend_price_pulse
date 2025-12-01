'use client';

import Link from 'next/link';
import Image from 'next/image';

export function Logo({ className = '' }: { className?: string }) {
  return (
    <Link href="/" className={`flex items-center justify-center ${className}`}>
      <Image
        src="/applogo.png"
        alt="PricePulse AI"
        width={180}
        height={60}
        className="h-12 w-auto object-contain"
        priority
      />
    </Link>
  );
}

