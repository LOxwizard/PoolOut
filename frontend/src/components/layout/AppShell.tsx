import { Show, SignInButton, UserButton } from "@clerk/react";
import { Menu, Terminal } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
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

export interface AppShellProps {
  children: ReactNode;
}

const NAV_ITEMS = [
  { label: 'Overview', to: '/' },
  { label: 'Sessions', to: '/sessions' },
  { label: 'Feed', to: '/feed' },
  { label: 'Network', to: '/network' },
  { label: 'Requests', to: '/collaborations' },
  { label: 'Chat', to: '/chat' },
  { label: 'Profile', to: '/profile' },
] as const;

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
  return (
    <div className="bg-background text-foreground flex min-h-screen flex-col">
      <header className="border-border/80 bg-background/95 sticky top-0 z-40 border-b backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-6">
            <Link
              to="/"
              className="flex items-center gap-2 text-base font-semibold tracking-tight"
            >
              <Terminal className="size-4" />
              <span>PoolOut</span>
              <Badge variant="secondary" className="hidden sm:inline-flex">
                MVP
              </Badge>
            </Link>

            <nav
              aria-label="Primary"
              className="hidden items-center gap-4 text-sm md:flex"
            >
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.label}
                  to={item.to}
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  {item.label}
                </Link>
              ))}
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
                  className="mt-4 flex flex-col gap-3 text-sm"
                >
                  {NAV_ITEMS.map((item) => (
                    <Link
                      key={item.label}
                      to={item.to}
                      className="text-muted-foreground hover:text-foreground py-1 transition-colors"
                    >
                      {item.label}
                    </Link>
                  ))}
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
