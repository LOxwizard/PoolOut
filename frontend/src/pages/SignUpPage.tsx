import { SignUp } from '@clerk/clerk-react';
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
    <div className="flex justify-center py-8">
      <SignUp routing="path" path="/sign-up" signInUrl="/sign-in" />
    </div>
  );
}
