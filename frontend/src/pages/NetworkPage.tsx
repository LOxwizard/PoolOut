import { useAuth } from '@clerk/react';
import { Search, Users, X } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { hasClerkPublishableKey } from '@/features/auth/clerkConfig';
import { MessageStudentButton } from '@/features/chat/OpenChatActions';
import { ConnectButton } from '@/features/connections/ConnectButton';
import { ConnectionCard } from '@/features/connections/ConnectionCard';
import {
  useConnections,
  useRemoveConnection,
  useRespondConnection,
} from '@/features/connections/connectionApi';
import {
  useCurrentUser,
  useUsersDirectory,
} from '@/features/profile/profileApi';

function MyNetworkSection({
  mode,
}: {
  mode: 'accepted' | 'pending';
}) {
  const { isLoaded, isSignedIn } = useAuth();
  const { data: currentUser } = useCurrentUser();
  const {
    data: connections,
    isPending,
    isError,
    error,
    refetch,
  } = useConnections(mode, isLoaded && Boolean(isSignedIn));
  const respondConnection = useRespondConnection();
  const removeConnection = useRemoveConnection();

  if (!isLoaded) {
    return <Skeleton className="h-44 w-full" />;
  }

  if (!isSignedIn || !currentUser) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Sign in to manage connections</CardTitle>
          <CardDescription>
            Connect with engineering students to personalize your discovery feed
            and collaborate faster.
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
    return (
      <div className="grid gap-4 md:grid-cols-2">
        <Skeleton className="h-44 w-full rounded-xl" />
        <Skeleton className="h-44 w-full rounded-xl" />
      </div>
    );
  }

  if (isError || !connections) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Unable to load connections</CardTitle>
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

  if (connections.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            {mode === 'accepted'
              ? 'No connections yet'
              : 'No pending connection requests'}
          </CardTitle>
          <CardDescription>
            {mode === 'accepted'
              ? 'Discover students in the directory to grow your builder network.'
              : 'Incoming and sent connection requests will appear here.'}
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  const busy = respondConnection.isPending || removeConnection.isPending;

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {connections.map((conn) => (
        <ConnectionCard
          key={conn.id}
          connection={conn}
          currentUserId={currentUser.id}
          isUpdating={busy}
          onRespond={(connectionId, status) =>
            respondConnection.mutate({ connectionId, status })
          }
          onRemove={(connectionId) => removeConnection.mutate(connectionId)}
        />
      ))}
    </div>
  );
}

export function NetworkPage() {
  const [activeTab, setActiveTab] = useState<
    'discover' | 'connected' | 'pending'
  >('discover');
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [skillFilter, setSkillFilter] = useState('');

  const clerkConfigured = hasClerkPublishableKey();
  const { data, isPending, isError, error, refetch } = useUsersDirectory({
    page,
    limit: 12,
    q: searchQuery.trim() || undefined,
    skill: skillFilter.trim() || undefined,
  });

  const totalPages = data
    ? Math.max(1, Math.ceil(data.meta.total / data.meta.limit))
    : 1;

  const resetFilters = () => {
    setSearchQuery('');
    setSkillFilter('');
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Student Network
        </h1>
        <p className="text-muted-foreground text-sm">
          Explore student portfolios, connect with builders, and tailor your
          personalized feed.
        </p>
      </div>

      {clerkConfigured && (
        <div className="flex flex-wrap gap-2 border-b pb-3">
          <Button
            type="button"
            size="sm"
            variant={activeTab === 'discover' ? 'default' : 'ghost'}
            onClick={() => setActiveTab('discover')}
          >
            Discover Students
          </Button>
          <Button
            type="button"
            size="sm"
            variant={activeTab === 'connected' ? 'default' : 'ghost'}
            onClick={() => setActiveTab('connected')}
          >
            My Connections
          </Button>
          <Button
            type="button"
            size="sm"
            variant={activeTab === 'pending' ? 'default' : 'ghost'}
            onClick={() => setActiveTab('pending')}
          >
            Pending Requests
          </Button>
        </div>
      )}

      {activeTab === 'connected' && clerkConfigured ? (
        <MyNetworkSection mode="accepted" />
      ) : activeTab === 'pending' && clerkConfigured ? (
        <MyNetworkSection mode="pending" />
      ) : (
        <div className="space-y-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="text-muted-foreground pointer-events-none absolute top-2.5 left-3 size-4" />
              <Input
                aria-label="Search students"
                value={searchQuery}
                onChange={(event) => {
                  setSearchQuery(event.target.value);
                  setPage(1);
                }}
                placeholder="Search by name, headline, college, or branch..."
                className="pl-9"
              />
            </div>

            <Input
              aria-label="Filter students by skill"
              value={skillFilter}
              onChange={(event) => {
                setSkillFilter(event.target.value);
                setPage(1);
              }}
              placeholder="Filter by skill (e.g., React, Python)"
              className="sm:w-64"
            />

            {(searchQuery.trim() || skillFilter.trim()) && (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={resetFilters}
              >
                <X className="size-3.5" />
                Clear
              </Button>
            )}
          </div>

          {isPending ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <Skeleton key={index} className="h-52 w-full rounded-xl" />
              ))}
            </div>
          ) : isError || !data ? (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  Unable to load students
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
          ) : data.items.length === 0 ? (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">No students found</CardTitle>
                <CardDescription>
                  Try adjusting your search or skill filter.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="outline" size="sm" onClick={resetFilters}>
                  Reset filters
                </Button>
              </CardContent>
            </Card>
          ) : (
            <>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {data.items.map((student) => {
                  const academic = [student.branch, student.college]
                    .filter(Boolean)
                    .join(' · ');

                  return (
                    <Card
                      key={student.id}
                      className="flex flex-col justify-between"
                    >
                      <CardHeader className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0 space-y-1">
                            <CardTitle className="truncate text-base">
                              <Link
                                to={`/users/${student.id}`}
                                className="hover:underline underline-offset-4"
                              >
                                {student.name || 'PoolOut Student'}
                              </Link>
                            </CardTitle>
                            {student.headline && (
                              <p className="text-foreground/90 line-clamp-1 text-xs font-medium">
                                {student.headline}
                              </p>
                            )}
                            <CardDescription className="truncate text-xs">
                              {academic || 'Student profile'}
                            </CardDescription>
                          </div>

                          <Badge variant="outline" className="shrink-0 gap-1">
                            <Users className="size-3" />
                            {student.connectionCount}
                          </Badge>
                        </div>
                      </CardHeader>

                      <CardContent className="space-y-3">
                        {student.bio && (
                          <p className="text-muted-foreground line-clamp-2 text-xs leading-relaxed">
                            {student.bio}
                          </p>
                        )}
                        {student.skills.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {student.skills.slice(0, 5).map((skill) => (
                              <Badge key={skill} variant="secondary">
                                {skill}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </CardContent>

                      <CardFooter className="border-border/60 flex flex-wrap items-center gap-2 border-t pt-4">
                        <Button asChild variant="outline" size="sm">
                          <Link to={`/users/${student.id}`}>Portfolio</Link>
                        </Button>
                        <ConnectButton targetUserId={student.id} />
                        <MessageStudentButton recipientId={student.id} />
                      </CardFooter>
                    </Card>
                  );
                })}
              </div>

              {totalPages > 1 && (
                <div className="flex items-center justify-between border-t pt-4 text-sm">
                  <span className="text-muted-foreground">
                    Page {data.meta.page} of {totalPages} ({data.meta.total}{' '}
                    students)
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
