import { SignUp } from "@clerk/react";
import { PoolOutLogo } from '@/components/brand/PoolOutLogo';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { hasClerkPublishableKey } from '@/features/auth/clerkConfig';

export function SignUpPage() {
  if (!hasClerkPublishableKey()) {
    return (
      <div className="mx-auto max-w-md py-10">
        <Card>
          <CardHeader>
            <CardTitle>Sign Up Unavailable</CardTitle>
            <CardDescription>
              Clerk is not configured yet in this local workspace.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-muted-foreground text-sm">
            Set <code>VITE_CLERK_PUBLISHABLE_KEY</code> in{' '}
            <code>frontend/.env</code> and restart the dev server.
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-6 py-8">
      <div className="flex flex-col items-center gap-2 text-center">
        <PoolOutLogo size="lg" showWordmark />
        <p className="text-muted-foreground text-xs">
          Join PoolOut to launch pools, connect, and ship together.
        </p>
      </div>
      <SignUp routing="path" path="/sign-up" signInUrl="/sign-in" />
    </div>
  );
}
