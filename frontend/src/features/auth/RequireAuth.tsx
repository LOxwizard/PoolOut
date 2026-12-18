import { useAuth } from '@clerk/clerk-react';
import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { hasClerkPublishableKey } from '@/features/auth/clerkConfig';

export interface RequireAuthProps {
  children: ReactNode;
}

function ClerkAuthGuard({ children }: RequireAuthProps) {
  const { isLoaded, isSignedIn } = useAuth();
  const location = useLocation();

  if (!isLoaded) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  if (!isSignedIn) {
    return <Navigate to="/sign-in" replace state={{ from: location }} />;
  }

  return <>{children}</>;
}

export function RequireAuth({ children }: RequireAuthProps) {
  if (!hasClerkPublishableKey()) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Authentication Not Configured</CardTitle>
          <CardDescription>
            <code>VITE_CLERK_PUBLISHABLE_KEY</code> is not set in{' '}
            <code>frontend/.env</code>.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-muted-foreground text-sm">
          Add your Clerk publishable key to <code>frontend/.env</code> and
          restart Vite to access protected profile routes.
        </CardContent>
      </Card>
    );
  }

  return <ClerkAuthGuard>{children}</ClerkAuthGuard>;
}
