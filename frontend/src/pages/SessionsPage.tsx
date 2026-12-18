import { useAuth } from '@clerk/clerk-react';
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
import { SessionCard } from '@/features/sessions/SessionCard';
import { SessionFilters } from '@/features/sessions/SessionFilters';
import { useMySessions, useSessions } from '@/features/sessions/sessionApi';
import type { SessionStatus } from '@/types/session';

function SessionGridSkeleton() {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <Skeleton key={index} className="h-60 w-full rounded-xl" />
      ))}
    </div>
  );
}

function MySessionsList() {
  const { isLoaded, isSignedIn } = useAuth();
  const { data: sessions, isPending, isError, error, refetch } = useMySessions(
    isLoaded && Boolean(isSignedIn)
  );

  if (!isLoaded) {
    return <SessionGridSkeleton />;
  }

  if (!isSignedIn) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Sign in to see your sessions</CardTitle>
          <CardDescription>
            Sessions you lead or collaborate on appear here once signed in.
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
    return <SessionGridSkeleton />;
  }

  if (isError || !sessions) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Could not load your sessions</CardTitle>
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

  if (sessions.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">No sessions yet</CardTitle>
          <CardDescription>
            Host a new project session to start recruiting collaborators.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild size="sm">
            <Link to="/sessions/new">Host a session</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {sessions.map((session) => (
        <SessionCard key={session.id} session={session} />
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
            Project Sessions
          </h1>
          <p className="text-muted-foreground text-sm">
            Discover ongoing student builds or host your own project session.
          </p>
        </div>

        <Button asChild>
          <Link to="/sessions/new">
            <Plus className="size-4" />
            Host a session
          </Link>
        </Button>
      </div>

      {clerkConfigured && (
        <div className="flex items-center gap-2 border-b pb-3">
          <Button
            type="button"
            size="sm"
            variant={activeTab === 'all' ? 'default' : 'ghost'}
            onClick={() => setActiveTab('all')}
          >
            All Sessions
          </Button>
          <Button
            type="button"
            size="sm"
            variant={activeTab === 'mine' ? 'default' : 'ghost'}
            onClick={() => setActiveTab('mine')}
          >
            My Sessions
          </Button>
        </div>
      )}

      {activeTab === 'mine' && clerkConfigured ? (
        <MySessionsList />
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
            <SessionGridSkeleton />
          ) : isError || !data ? (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  Unable to load sessions
                </CardTitle>
                <CardDescription>
                  {error instanceof Error
                    ? error.message
                    : 'Could not reach the sessions API.'}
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
                <CardTitle className="text-base">No matching sessions</CardTitle>
                <CardDescription>
                  Try clearing your filters or be the first to host a project
                  session.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                <Button variant="outline" size="sm" onClick={resetFilters}>
                  Reset filters
                </Button>
                <Button asChild size="sm">
                  <Link to="/sessions/new">Host a session</Link>
                </Button>
              </CardContent>
            </Card>
          ) : (
            <>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {data.items.map((session) => (
                  <SessionCard key={session.id} session={session} />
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
