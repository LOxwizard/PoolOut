import { useState } from 'react';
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
import { useCurrentUser } from '@/features/profile/profileApi';
import { UpdateCard } from '@/features/updates/UpdateCard';
import { UpdateComposerForm } from '@/features/updates/UpdateComposerForm';
import {
  useDeleteUpdate,
  useSessionUpdates,
} from '@/features/updates/updateApi';
import type { SessionDto } from '@/types/session';
import type { UpdateDto } from '@/types/update';

export interface SessionUpdatesSectionProps {
  session: SessionDto;
}

function ClerkSessionUpdatesInner({ session }: SessionUpdatesSectionProps) {
  const { data: currentUser } = useCurrentUser();
  const deleteUpdate = useDeleteUpdate();
  const [page, setPage] = useState(1);
  const { data, isPending, isError, error, refetch } = useSessionUpdates(
    session.id,
    page,
    10
  );

  const isLead = Boolean(currentUser && currentUser.id === session.lead.id);
  const canPost = isLead && session.status !== 'closed';
  const totalPages = data
    ? Math.max(1, Math.ceil(data.meta.total / data.meta.limit))
    : 1;

  return (
    <section className="space-y-4">
      <div className="space-y-1">
        <h2 className="text-lg font-semibold tracking-tight">
          Progress Updates
        </h2>
        <p className="text-muted-foreground text-xs">
          Chronological build log from the Project Lead.
        </p>
      </div>

      {canPost && <UpdateComposerForm fixedSessionId={session.id} />}

      <SessionUpdatesList
        updates={data?.items}
        metaPage={data?.meta.page}
        metaTotal={data?.meta.total}
        totalPages={totalPages}
        isPending={isPending}
        isError={isError}
        error={error}
        currentUserId={currentUser?.id}
        isDeleting={deleteUpdate.isPending}
        onDelete={(updateId) => deleteUpdate.mutate(updateId)}
        onRetry={() => {
          void refetch();
        }}
        onPageChange={setPage}
      />
    </section>
  );
}

function PublicSessionUpdatesInner({ session }: SessionUpdatesSectionProps) {
  const [page, setPage] = useState(1);
  const { data, isPending, isError, error, refetch } = useSessionUpdates(
    session.id,
    page,
    10
  );
  const totalPages = data
    ? Math.max(1, Math.ceil(data.meta.total / data.meta.limit))
    : 1;

  return (
    <section className="space-y-4">
      <div className="space-y-1">
        <h2 className="text-lg font-semibold tracking-tight">
          Progress Updates
        </h2>
        <p className="text-muted-foreground text-xs">
          Chronological build log from the Project Lead.
        </p>
      </div>

      <SessionUpdatesList
        updates={data?.items}
        metaPage={data?.meta.page}
        metaTotal={data?.meta.total}
        totalPages={totalPages}
        isPending={isPending}
        isError={isError}
        error={error}
        onRetry={() => {
          void refetch();
        }}
        onPageChange={setPage}
      />
    </section>
  );
}

function SessionUpdatesList({
  updates,
  metaPage,
  metaTotal,
  totalPages,
  isPending,
  isError,
  error,
  currentUserId,
  isDeleting = false,
  onDelete,
  onRetry,
  onPageChange,
}: {
  updates: UpdateDto[] | undefined;
  metaPage?: number;
  metaTotal?: number;
  totalPages: number;
  isPending: boolean;
  isError: boolean;
  error: unknown;
  currentUserId?: string;
  isDeleting?: boolean;
  onDelete?: (updateId: string) => void;
  onRetry: () => void;
  onPageChange: (nextPage: number) => void;
}) {
  if (isPending) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  if (isError || !updates) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Unable to load updates</CardTitle>
          <CardDescription>
            {error instanceof Error ? error.message : 'Unexpected error'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="outline" size="sm" onClick={onRetry}>
            Retry
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (updates.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">No updates logged yet</CardTitle>
          <CardDescription>
            Progress updates posted by the Project Lead will appear here.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {updates.map((update) => (
        <UpdateCard
          key={update.id}
          update={update}
          showSessionContext={false}
          canDelete={Boolean(currentUserId && currentUserId === update.author.id)}
          isDeleting={isDeleting}
          onDelete={onDelete}
        />
      ))}

      {totalPages > 1 && metaPage !== undefined && metaTotal !== undefined && (
        <div className="flex items-center justify-between border-t pt-4 text-sm">
          <span className="text-muted-foreground">
            Page {metaPage} of {totalPages} ({metaTotal} updates)
          </span>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={metaPage <= 1}
              onClick={() => onPageChange(Math.max(1, metaPage - 1))}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={metaPage >= totalPages}
              onClick={() => onPageChange(metaPage + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

export function SessionUpdatesSection({ session }: SessionUpdatesSectionProps) {
  if (hasClerkPublishableKey()) {
    return <ClerkSessionUpdatesInner session={session} />;
  }

  return <PublicSessionUpdatesInner session={session} />;
}
