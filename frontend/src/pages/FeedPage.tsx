import { useAuth } from "@clerk/react";
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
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
import { useMySessions } from '@/features/sessions/sessionApi';
import { FeedFilters } from '@/features/updates/FeedFilters';
import { UpdateCard } from '@/features/updates/UpdateCard';
import { UpdateComposerForm } from '@/features/updates/UpdateComposerForm';
import {
  useDeleteUpdate,
  usePersonalizedFeed,
  useUpdatesFeed,
} from '@/features/updates/updateApi';

function ClerkFeedHeaderAction({
  isComposerOpen,
  onToggleComposer,
}: {
  isComposerOpen: boolean;
  onToggleComposer: () => void;
}) {
  const { isLoaded, isSignedIn } = useAuth();
  const { data: currentUser } = useCurrentUser();
  const { data: mySessions } = useMySessions(isLoaded && Boolean(isSignedIn));

  const leadableSessions = (mySessions ?? []).filter(
    (s) =>
      currentUser && s.lead.id === currentUser.id && s.status !== 'closed'
  );

  if (!isLoaded || !isSignedIn) {
    return (
      <Button asChild variant="outline" size="sm">
        <Link to="/sign-in">Sign in to post updates</Link>
      </Button>
    );
  }

  if (leadableSessions.length === 0) {
    return (
      <Button asChild size="sm">
        <Link to="/sessions/new">
          <Plus className="size-4" />
          Host a session to post
        </Link>
      </Button>
    );
  }

  return (
    <Button type="button" size="sm" onClick={onToggleComposer}>
      <Plus className="size-4" />
      {isComposerOpen ? 'Close composer' : 'Log update'}
    </Button>
  );
}

function ClerkFeedComposerAndList({
  isComposerOpen,
  onCloseComposer,
  page,
  searchQuery,
  tagFilter,
  onPageChange,
  onResetFilters,
}: {
  isComposerOpen: boolean;
  onCloseComposer: () => void;
  page: number;
  searchQuery: string;
  tagFilter: string;
  onPageChange: (nextPage: number) => void;
  onResetFilters: () => void;
}) {
  const { isLoaded, isSignedIn } = useAuth();
  const [feedTab, setFeedTab] = useState<'for-you' | 'all'>('for-you');
  const { data: currentUser } = useCurrentUser();
  const { data: mySessions } = useMySessions(isLoaded && Boolean(isSignedIn));
  const deleteUpdate = useDeleteUpdate();

  const canPersonalize = isLoaded && Boolean(isSignedIn);
  const activeTab = canPersonalize ? feedTab : 'all';

  const leadableSessions = (mySessions ?? []).filter(
    (s) =>
      currentUser && s.lead.id === currentUser.id && s.status !== 'closed'
  );

  const filterParams = {
    page,
    limit: 15,
    q: searchQuery.trim() || undefined,
    tag: tagFilter.trim() || undefined,
  };

  const personalizedQuery = usePersonalizedFeed(
    filterParams,
    activeTab === 'for-you'
  );
  const allUpdatesQuery = useUpdatesFeed(filterParams, activeTab === 'all');

  const activeQuery =
    activeTab === 'for-you' ? personalizedQuery : allUpdatesQuery;
  const { data, isPending, isError, error, refetch } = activeQuery;

  const totalPages = data
    ? Math.max(1, Math.ceil(data.meta.total / data.meta.limit))
    : 1;

  return (
    <div className="space-y-6">
      {canPersonalize && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3">
          <div className="flex items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant={activeTab === 'for-you' ? 'default' : 'outline'}
              onClick={() => {
                setFeedTab('for-you');
                onPageChange(1);
              }}
            >
              For You
            </Button>
            <Button
              type="button"
              size="sm"
              variant={activeTab === 'all' ? 'default' : 'outline'}
              onClick={() => {
                setFeedTab('all');
                onPageChange(1);
              }}
            >
              All Updates
            </Button>
          </div>
          <p className="text-muted-foreground text-xs">
            {activeTab === 'for-you'
              ? 'Ranked from your connections, sessions, and profile skills.'
              : 'Showing the latest public build updates across PoolOut.'}
          </p>
        </div>
      )}

      {isComposerOpen && leadableSessions.length > 0 && (
        <UpdateComposerForm
          availableSessions={leadableSessions}
          onCreated={onCloseComposer}
          onCancel={onCloseComposer}
        />
      )}

      <FeedResults
        items={data?.items}
        metaPage={data?.meta.page}
        metaTotal={data?.meta.total}
        totalPages={totalPages}
        isPending={isPending}
        isError={isError}
        error={error}
        currentUserId={currentUser?.id}
        isDeleting={deleteUpdate.isPending}
        isPersonalizedEmpty={activeTab === 'for-you'}
        onSwitchToAll={() => {
          setFeedTab('all');
          onPageChange(1);
        }}
        onDelete={(updateId) => deleteUpdate.mutate(updateId)}
        onRetry={() => {
          void refetch();
        }}
        onResetFilters={onResetFilters}
        onPageChange={onPageChange}
      />
    </div>
  );
}

