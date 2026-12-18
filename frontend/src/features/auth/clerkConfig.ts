export function getClerkPublishableKey(): string {
  const raw = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;
  return typeof raw === 'string' ? raw.trim() : '';
}

export function hasClerkPublishableKey(): boolean {
  return getClerkPublishableKey().length > 0;
}
