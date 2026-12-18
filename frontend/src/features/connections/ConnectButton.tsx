import { useAuth } from '@clerk/react';
import { Check, Clock, UserCheck, UserPlus, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { hasClerkPublishableKey } from '@/features/auth/clerkConfig';
import {
  useConnectionStatus,
  useRemoveConnection,
  useRespondConnection,
  useSendConnection,
} from '@/features/connections/connectionApi';
import { useCurrentUser } from '@/features/profile/profileApi';

export interface ConnectButtonProps {
  targetUserId: string;
}

function ClerkConnectButtonInner({ targetUserId }: ConnectButtonProps) {
  const { isLoaded, isSignedIn } = useAuth();
  const { data: currentUser } = useCurrentUser();
  const isSelf = Boolean(currentUser && currentUser.id === targetUserId);
  const canQuery = isLoaded && Boolean(isSignedIn) && !isSelf;

  const { data: relationship, isPending } = useConnectionStatus(
    targetUserId,
    canQuery
  );
  const sendConnection = useSendConnection();
  const respondConnection = useRespondConnection();
  const removeConnection = useRemoveConnection();

  if (!isLoaded || !isSignedIn || !currentUser || isSelf) {
    return null;
  }

  const busy =
    isPending ||
    sendConnection.isPending ||
    respondConnection.isPending ||
    removeConnection.isPending;

  if (isPending || !relationship) {
    return (
      <Button type="button" size="sm" variant="outline" disabled>
        Connect
      </Button>
    );
  }

  if (relationship.status === 'accepted' && relationship.connectionId) {
    const connId = relationship.connectionId;
    return (
      <Button
        type="button"
        size="sm"
        variant="secondary"
        disabled={busy}
        onClick={() => removeConnection.mutate(connId)}
        title="Click to remove connection"
      >
        <UserCheck className="size-3.5" />
        Connected
      </Button>
    );
  }

  if (relationship.status === 'pending' && relationship.connectionId) {
    const connId = relationship.connectionId;
    if (relationship.direction === 'incoming') {
      return (
        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            size="sm"
            disabled={busy}
            onClick={() =>
              respondConnection.mutate({
                connectionId: connId,
                status: 'accepted',
              })
            }
          >
            <Check className="size-3.5" />
            Accept
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={busy}
            aria-label="Decline connection request"
            onClick={() =>
              respondConnection.mutate({
                connectionId: connId,
                status: 'declined',
              })
            }
          >
            <X className="size-3.5" />
          </Button>
        </div>
      );
    }

    return (
      <Button
        type="button"
        size="sm"
        variant="outline"
        disabled={busy}
        onClick={() => removeConnection.mutate(connId)}
        title="Click to withdraw request"
      >
        <Clock className="size-3.5" />
        Pending
      </Button>
    );
  }

  return (
    <Button
      type="button"
      size="sm"
      disabled={busy}
      onClick={() => sendConnection.mutate(targetUserId)}
    >
      <UserPlus className="size-3.5" />
      Connect
    </Button>
  );
}

export function ConnectButton({ targetUserId }: ConnectButtonProps) {
  if (!hasClerkPublishableKey()) {
    return null;
  }

  return <ClerkConnectButtonInner targetUserId={targetUserId} />;
}
