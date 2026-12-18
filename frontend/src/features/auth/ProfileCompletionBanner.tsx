import { useAuth } from '@clerk/clerk-react';
import { ArrowRight, Sparkles, X } from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { hasClerkPublishableKey } from '@/features/auth/clerkConfig';
import { useCurrentUser } from '@/features/profile/profileApi';

function SignedInProfileBanner() {
  const { isLoaded, isSignedIn } = useAuth();
  const { pathname } = useLocation();
  const [dismissed, setDismissed] = useState(false);

  const shouldCheck =
    isLoaded && Boolean(isSignedIn) && pathname !== '/profile' && !dismissed;
  const { data: currentUser } = useCurrentUser(shouldCheck);

  if (!shouldCheck || !currentUser || currentUser.profileCompleted) {
    return null;
  }

  return (
    <div className="border-border bg-card mb-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border px-4 py-3">
      <div className="flex items-center gap-2.5 text-sm">
        <Sparkles className="text-primary size-4 shrink-0" />
        <span>
          Complete your student profile (college, branch, and skills) so
          project leads know how you can contribute.
        </span>
      </div>

      <div className="flex items-center gap-2">
        <Button asChild size="sm" variant="secondary">
          <Link to="/profile">
            Complete profile
            <ArrowRight className="size-3.5" />
          </Link>
        </Button>
        <Button
          type="button"
          size="icon"
          variant="ghost"
          aria-label="Dismiss profile completion banner"
          onClick={() => setDismissed(true)}
        >
          <X className="size-4" />
        </Button>
      </div>
    </div>
  );
}

export function ProfileCompletionBanner() {
  if (!hasClerkPublishableKey()) {
    return null;
  }

  return <SignedInProfileBanner />;
}
