import { ArrowLeft, CheckCircle2, Pencil, Trash2, Users } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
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
import { SessionRequestsSection } from '@/features/collaborations/SessionRequestsSection';
import { ConnectButton } from '@/features/connections/ConnectButton';
import { useCurrentUser } from '@/features/profile/profileApi';
import { SessionForm } from '@/features/sessions/SessionForm';
import { SessionStatusBadge } from '@/features/sessions/SessionStatusBadge';
import {
  useDeleteSession,
  useSessionDetail,
  useUpdateSession,
} from '@/features/sessions/sessionApi';
import type { SessionFormValues } from '@/features/sessions/sessionSchema';
import { SessionUpdatesSection } from '@/features/updates/SessionUpdatesSection';
import type { SessionDto, SessionStatus } from '@/types/session';

function LeadControlsSection({
  session,
  onStartEdit,
}: {
  session: SessionDto;
  onStartEdit: () => void;
}) {
  const navigate = useNavigate();
  const { data: currentUser } = useCurrentUser();
  const updateSession = useUpdateSession(session.id);
  const deleteSession = useDeleteSession();

  const [confirmDelete, setConfirmDelete] = useState(false);
  const [completedPromptDismissed, setCompletedPromptDismissed] =
    useState(false);
  const [justCompleted, setJustCompleted] = useState(false);

  const isLead = Boolean(currentUser && currentUser.id === session.lead.id);

  if (!isLead) {
    return null;
  }

  const updateStatus = (nextStatus: SessionStatus) => {
    updateSession.mutate(
      { status: nextStatus },
      {
        onSuccess: (updated) => {
          if (updated.status === 'closed') {
            setJustCompleted(true);
            setCompletedPromptDismissed(false);
          } else {
            setJustCompleted(false);
          }
        },
      }
    );
  };

  const handleDeletePool = () => {
    deleteSession.mutate(session.id, {
      onSuccess: () => {
        void navigate('/pools');
      },
    });
  };

  const showCompletedPrompt =
    (session.status === 'closed' || justCompleted) &&
    !completedPromptDismissed &&
    !confirmDelete;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onStartEdit}
          disabled={updateSession.isPending || deleteSession.isPending}
        >
          <Pencil className="size-3.5" />
          Edit pool
        </Button>

        {session.status !== 'in-progress' && (
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={updateSession.isPending || deleteSession.isPending}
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
            disabled={updateSession.isPending || deleteSession.isPending}
            onClick={() => updateStatus('open')}
          >
            Reopen Pool
          </Button>
        ) : (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={updateSession.isPending || deleteSession.isPending}
            onClick={() => updateStatus('closed')}
          >
            Complete Pool
          </Button>
        )}

        <Button
          type="button"
          variant="destructive"
          size="sm"
          disabled={updateSession.isPending || deleteSession.isPending}
          onClick={() => setConfirmDelete((prev) => !prev)}
        >
          <Trash2 className="size-3.5" />
          Delete Pool
        </Button>

        {(updateSession.isError || deleteSession.isError) && (
          <span className="text-destructive text-xs">
            {updateSession.error instanceof Error
              ? updateSession.error.message
              : deleteSession.error instanceof Error
                ? deleteSession.error.message
                : 'Action failed'}
          </span>
        )}
      </div>

      {confirmDelete && (
        <Card className="border-destructive/40 bg-destructive/5">
          <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4 text-sm">
            <div>
              <p className="font-medium">Delete this pool totally?</p>
              <p className="text-muted-foreground text-xs">
                This permanently removes the pool, its build updates, join
                requests, and pool chat room for everyone.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant="destructive"
                disabled={deleteSession.isPending}
                onClick={handleDeletePool}
              >
                {deleteSession.isPending ? 'Deleting...' : 'Delete Pool Totally'}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={deleteSession.isPending}
                onClick={() => setConfirmDelete(false)}
              >
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {showCompletedPrompt && (
        <Card className="border-amber-500/30 bg-amber-500/5">
          <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4 text-sm">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-400" />
              <div>
                <p className="font-medium">
                  This pool is completed—keep it or delete it?
                </p>
                <p className="text-muted-foreground text-xs">
                  Keep it on PoolOut as part of your finished work showcase, or
                  delete it permanently.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant="secondary"
                disabled={deleteSession.isPending}
                onClick={() => setCompletedPromptDismissed(true)}
              >
                Keep Pool
              </Button>
              <Button
                type="button"
                size="sm"
                variant="destructive"
                disabled={deleteSession.isPending}
                onClick={handleDeletePool}
              >
                {deleteSession.isPending ? 'Deleting...' : 'Delete Pool'}
              </Button>
            </div>
          </CardContent>
        </Card>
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
            <CardTitle>Pool Not Found</CardTitle>
            <CardDescription>
              {error instanceof Error
                ? error.message
                : 'The requested project pool could not be loaded.'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild variant="outline" size="sm">
              <Link to="/pools">Back to pools</Link>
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
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button asChild variant="ghost" size="sm">
            <Link to="/pools">
              <ArrowLeft className="size-4" />
              All pools
            </Link>
          </Button>

          <div className="flex flex-wrap items-center gap-2">
            <ConnectButton targetUserId={session.lead.id} />
            <SessionChatButton session={session} />
          </div>
        </div>

        {clerkConfigured && (
          <LeadControlsSection
            session={session}
            onStartEdit={() => setIsEditing(true)}
          />
        )}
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
              Pool Lead:{' '}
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
