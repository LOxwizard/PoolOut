import { Show, SignInButton, UserButton } from "@clerk/react";
import { Menu, Waves } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { ProfileCompletionBanner } from '@/features/auth/ProfileCompletionBanner';
import { hasClerkPublishableKey } from '@/features/auth/clerkConfig';
import { cn } from '@/lib/utils';

export interface AppShellProps {
  children: ReactNode;
}

const NAV_ITEMS = [
  { label: 'Overview', to: '/', matchPrefixes: ['/'] },
  { label: 'Pools', to: '/pools', matchPrefixes: ['/pools', '/sessions'] },
  { label: 'Feed', to: '/feed', matchPrefixes: ['/feed'] },
  { label: 'Network', to: '/network', matchPrefixes: ['/network', '/users'] },
  { label: 'Requests', to: '/collaborations', matchPrefixes: ['/collaborations'] },
  { label: 'Chat', to: '/chat', matchPrefixes: ['/chat'] },
  { label: 'Profile', to: '/profile', matchPrefixes: ['/profile'] },
] as const;

function isNavItemActive(
  pathname: string,
  matchPrefixes: readonly string[]
): boolean {
  return matchPrefixes.some((prefix) =>
    prefix === '/' ? pathname === '/' : pathname.startsWith(prefix)
  );
}

function AuthControls() {
  if (!hasClerkPublishableKey()) {
    return <Badge variant="outline">Clerk key unset</Badge>;
  }

  return (
    <>
      <Show when="signed-out">
        <SignInButton mode="modal">
          <Button size="sm">Sign in</Button>
        </SignInButton>
      </Show>
      <Show when="signed-in">
        <UserButton />
      </Show>
    </>
  );
}

export function AppShell({ children }: AppShellProps) {
  const { pathname } = useLocation();

  return (
    <div className="text-foreground flex min-h-screen flex-col">
      <header className="border-border/70 bg-background/75 sticky top-0 z-40 border-b backdrop-blur-md">
        <div className="mx-auto flex h-15 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-6">
            <Link
              to="/"
              className="group flex items-center gap-2.5 text-base font-semibold tracking-tight"
            >
              <span className="border-border/80 bg-secondary/80 text-foreground group-hover:border-primary/40 flex size-8 items-center justify-center rounded-lg border shadow-xs transition-colors">
                <Waves className="size-4" />
              </span>
              <span className="tracking-tight">PoolOut</span>
            </Link>

            <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
              {NAV_ITEMS.map((item) => {
                const active = isNavItemActive(pathname, item.matchPrefixes);
                return (
                  <Link
                    key={item.label}
                    to={item.to}
                    className={cn(
                      'rounded-md px-3 py-1.5 text-sm transition-colors',
                      active
                        ? 'bg-secondary text-foreground font-medium shadow-2xs'
                        : 'text-muted-foreground hover:bg-secondary/50 hover:text-foreground'
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex sm:items-center sm:gap-2">
              <AuthControls />
            </div>

            <Sheet>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="md:hidden"
                  aria-label="Open navigation menu"
                >
                  <Menu className="size-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right">
                <SheetHeader>
                  <SheetTitle>PoolOut Navigation</SheetTitle>
                </SheetHeader>
                <nav
                  aria-label="Mobile"
                  className="mt-4 flex flex-col gap-1.5 text-sm"
                >
                  {NAV_ITEMS.map((item) => {
                    const active = isNavItemActive(pathname, item.matchPrefixes);
                    return (
                      <Link
                        key={item.label}
                        to={item.to}
                        className={cn(
                          'rounded-md px-3 py-2 transition-colors',
                          active
                            ? 'bg-secondary text-foreground font-medium'
                            : 'text-muted-foreground hover:bg-secondary/50 hover:text-foreground'
                        )}
                      >
                        {item.label}
                      </Link>
                    );
                  })}
                </nav>
                <div className="mt-4 border-t pt-4">
                  <AuthControls />
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        <ProfileCompletionBanner />
        {children}
      </main>
    </div>
  );
}
