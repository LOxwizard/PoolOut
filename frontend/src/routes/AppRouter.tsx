import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import { RequireAuth } from '@/features/auth/RequireAuth';
import { ChatPage } from '@/pages/ChatPage';
import { CollaborationsPage } from '@/pages/CollaborationsPage';
import { CreateSessionPage } from '@/pages/CreateSessionPage';
import { FeedPage } from '@/pages/FeedPage';
import { HomePage } from '@/pages/HomePage';
import { NetworkPage } from '@/pages/NetworkPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { ProfilePage } from '@/pages/ProfilePage';
import { PublicProfilePage } from '@/pages/PublicProfilePage';
import { SessionDetailPage } from '@/pages/SessionDetailPage';
import { SessionsPage } from '@/pages/SessionsPage';
import { SignInPage } from '@/pages/SignInPage';
import { SignUpPage } from '@/pages/SignUpPage';

export function AppRouter() {
  return (
    <BrowserRouter>
      <AppShell>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/feed" element={<FeedPage />} />
          <Route path="/network" element={<NetworkPage />} />
          <Route path="/pools" element={<SessionsPage />} />
          <Route path="/sessions" element={<SessionsPage />} />
          <Route
            path="/pools/new"
            element={
              <RequireAuth>
                <CreateSessionPage />
              </RequireAuth>
            }
          />
          <Route
            path="/sessions/new"
            element={
              <RequireAuth>
                <CreateSessionPage />
              </RequireAuth>
            }
          />
          <Route path="/pools/:id" element={<SessionDetailPage />} />
          <Route path="/sessions/:id" element={<SessionDetailPage />} />
          <Route
            path="/collaborations"
            element={
              <RequireAuth>
                <CollaborationsPage />
              </RequireAuth>
            }
          />
          <Route
            path="/chat"
            element={
              <RequireAuth>
                <ChatPage />
              </RequireAuth>
            }
          />
          <Route path="/sign-in/*" element={<SignInPage />} />
          <Route path="/sign-up/*" element={<SignUpPage />} />
          <Route
            path="/profile"
            element={
              <RequireAuth>
                <ProfilePage />
              </RequireAuth>
            }
          />
          <Route path="/users/:id" element={<PublicProfilePage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </AppShell>
    </BrowserRouter>
  );
}
