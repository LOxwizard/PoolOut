import { Link, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { MessageStudentButton } from '@/features/chat/OpenChatActions';
import { ConnectButton } from '@/features/connections/ConnectButton';
import { PublicProfileCard } from '@/features/profile/PublicProfileCard';
import { usePublicUser } from '@/features/profile/profileApi';

export function PublicProfilePage() {
  const { id } = useParams<{ id: string }>();
  const { data: profile, isPending, isError, error } = usePublicUser(id);

  if (isPending) {
    return <Skeleton className="h-64 w-full" />;
  }

  if (isError || !profile) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Student Profile Not Found</CardTitle>
          <CardDescription>
            {error instanceof Error
              ? error.message
              : 'The requested student profile could not be loaded.'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild variant="outline" size="sm">
            <Link to="/">Back to overview</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="flex flex-wrap justify-end gap-2">
        <ConnectButton targetUserId={profile.id} />
        <MessageStudentButton recipientId={profile.id} />
      </div>
      <PublicProfileCard profile={profile} />
    </div>
  );
}
