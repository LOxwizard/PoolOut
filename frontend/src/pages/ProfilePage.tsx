import { ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { ProfileForm } from '@/features/profile/ProfileForm';
import { useCurrentUser } from '@/features/profile/profileApi';

export function ProfilePage() {
  const { data: user, isPending, isError, error, refetch } = useCurrentUser();

  if (isPending) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (isError || !user) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Unable to load profile</CardTitle>
          <CardDescription>
            {error instanceof Error
              ? error.message
              : 'Could not sync your student profile from the backend.'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              void refetch();
            }}
          >
            Try again
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Your Profile
          </h1>
          <p className="text-muted-foreground text-sm">
            {user.email || 'Signed in with Clerk'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant={user.profileCompleted ? 'default' : 'outline'}>
            {user.profileCompleted ? 'Profile complete' : 'Profile incomplete'}
          </Badge>
          <Button asChild variant="outline" size="sm">
            <Link to={`/users/${user.id}`}>
              View public profile
              <ExternalLink className="size-3.5" />
            </Link>
          </Button>
        </div>
      </div>

      <ProfileForm user={user} />
    </div>
  );
}
