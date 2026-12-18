import { useAuth } from "@clerk/react";
import { CheckCircle2 } from 'lucide-react';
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
import { hasClerkPublishableKey } from '@/features/auth/clerkConfig';
import { ApplyCollaborationForm } from '@/features/collaborations/ApplyCollaborationForm';
import { CollaborationRequestCard } from '@/features/collaborations/CollaborationRequestCard';
import {
  useIncomingCollaborations,
  useOutgoingCollaborations,
  useRespondCollaboration,
} from '@/features/collaborations/collaborationApi';
import { useCurrentUser } from '@/features/profile/profileApi';
import type { SessionDto } from '@/types/session';

export interface SessionRequestsSectionProps {
  session: SessionDto;
}

function LeadSessionRequests({ session }: SessionRequestsSectionProps) {
  const { data: requests, isPending, isError, error, refetch } =
    useIncomingCollaborations({ sessionId: session.id });
  const respond = useRespondCollaboration();

  return (
    <section className="space-y-4">
      <div className="space-y-1">
        <h2 className="text-lg font-semibold tracking-tight">
          Collaboration Requests
        </h2>
        <p className="text-muted-foreground text-xs">
          Review builders requesting to join your pool.
        </p>
      </div>

      {respond.isError && (
        <p className="text-destructive text-sm">
          {respond.error instanceof Error
            ? respond.error.message
            : 'Failed to update request'}
        </p>
      )}

      {isPending ? (
        <Skeleton className="h-32 w-full" />
      ) : isError || !requests ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Unable to load incoming requests
            </CardTitle>
            <CardDescription>
              {error instanceof Error ? error.message : 'Unexpected error'}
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
              Retry
            </Button>
          </CardContent>
        </Card>
      ) : requests.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">No requests yet</CardTitle>
            <CardDescription>
              Builders interested in joining this pool will appear here.
            </CardDescription>
          </CardHeader>
        </Card>
      ) : (
        <div className="space-y-3">
          {requests.map((reqItem) => (
            <CollaborationRequestCard
              key={reqItem.id}
              request={reqItem}
              mode="incoming"
              showSessionLink={false}
              isUpdating={respond.isPending}
              onRespond={(requestId, status) =>
                respond.mutate({ requestId, status })
              }
            />
          ))}
        </div>
      )}
    </section>
  );
}

function ApplicantSessionRequest({
  session,
  currentUserId,
}: {
  session: SessionDto;
  currentUserId: string;
}) {
  const isCollaborator = session.collaborators.some(
    (member) => member.id === currentUserId
  );
  const { data: outgoing, isPending } = useOutgoingCollaborations();

  if (isCollaborator) {
    return (
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-3">
          <div className="space-y-1">
            <CardTitle className="flex items-center gap-2 text-base">
              <CheckCircle2 className="size-4 text-emerald-400" />
              You are a collaborator
            </CardTitle>
            <CardDescription>
              You have joined this project pool.
            </CardDescription>
          </div>
          <Badge variant="default">Joined</Badge>
        </CardHeader>
      </Card>
    );
  }

  if (isPending) {
    return <Skeleton className="h-44 w-full" />;
  }

  const latestRequest = (outgoing ?? []).find(
    (reqItem) => reqItem.session.id === session.id
  );

  if (latestRequest && latestRequest.status === 'pending') {
    return (
      <section className="space-y-3">
        <h2 className="text-lg font-semibold tracking-tight">
          Your Join Request
        </h2>
        <CollaborationRequestCard
          request={latestRequest}
          mode="outgoing"
          showSessionLink={false}
        />
      </section>
    );
  }

  if (session.status === 'closed') {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Pool Completed</CardTitle>
          <CardDescription>
            This project pool is completed and no longer accepting new join
            requests.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {latestRequest && latestRequest.status === 'declined' && (
        <CollaborationRequestCard
          request={latestRequest}
          mode="outgoing"
          showSessionLink={false}
        />
      )}
      <ApplyCollaborationForm
        sessionId={session.id}
        neededRoles={session.neededRoles}
      />
    </div>
  );
}

function ClerkSessionRequestsInner({ session }: SessionRequestsSectionProps) {
  const { isLoaded, isSignedIn } = useAuth();
  const { data: currentUser } = useCurrentUser();

  if (!isLoaded) {
    return <Skeleton className="h-32 w-full" />;
  }

  if (!isSignedIn || !currentUser) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Want to collaborate?</CardTitle>
          <CardDescription>
            Sign in to send a collaboration request to {session.lead.name}.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild size="sm">
            <Link to="/sign-in">Sign in to apply</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (currentUser.id === session.lead.id) {
    return <LeadSessionRequests session={session} />;
  }

  return (
    <ApplicantSessionRequest
      session={session}
      currentUserId={currentUser.id}
    />
  );
}

export function SessionRequestsSection({ session }: SessionRequestsSectionProps) {
  if (!hasClerkPublishableKey()) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Collaboration Requests</CardTitle>
          <CardDescription>
            Configure Clerk authentication in <code>frontend/.env</code> to
            send or review join requests.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return <ClerkSessionRequestsInner session={session} />;
}
