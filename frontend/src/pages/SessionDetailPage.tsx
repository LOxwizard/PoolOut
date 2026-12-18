import { ArrowLeft, Pencil, Users } from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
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
import { SessionChatButton } from '@/features/chat/OpenChatActions';
import { ConnectButton } from '@/features/connections/ConnectButton';
import { SessionRequestsSection } from '@/features/collaborations/SessionRequestsSection';
import { useCurrentUser } from '@/features/profile/profileApi';
import { SessionForm } from '@/features/sessions/SessionForm';
import { SessionStatusBadge } from '@/features/sessions/SessionStatusBadge';
import {
  useSessionDetail,
  useUpdateSession,
} from '@/features/sessions/sessionApi';
import type { SessionFormValues } from '@/features/sessions/sessionSchema';
import { SessionUpdatesSection } from '@/features/updates/SessionUpdatesSection';
import type { SessionDto, SessionStatus } from '@/types/session';

function LeadControls({
  session,
  onStartEdit,
}: {
  session: SessionDto;
  onStartEdit: () => void;
}) {
  const { data: currentUser } = useCurrentUser();
  const updateSession = useUpdateSession(session.id);

  if (!currentUser || currentUser.id !== session.lead.id) {
    return null;
  }

  const updateStatus = (nextStatus: SessionStatus) => {
    updateSession.mutate({ status: nextStatus });
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onStartEdit}
        disabled={updateSession.isPending}
      >
        <Pencil className="size-3.5" />
        Edit session
      </Button>

      {session.status !== 'in-progress' && (
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={updateSession.isPending}
          onClick={() => updateStatus('in-progress')}
        >
          Mark In Progress
        </Button>
      )}

      {session.status === 'closed' ? (
        <Button
          type="button"
          variant="default"
          size="sm"
          disabled={updateSession.isPending}
          onClick={() => updateStatus('open')}
        >
          Reopen Session
        </Button>
      ) : (
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={updateSession.isPending}
          onClick={() => updateStatus('closed')}
        >
          Close Session
        </Button>
      )}

      {updateSession.isError && (
        <span className="text-destructive text-xs">
          {updateSession.error instanceof Error
            ? updateSession.error.message
            : 'Failed to update status'}
        </span>
      )}
    </div>
  );
}

function LeadEditSessionSection({
  session,
  onDone,
}: {
  session: SessionDto;
  onDone: () => void;
}) {
  const updateSession = useUpdateSession(session.id);

  const handleSubmit = (values: SessionFormValues) => {
    updateSession.mutate(values, {
      onSuccess: () => {
        onDone();
      },
    });
  };

  return (
    <SessionForm
      mode="edit"
      initialValues={{
        title: session.title,
        summary: session.summary,
        description: session.description,
        techStack: session.techStack,
        neededRoles: session.neededRoles,
        neededSkills: session.neededSkills,
        status: session.status,
      }}
      isSubmitting={updateSession.isPending}
      errorMessage={
        updateSession.isError
          ? updateSession.error instanceof Error
            ? updateSession.error.message
            : 'Failed to save changes'
          : null
      }
      onSubmit={handleSubmit}
      onCancel={onDone}
    />
  );
}

export function SessionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [isEditing, setIsEditing] = useState(false);
  const { data: session, isPending, isError, error } = useSessionDetail(id);
  const clerkConfigured = hasClerkPublishableKey();

  if (isPending) {
    return (
      <div className="mx-auto max-w-4xl space-y-6">
        <Skeleton className="h-8 w-36" />
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  if (isError || !session) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>Session Not Found</CardTitle>
            <CardDescription>
              {error instanceof Error
                ? error.message
                : 'The requested project session could not be loaded.'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild variant="outline" size="sm">
              <Link to="/sessions">Back to sessions</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isEditing && clerkConfigured) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <LeadEditSessionSection
          session={session}
          onDone={() => setIsEditing(false)}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button asChild variant="ghost" size="sm">
          <Link to="/sessions">
            <ArrowLeft className="size-4" />
            All sessions
          </Link>
        </Button>

        <div className="flex flex-wrap items-center gap-2">
          <ConnectButton targetUserId={session.lead.id} />
          <SessionChatButton session={session} />
          {clerkConfigured && (
            <LeadControls
              session={session}
              onStartEdit={() => setIsEditing(true)}
            />
          )}
        </div>
      </div>

      <Card>
        <CardHeader className="space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1.5">
              <CardTitle className="text-2xl">{session.title}</CardTitle>
              <CardDescription className="text-base">
                {session.summary}
              </CardDescription>
            </div>
            <SessionStatusBadge status={session.status} />
          </div>

          <div className="text-muted-foreground flex flex-wrap items-center gap-4 text-xs">
            <span>
              Project Lead:{' '}
              <Link
                to={`/users/${session.lead.id}`}
                className="text-foreground font-medium hover:underline"
              >
                {session.lead.name}
              </Link>
              {session.lead.college ? ` (${session.lead.college})` : ''}
            </span>
            <span className="flex items-center gap-1">
              <Users className="size-3.5" />
              {session.collaboratorCount} collaborator
              {session.collaboratorCount === 1 ? '' : 's'}
            </span>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="space-y-2">
            <h2 className="text-muted-foreground text-xs font-medium tracking-wider uppercase">
              Problem & Vision
            </h2>
            <p className="text-sm leading-relaxed whitespace-pre-wrap">
              {session.description}
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-3">
            <div className="space-y-2">
              <h3 className="text-muted-foreground text-xs font-medium tracking-wider uppercase">
                Open Roles
              </h3>
              {session.neededRoles.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {session.neededRoles.map((role) => (
                    <Badge key={role} variant="outline">
                      {role}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground text-xs">None specified</p>
              )}
            </div>

            <div className="space-y-2">
              <h3 className="text-muted-foreground text-xs font-medium tracking-wider uppercase">
                Needed Skills
              </h3>
              {session.neededSkills.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {session.neededSkills.map((skill) => (
                    <Badge key={skill} variant="secondary">
                      {skill}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground text-xs">None specified</p>
              )}
            </div>

            <div className="space-y-2">
              <h3 className="text-muted-foreground text-xs font-medium tracking-wider uppercase">
                Tech Stack
              </h3>
              {session.techStack.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {session.techStack.map((tech) => (
                    <Badge key={tech} variant="secondary">
                      {tech}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground text-xs">None specified</p>
              )}
            </div>
          </div>

          <div className="border-border/60 space-y-2 border-t pt-5">
            <h3 className="text-muted-foreground text-xs font-medium tracking-wider uppercase">
              Collaborators
            </h3>
            {session.collaborators.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {session.collaborators.map((member) => (
                  <Button key={member.id} asChild variant="outline" size="sm">
                    <Link to={`/users/${member.id}`}>{member.name}</Link>
                  </Button>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-sm">
                No collaborators have joined yet.
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      <SessionRequestsSection session={session} />

      <SessionUpdatesSection session={session} />
    </div>
  );
}