function PublicFeedList({
  page,
  searchQuery,
  tagFilter,
  onPageChange,
  onResetFilters,
}: {
  page: number;
  searchQuery: string;
  tagFilter: string;
  onPageChange: (nextPage: number) => void;
  onResetFilters: () => void;
}) {
  const { data, isPending, isError, error, refetch } = useUpdatesFeed({
    page,
    limit: 15,
    q: searchQuery.trim() || undefined,
    tag: tagFilter.trim() || undefined,
  });

  const totalPages = data
    ? Math.max(1, Math.ceil(data.meta.total / data.meta.limit))
    : 1;

  return (
    <FeedResults
      items={data?.items}
      metaPage={data?.meta.page}
      metaTotal={data?.meta.total}
      totalPages={totalPages}
      isPending={isPending}
      isError={isError}
      error={error}
      onRetry={() => {
        void refetch();
      }}
      onResetFilters={onResetFilters}
      onPageChange={onPageChange}
    />
  );
}

function FeedResults({
  items,
  metaPage,
  metaTotal,
  totalPages,
  isPending,
  isError,
  error,
  currentUserId,
  isDeleting = false,
  isPersonalizedEmpty = false,
  onSwitchToAll,
  onDelete,
  onRetry,
  onResetFilters,
  onPageChange,
}: {
  items: ReturnType<typeof useUpdatesFeed>['data'] extends infer D
    ? D extends { items: infer I }
      ? I | undefined
      : undefined
    : undefined;
  metaPage?: number;
  metaTotal?: number;
  totalPages: number;
  isPending: boolean;
  isError: boolean;
  error: unknown;
  currentUserId?: string;
  isDeleting?: boolean;
  isPersonalizedEmpty?: boolean;
  onSwitchToAll?: () => void;
  onDelete?: (updateId: string) => void;
  onRetry: () => void;
  onResetFilters: () => void;
  onPageChange: (nextPage: number) => void;
}) {
  if (isPending) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-40 w-full rounded-xl" />
        ))}
      </div>
    );
  }

  if (isError || !items) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Unable to load feed</CardTitle>
          <CardDescription>
            {error instanceof Error
              ? error.message
              : 'Could not reach the updates API.'}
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

  if (items.length === 0) {
    if (isPersonalizedEmpty) {
      return (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Your personalized feed is warming up
            </CardTitle>
            <CardDescription>
              Connect with students in the network, add skills on your profile,
              or join a session to tailor updates for you.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            <Button asChild size="sm">
              <Link to="/network">Explore network</Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link to="/profile">Update skills</Link>
            </Button>
            {onSwitchToAll && (
              <Button variant="ghost" size="sm" onClick={onSwitchToAll}>
                Browse all updates
              </Button>
            )}
          </CardContent>
        </Card>
      );
    }

    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">No progress updates yet</CardTitle>
          <CardDescription>
            Clear your filters or host a session to share your first build
            milestone.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={onResetFilters}>
            Reset filters
          </Button>
          <Button asChild size="sm">
            <Link to="/sessions">Browse sessions</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {items.map((update) => (
        <UpdateCard
          key={update.id}
          update={update}
          showSessionContext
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

export function FeedPage() {
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [tagFilter, setTagFilter] = useState('');
  const [isComposerOpen, setIsComposerOpen] = useState(false);

  const clerkConfigured = hasClerkPublishableKey();

  const resetFilters = () => {
    setSearchQuery('');
    setTagFilter('');
    setPage(1);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Discovery Feed
          </h1>
          <p className="text-muted-foreground text-sm">
            Latest project milestones and build updates from engineering
            students.
          </p>
        </div>

        {clerkConfigured && (
          <ClerkFeedHeaderAction
            isComposerOpen={isComposerOpen}
            onToggleComposer={() => setIsComposerOpen((prev) => !prev)}
          />
        )}
      </div>

      <FeedFilters
        searchQuery={searchQuery}
        tagFilter={tagFilter}
        onSearchQueryChange={(nextValue) => {
          setSearchQuery(nextValue);
          setPage(1);
        }}
        onTagFilterChange={(nextTag) => {
          setTagFilter(nextTag);
          setPage(1);
        }}
        onReset={resetFilters}
      />

      {clerkConfigured ? (
        <ClerkFeedComposerAndList
          isComposerOpen={isComposerOpen}
          onCloseComposer={() => setIsComposerOpen(false)}
          page={page}
          searchQuery={searchQuery}
          tagFilter={tagFilter}
          onPageChange={setPage}
          onResetFilters={resetFilters}
        />
      ) : (
        <PublicFeedList
          page={page}
          searchQuery={searchQuery}
          tagFilter={tagFilter}
          onPageChange={setPage}
          onResetFilters={resetFilters}
        />
      )}
    </div>
  );
}
