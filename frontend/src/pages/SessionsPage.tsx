import { useAuth } from "@clerk/react";
import { CheckCircle2, Plus, Trash2 } from 'lucide-react';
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
import { SessionCard } from '@/features/sessions/SessionCard';
import { SessionFilters } from '@/features/sessions/SessionFilters';
import {
  useDeleteSession,
  useMySessions,
  useSessions,
} from '@/features/sessions/sessionApi';
import type { SessionStatus } from '@/types/session';

const KEPT_POOLS_STORAGE_KEY = 'poolout_kept_completed_pools';

function readKeptPoolIds(): string[] {
  try {
    const raw = window.sessionStorage.getItem(KEPT_POOLS_STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === 'string')
      : [];
  } catch {
    return [];
  }
}

function saveKeptPoolIds(ids: string[]): void {
  try {
    window.sessionStorage.setItem(KEPT_POOLS_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

function PoolGridSkeleton() {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <Skeleton key={index} className="h-60 w-full rounded-xl" />
      ))}
    </div>
  );
}

function ClerkCompletedPoolsPrompt() {
  const { isLoaded, isSignedIn } = useAuth();
  const { data: currentUser } = useCurrentUser();
  const { data: myPools } = useMySessions(isLoaded && Boolean(isSignedIn));
  const deletePool = useDeleteSession();

  const [keptIds, setKeptIds] = useState<string[]>(() => readKeptPoolIds());
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  if (!isLoaded || !isSignedIn || !currentUser || !myPools) {
    return null;
  }

  const completedLeadPools = myPools.filter(
    (pool) =>
      pool.lead.id === currentUser.id &&
      pool.status === 'closed' &&
      !keptIds.includes(pool.id)
  );

  if (completedLeadPools.length === 0) {
    return null;
  }

  const markKept = (poolId: string) => {
    const next = Array.from(new Set([...keptIds, poolId]));
    setKeptIds(next);
    saveKeptPoolIds(next);
    if (confirmDeleteId === poolId) {
      setConfirmDeleteId(null);
    }
  };

  return (
    <Card className="border-amber-500/30 bg-amber-500/5">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <CheckCircle2 className="size-4 text-emerald-400" />
          Completed Pool{completedLeadPools.length === 1 ? '' : 's'} Ready for
          Review
        </CardTitle>
        <CardDescription>
          You have completed pool{completedLeadPools.length === 1 ? '' : 's'}.
          Choose whether to keep{' '}
          {completedLeadPools.length === 1 ? 'it' : 'them'} as a portfolio
          record or delete{' '}
          {completedLeadPools.length === 1 ? 'it' : 'them'} permanently.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-2.5">
        {completedLeadPools.map((pool) => (
          <div
            key={pool.id}
            className="border-border/70 bg-background/60 flex flex-wrap items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5"
          >
            <div className="min-w-0">
              <Link
                to={`/pools/${pool.id}`}
                className="truncate text-sm font-medium hover:underline"
              >
                {pool.title}
              </Link>
              <p className="text-muted-foreground text-xs">
                {pool.collaboratorCount} collaborator
                {pool.collaboratorCount === 1 ? '' : 's'}
              </p>
            </div>

            {confirmDeleteId === pool.id ? (
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="destructive"
                  disabled={deletePool.isPending}
                  onClick={() => {
                    deletePool.mutate(pool.id, {
                      onSuccess: () => setConfirmDeleteId(null),
                    });
                  }}
                >
                  {deletePool.isPending ? 'Deleting...' : 'Confirm Delete'}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={deletePool.isPending}
                  onClick={() => setConfirmDeleteId(null)}
                >
                  Cancel
                </Button>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={() => markKept(pool.id)}
                >
                  Keep Pool
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="text-destructive hover:text-destructive"
                  onClick={() => setConfirmDeleteId(pool.id)}
                >
                  <Trash2 className="size-3.5" />
                  Delete Pool
                </Button>
              </div>
            )}
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

function MyPoolsList() {
  const { isLoaded, isSignedIn } = useAuth();
  const {
    data: pools,
    isPending,
    isError,
    error,
    refetch,
  } = useMySessions(isLoaded && Boolean(isSignedIn));

  if (!isLoaded) {
    return <PoolGridSkeleton />;
  }

  if (!isSignedIn) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Sign in to see your pools</CardTitle>
          <CardDescription>
            Pools you lead or collaborate in appear here once signed in.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild size="sm">
            <Link to="/sign-in">Sign in</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (isPending) {
    return <PoolGridSkeleton />;
  }

  if (isError || !pools) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Could not load your pools</CardTitle>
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
    );
  }

  if (pools.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">No pools yet</CardTitle>
          <CardDescription>
            Launch a new project pool to bring builders together around what
            your build needs.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild size="sm">
            <Link to="/pools/new">Launch a Pool</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {pools.map((pool) => (
        <SessionCard key={pool.id} session={pool} />
      ))}
    </div>
  );
}

export function SessionsPage() {
  const [activeTab, setActiveTab] = useState<'all' | 'mine'>('all');
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<SessionStatus | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [skillFilter, setSkillFilter] = useState('');

  const clerkConfigured = hasClerkPublishableKey();

  const { data, isPending, isError, error, refetch } = useSessions({
    page,
    limit: 12,
    status: status === 'all' ? undefined : status,
    q: searchQuery.trim() || undefined,
    skill: skillFilter.trim() || undefined,
  });

  const totalPages = data
    ? Math.max(1, Math.ceil(data.meta.total / data.meta.limit))
    : 1;

  const resetFilters = () => {
    setStatus('all');
    setSearchQuery('');
    setSkillFilter('');
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Project Pools
          </h1>
          <p className="text-muted-foreground text-sm">
            Bring builders together around what a project needs—join an active
            pool or launch your own.
          </p>
        </div>

        <Button asChild>
          <Link to="/pools/new">
            <Plus className="size-4" />
            Launch a Pool
          </Link>
        </Button>
      </div>

      {clerkConfigured && <ClerkCompletedPoolsPrompt />}

      {clerkConfigured && (
        <div className="flex items-center gap-2 border-b pb-3">
          <Button
            type="button"
            size="sm"
            variant={activeTab === 'all' ? 'default' : 'ghost'}
            onClick={() => setActiveTab('all')}
          >
            All Pools
          </Button>
          <Button
            type="button"
            size="sm"
            variant={activeTab === 'mine' ? 'default' : 'ghost'}
            onClick={() => setActiveTab('mine')}
          >
            My Pools
          </Button>
        </div>
      )}

      {activeTab === 'mine' && clerkConfigured ? (
        <MyPoolsList />
      ) : (
        <div className="space-y-6">
          <SessionFilters
            status={status}
            searchQuery={searchQuery}
            skillFilter={skillFilter}
            onStatusChange={(nextStatus) => {
              setStatus(nextStatus);
              setPage(1);
            }}
            onSearchQueryChange={(nextValue) => {
              setSearchQuery(nextValue);
              setPage(1);
            }}
            onSkillFilterChange={(nextSkill) => {
              setSkillFilter(nextSkill);
              setPage(1);
            }}
            onReset={resetFilters}
          />

          {isPending ? (
            <PoolGridSkeleton />
          ) : isError || !data ? (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  Unable to load pools
                </CardTitle>
                <CardDescription>
                  {error instanceof Error
                    ? error.message
                    : 'Could not reach the pools API.'}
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
          ) : data.items.length === 0 ? (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">No matching pools</CardTitle>
                <CardDescription>
                  Try clearing your filters or be the first to launch a project
                  pool.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                <Button variant="outline" size="sm" onClick={resetFilters}>
                  Reset filters
                </Button>
                <Button asChild size="sm">
                  <Link to="/pools/new">Launch a Pool</Link>
                </Button>
              </CardContent>
            </Card>
          ) : (
            <>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {data.items.map((pool) => (
                  <SessionCard key={pool.id} session={pool} />
                ))}
              </div>

              {totalPages > 1 && (
                <div className="flex items-center justify-between border-t pt-4 text-sm">
                  <span className="text-muted-foreground">
                    Page {data.meta.page} of {totalPages} ({data.meta.total}{' '}
                    total)
                  </span>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={page <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                    >
                      Previous
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={page >= totalPages}
                      onClick={() => setPage((p) => p + 1)}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
