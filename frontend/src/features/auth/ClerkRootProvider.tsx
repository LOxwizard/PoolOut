import { ClerkProvider } from '@clerk/clerk-react';
import type { ReactNode } from 'react';
import { getClerkPublishableKey } from '@/features/auth/clerkConfig';

export interface ClerkRootProviderProps {
  children: ReactNode;
}

export function ClerkRootProvider({ children }: ClerkRootProviderProps) {
  const publishableKey = getClerkPublishableKey();

  if (!publishableKey) {
    return <>{children}</>;
  }

  return (
    <ClerkProvider
      publishableKey={publishableKey}
      signInUrl="/sign-in"
      signUpUrl="/sign-up"
      afterSignOutUrl="/"
    >
      {children}
    </ClerkProvider>
  );
}
