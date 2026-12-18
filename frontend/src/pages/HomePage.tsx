import { useQuery } from '@tanstack/react-query';
import { Activity, ArrowRight, Layers, MessageSquare, Users } from 'lucide-react';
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
import { fetchHealth, getApiBaseUrl } from '@/lib/api';

const MVP_PILLARS = [
  {
    title: 'Project Sessions',
    description:
      'Host engineering projects, define needed skills, and recruit collaborators.',
    icon: Layers,
  },
  {
    title: 'Updates Feed',
    description:
      'Log build milestones into a shared discovery feed across campuses.',
    icon: Activity,
  },
  {
    title: 'Collaboration Loop',
    description:
      'Approach project leads and manage join requests cleanly.',
    icon: Users,
  },
  {
    title: 'Real-Time Chat',
    description:
      'Coordinate inside session rooms and direct messages over Socket.IO.',
    icon: MessageSquare,
  },
] as const;

export function HomePage() {
  const healthQuery = useQuery({
    queryKey: ['health'],
    queryFn: fetchHealth,
  });

  const clerkConfigured = hasClerkPublishableKey();

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <Badge variant="secondary">36-Hour Hackathon MVP Baseline</Badge>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Build student projects together on PoolOut.
        </h1>
        <p className="text-muted-foreground max-w-2xl text-sm sm:text-base">
          Frontend and backend workspaces are scaffolded with strict TypeScript,
          dark-theme shadcn/ui primitives, Clerk auth wiring, TanStack Query, and
          typed Socket.IO contracts.
        </p>
        <div className="flex flex-wrap gap-3 pt-1">
          <Button asChild>
            <Link to="/sessions">
              Browse sessions
              <ArrowRight className="size-4" />
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/feed">Explore feed</Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/sessions/new">Host a session</Link>
          </Button>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Backend Health Status</CardTitle>
            <CardDescription>
              Probing <code>{getApiBaseUrl()}/health</code>
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {healthQuery.isPending ? (
              <div className="space-y-2">
                <Skeleton className="h-5 w-32" />
                <Skeleton className="h-4 w-48" />
              </div>
            ) : healthQuery.isError ? (
              <div className="space-y-2">
                <Badge variant="destructive">Offline / Unreachable</Badge>
                <p className="text-muted-foreground text-xs">
                  {healthQuery.error instanceof Error
                    ? healthQuery.error.message
                    : 'Unable to reach backend /health endpoint'}
                </p>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <Badge variant="default">API: {healthQuery.data.status}</Badge>
                <Badge variant="secondary">DB: {healthQuery.data.db}</Badge>
                <span className="text-muted-foreground text-xs">
                  Uptime: {Math.round(healthQuery.data.uptime)}s
                </span>
              </div>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                void healthQuery.refetch();
              }}
            >
              Recheck health
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Authentication Setup</CardTitle>
            <CardDescription>
              Clerk environment configuration status
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            {clerkConfigured ? (
              <>
                <Badge variant="default">Clerk Configured</Badge>
                <p className="text-muted-foreground text-xs">
                  <code>VITE_CLERK_PUBLISHABLE_KEY</code> is loaded.
                </p>
              </>
            ) : (
              <>
                <Badge variant="outline">Setup Needed</Badge>
                <p className="text-muted-foreground text-xs">
                  Set <code>VITE_CLERK_PUBLISHABLE_KEY</code> in{' '}
                  <code>frontend/.env</code> (copied from{' '}
                  <code>.env.example</code>) to enable Clerk sign-in.
                </p>
              </>
            )}
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {MVP_PILLARS.map((pillar) => {
          const Icon = pillar.icon;
          return (
            <Card key={pillar.title}>
              <CardHeader>
                <Icon className="text-muted-foreground mb-1 size-5" />
                <CardTitle className="text-base">{pillar.title}</CardTitle>
                <CardDescription>{pillar.description}</CardDescription>
              </CardHeader>
            </Card>
          );
        })}
      </section>
    </div>
  );
}
