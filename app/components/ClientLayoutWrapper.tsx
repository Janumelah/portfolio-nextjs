'use client';

import { usePathname } from 'next/navigation';

export default function ClientLayoutWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  // Halaman yang tidak perlu dibungkus seluruhnya (hanya kontennya saja)
  const layoutWithHero = ['/contact', '/article'];
  const isFullPage = pathname === '/' || layoutWithHero.includes(pathname);

  if (isFullPage) {
    return <>{children}</>; // Jangan dibungkus
  }

  // Default: dibungkus
  return (
    <div className="px-6 md:px-12 lg:px-24 py-12 lg:py-20">
      <div className="max-w-5xl mx-auto bg-white/70 backdrop-blur-md rounded-3xl shadow-xl p-8 md:p-14 space-y-16">
        {children}
      </div>
    </div>
  );
}
