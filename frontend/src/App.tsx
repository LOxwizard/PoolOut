import { QueryClientProvider } from '@tanstack/react-query';
import { ClerkRootProvider } from '@/features/auth/ClerkRootProvider';
import { queryClient } from '@/lib/queryClient';
import { AppRouter } from '@/routes/AppRouter';

export function App() {
  return (
    <ClerkRootProvider>
      <QueryClientProvider client={queryClient}>
        <AppRouter />
      </QueryClientProvider>
    </ClerkRootProvider>
  );
}

export default App;
