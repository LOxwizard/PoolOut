import { useQuery } from '@tanstack/react-query';
import {
  Activity,
  ArrowRight,
  Compass,
  Layers,
  MessageSquare,
  Plus,
  Sparkles,
  Users,
  Waves,
  Zap,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { PoolOutLogo } from '@/components/brand/PoolOutLogo';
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
import { Skeleton } from '@/components/ui/skeleton';
import { useUsersDirectory } from '@/features/profile/profileApi';
import { SessionStatusBadge } from '@/features/sessions/SessionStatusBadge';
import { useSessions } from '@/features/sessions/sessionApi';
import { useUpdatesFeed } from '@/features/updates/updateApi';
import { fetchHealth } from '@/lib/api';

const COLLAB_PILLARS = [
  {
    title: 'Pool Around Project Needs',
    description:
      'Define the exact roles, tech stack, and missing skills your build requires so the right minds find you fast.',
    href: '/pools/new',
    cta: 'Launch a pool',
    icon: Layers,
    accentClass: 'text-sky-300 bg-sky-500/10 border-sky-500/20',
  },
  {
    title: 'Assemble Complementary Talent',
    description:
      'Turn solo prototypes into multi-disciplinary teams—pair frontend, systems, ML, and hardware builders seamlessly.',
    href: '/network',
    cta: 'Explore builders',
    icon: Users,
    accentClass: 'text-emerald-300 bg-emerald-500/10 border-emerald-500/20',
  },
  {
    title: 'Ship Through Live Milestones',
    description:
      'Stream progress updates from every pool into a skill-matched For You feed so collaborators rally around momentum.',
    href: '/feed',
    cta: 'Open feed',
    icon: Activity,
    accentClass: 'text-amber-300 bg-amber-500/10 border-amber-500/20',
  },
  {
    title: 'Coordinate Without Friction',
    description:
      'Move from join request to real-time pool rooms and direct DMs in one workspace—no fragmented links needed.',
    href: '/chat',
    cta: 'Open chat',
    icon: MessageSquare,
    accentClass: 'text-violet-300 bg-violet-500/10 border-violet-500/20',
  },
] as const;

export function HomePage() {
  const healthQuery = useQuery({
    queryKey: ['health'],
    queryFn: fetchHealth,
  });

  const openPoolsQuery = useSessions({
    page: 1,
    limit: 4,
    status: 'open',
  });

  const directoryQuery = useUsersDirectory({
    page: 1,
    limit: 1,
  });

  const updatesQuery = useUpdatesFeed({
    page: 1,
    limit: 3,
  });

  const openPoolsCount = openPoolsQuery.data?.meta.total;
  const builderCount = directoryQuery.data?.meta.total;
  const updatesCount = updatesQuery.data?.meta.total;

  return (
    <div className="space-y-12 pb-6">
      {/* Hero Banner */}
      <section className="poolout-grid-surface border-border/80 bg-card/60 relative overflow-hidden rounded-2xl border px-6 py-10 shadow-lg sm:px-10 sm:py-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full bg-sky-500/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-24 size-72 rounded-full bg-emerald-500/10 blur-3xl"
        />

        <div className="relative z-10 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <PoolOutLogo size="lg" />
              <Badge
                variant="secondary"
                className="border-border/80 bg-background/70 gap-1.5 px-3 py-1 text-xs font-medium backdrop-blur-xs"
              >
                <Sparkles className="size-3.5 text-sky-300" />
                Where builders pool skills around shared goals
              </Badge>
            </div>

            <div className="border-border/70 bg-background/70 flex items-center gap-2 rounded-full border px-3 py-1 text-xs backdrop-blur-xs">
              <span
                className={
                  healthQuery.isError
                    ? 'size-2 rounded-full bg-rose-400'
                    : healthQuery.isPending
                      ? 'size-2 animate-pulse rounded-full bg-amber-400'
                      : 'size-2 rounded-full bg-emerald-400'
                }
              />
              <span className="text-muted-foreground">
                {healthQuery.isError
                  ? 'API offline'
                  : healthQuery.isPending
                    ? 'Checking live status'
                    : 'Live workspace'}
              </span>
            </div>
          </div>

          <div className="max-w-3xl space-y-3">
            <h1 className="text-3xl font-bold tracking-tight sm:text-5xl sm:leading-[1.1]">
              Pool your skills.{' '}
              <span className="text-muted-foreground">
                Build what nobody could finish alone.
              </span>
            </h1>
            <p className="text-muted-foreground max-w-2xl text-sm leading-relaxed sm:text-base">
              Great engineering rarely happens in isolation. Launch a{' '}
              <span className="text-foreground font-medium">Pool</span> around
              what your project actually needs, bring multiple specialists
              together in seconds, and turn campus ideas into shipped demos.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Button asChild size="lg" className="gap-2">
              <Link to="/pools">
                <Compass className="size-4" />
                Explore Open Pools
                <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="secondary" className="gap-2">
              <Link to="/pools/new">
                <Plus className="size-4" />
                Launch a Pool
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/network">Find Builders</Link>
            </Button>
            <Button asChild size="lg" variant="ghost">
              <Link to="/feed">Discovery Feed</Link>
            </Button>
          </div>

          {/* Live Platform Telemetry */}
          <div className="border-border/70 grid gap-3 border-t pt-6 sm:grid-cols-3">
            <div className="border-border/60 bg-background/50 flex items-center justify-between rounded-xl border px-4 py-3">
              <div>
                <p className="text-muted-foreground text-xs">Open Pools</p>
                <p className="text-xl font-semibold tracking-tight">
                  {openPoolsQuery.isPending ? '—' : (openPoolsCount ?? 0)}
                </p>
              </div>
              <Waves className="text-sky-300/80 size-5" />
            </div>

            <div className="border-border/60 bg-background/50 flex items-center justify-between rounded-xl border px-4 py-3">
              <div>
                <p className="text-muted-foreground text-xs">
                  Registered Builders
                </p>
                <p className="text-xl font-semibold tracking-tight">
                  {directoryQuery.isPending ? '—' : (builderCount ?? 0)}
                </p>
              </div>
              <Users className="text-emerald-300/80 size-5" />
            </div>

            <div className="border-border/60 bg-background/50 flex items-center justify-between rounded-xl border px-4 py-3">
              <div>
                <p className="text-muted-foreground text-xs">
                  Shared Milestones
                </p>
                <p className="text-xl font-semibold tracking-tight">
                  {updatesQuery.isPending ? '—' : (updatesCount ?? 0)}
                </p>
              </div>
              <Zap className="text-amber-300/80 size-5" />
            </div>
          </div>
        </div>
      </section>

      {/* Why Pools Work */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div className="space-y-1">
            <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
              From missing skill to full crew
            </h2>
            <p className="text-muted-foreground text-sm">
              Purpose-built to match contributors around real project needs.
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {COLLAB_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <Card
                key={pillar.title}
                className="group hover:bg-card flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5"
              >
                <CardHeader className="space-y-3">
                  <div
                    className={`flex size-10 items-center justify-center rounded-lg border ${pillar.accentClass}`}
                  >
                    <Icon className="size-5" />
                  </div>
                  <CardTitle className="text-base">{pillar.title}</CardTitle>
                  <CardDescription className="text-xs leading-relaxed">
                    {pillar.description}
                  </CardDescription>
                </CardHeader>
                <CardFooter className="pt-0">
                  <Link
                    to={pillar.href}
                    className="text-muted-foreground group-hover:text-foreground inline-flex items-center gap-1.5 text-xs font-medium transition-colors"
                  >
                    {pillar.cta}
                    <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Live Open Pools Preview */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
              Pools Recruiting Right Now
            </h2>
            <p className="text-muted-foreground text-sm">
              Active teams looking for complementary skills and builders.
            </p>
          </div>

          <Button asChild variant="outline" size="sm">
            <Link to="/pools">
              View all pools
              <ArrowRight className="size-3.5" />
            </Link>
          </Button>
        </div>

        {openPoolsQuery.isPending ? (
          <div className="grid gap-4 md:grid-cols-2">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-48 w-full rounded-xl" />
            ))}
          </div>
        ) : !openPoolsQuery.data || openPoolsQuery.data.items.length === 0 ? (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                Be the spark—launch the first Open Pool
              </CardTitle>
              <CardDescription>
                List the roles and skills your project needs so teammates can
                join your pool right away.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild size="sm">
                <Link to="/pools/new">
                  <Plus className="size-4" />
                  Launch a Pool
                </Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {openPoolsQuery.data.items.map((pool) => {
              const tags =
                pool.neededSkills.length > 0
                  ? pool.neededSkills
                  : pool.techStack;
              return (
                <Card
                  key={pool.id}
                  className="group hover:bg-card flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5"
                >
                  <CardHeader className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <CardTitle className="line-clamp-1 text-lg">
                        <Link
                          to={`/pools/${pool.id}`}
                          className="hover:underline underline-offset-4"
                        >
                          {pool.title}
                        </Link>
                      </CardTitle>
                      <SessionStatusBadge status={pool.status} />
                    </div>
                    <CardDescription className="line-clamp-2 text-sm">
                      {pool.summary}
                    </CardDescription>
                  </CardHeader>

                  <CardContent className="space-y-3">
                    {pool.neededRoles.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {pool.neededRoles.slice(0, 3).map((role) => (
                          <Badge key={role} variant="outline">
                            {role}
                          </Badge>
                        ))}
                      </div>
                    )}
                    {tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {tags.slice(0, 4).map((tag) => (
                          <Badge key={tag} variant="secondary">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </CardContent>

                  <CardFooter className="border-border/60 flex items-center justify-between border-t pt-4 text-xs">
                    <span className="text-muted-foreground">
                      Led by{' '}
                      <Link
                        to={`/users/${pool.lead.id}`}
                        className="text-foreground font-medium hover:underline"
                      >
                        {pool.lead.name}
                      </Link>{' '}
                      · {pool.collaboratorCount} collaborator
                      {pool.collaboratorCount === 1 ? '' : 's'}
                    </span>

                    <Button asChild size="sm" variant="outline">
                      <Link to={`/pools/${pool.id}`}>
                        Enter Pool
                        <ArrowRight className="size-3.5" />
                      </Link>
                    </Button>
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      {/* Recent Build Updates Stream */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
              Fresh From Active Pools
            </h2>
            <p className="text-muted-foreground text-sm">
              Real build logs and breakthroughs shared by teams in motion.
            </p>
          </div>

          <Button asChild variant="outline" size="sm">
            <Link to="/feed">
              Open personalized feed
              <ArrowRight className="size-3.5" />
            </Link>
          </Button>
        </div>

        {updatesQuery.isPending ? (
          <div className="grid gap-4 md:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <Skeleton key={index} className="h-40 w-full rounded-xl" />
            ))}
          </div>
        ) : !updatesQuery.data || updatesQuery.data.items.length === 0 ? (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                No milestones posted yet
              </CardTitle>
              <CardDescription>
                Pool leads can share updates from any pool page to inspire the
                community feed.
              </CardDescription>
            </CardHeader>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-3">
            {updatesQuery.data.items.map((update) => (
              <Card
                key={update.id}
                className="flex flex-col justify-between transition-colors"
              >
                <CardHeader className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <Link
                      to={`/pools/${update.session.id}`}
                      className="truncate text-xs font-medium text-sky-300 hover:underline"
                    >
                      {update.session.title}
                    </Link>
                    <SessionStatusBadge status={update.session.status} />
                  </div>
                  {update.title && (
                    <CardTitle className="line-clamp-1 text-base">
                      {update.title}
                    </CardTitle>
                  )}
                  <CardDescription className="line-clamp-3 text-xs leading-relaxed">
                    {update.content}
                  </CardDescription>
                </CardHeader>
                <CardFooter className="border-border/60 flex items-center justify-between gap-2 border-t pt-3 text-xs">
                  <Link
                    to={`/users/${update.author.id}`}
                    className="text-muted-foreground hover:text-foreground truncate"
                  >
                    by {update.author.name}
                  </Link>
                  {update.tags.length > 0 && (
                    <Badge variant="secondary">#{update.tags[0]}</Badge>
                  )}
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Bottom CTA Banner */}
      <section className="border-border/80 bg-card/80 flex flex-wrap items-center justify-between gap-4 rounded-2xl border p-6 sm:p-8">
        <div className="max-w-xl space-y-1.5">
          <h2 className="text-lg font-semibold tracking-tight sm:text-xl">
            Have an ambitious build that needs two more minds?
          </h2>
          <p className="text-muted-foreground text-sm">
            List your skill gaps in a Pool, connect with builders who complement
            your stack, and move faster together.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Button asChild>
            <Link to="/pools/new">
              <Plus className="size-4" />
              Create a Pool
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/network">Browse Network</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
