// Utility hook to handle hydration mismatches
'use client';

import { useEffect, useState } from 'react';

/**
 * Custom hook to handle client-side hydration
 * Prevents hydration mismatches by ensuring components only render
 * client-side content after hydration is complete
 */
export function useHydration() {
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    setIsHydrated(true);
  }, []);

  return isHydrated;
}

/**
 * Component wrapper that prevents hydration mismatches
 * Shows loading state during hydration, then renders children
 */
interface HydrationWrapperProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export function HydrationWrapper({ children, fallback }: HydrationWrapperProps) {
  const isHydrated = useHydration();

  if (!isHydrated) {
    return fallback || (
      <div className="max-w-md mx-auto card-brand rounded-lg shadow-xl p-8">
        <div className="text-center">
          <div className="flex justify-center mb-4">
            <img 
              src="/images/logo.png" 
              alt="Menu Makers Logo" 
              className="h-16 w-auto opacity-75"
            />
          </div>
          <div className="animate-pulse">
            <div className="h-4 bg-teal-200 rounded w-3/4 mx-auto mb-2"></div>
            <div className="h-3 bg-teal-100 rounded w-1/2 mx-auto"></div>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
