import { MessageSquare } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { hasClerkPublishableKey } from '@/features/auth/clerkConfig';
import {
  useOpenDmRoom,
  useOpenSessionRoom,
} from '@/features/chat/chatApi';
import { useCurrentUser } from '@/features/profile/profileApi';
import type { SessionDto } from '@/types/session';

function SessionChatButtonInner({ session }: { session: SessionDto }) {
  const navigate = useNavigate();
  const { data: currentUser } = useCurrentUser();
  const openSessionRoom = useOpenSessionRoom();
  const openDmRoom = useOpenDmRoom();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!currentUser) {
    return null;
  }

  const isLead = currentUser.id === session.lead.id;
  const isCollaborator = session.collaborators.some(
    (member) => member.id === currentUser.id
  );

  if (isLead || isCollaborator) {
    return (
      <div className="flex flex-col items-start gap-1">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={openSessionRoom.isPending}
          onClick={() => {
            setErrorMessage(null);
            openSessionRoom.mutate(session.id, {
              onSuccess: (room) => {
                void navigate(`/chat?roomId=${room.id}`);
              },
              onError: (err) => {
                setErrorMessage(
                  err instanceof Error ? err.message : 'Unable to open chat'
                );
              },
            });
          }}
        >
          <MessageSquare className="size-3.5" />
          {openSessionRoom.isPending ? 'Opening...' : 'Session Chat'}
        </Button>
        {errorMessage && (
          <span className="text-destructive text-xs">{errorMessage}</span>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-start gap-1">
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={openDmRoom.isPending}
        onClick={() => {
          setErrorMessage(null);
          openDmRoom.mutate(
            { recipientId: session.lead.id },
            {
              onSuccess: (room) => {
                void navigate(`/chat?roomId=${room.id}`);
              },
              onError: (err) => {
                setErrorMessage(
                  err instanceof Error ? err.message : 'Unable to open DM'
                );
              },
            }
          );
        }}
      >
        <MessageSquare className="size-3.5" />
        {openDmRoom.isPending ? 'Opening...' : 'Message Lead'}
      </Button>
      {errorMessage && (
        <span className="text-destructive text-xs">{errorMessage}</span>
      )}
    </div>
  );
}

export function SessionChatButton({ session }: { session: SessionDto }) {
  if (!hasClerkPublishableKey()) {
    return null;
  }

  return <SessionChatButtonInner session={session} />;
}

function MessageStudentButtonInner({ recipientId }: { recipientId: string }) {
  const navigate = useNavigate();
  const { data: currentUser } = useCurrentUser();
  const openDmRoom = useOpenDmRoom();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!currentUser || currentUser.id === recipientId) {
    return null;
  }

  return (
    <div className="flex flex-col items-start gap-1">
      <Button
        type="button"
        size="sm"
        variant="outline"
        disabled={openDmRoom.isPending}
        onClick={() => {
          setErrorMessage(null);
          openDmRoom.mutate(
            { recipientId },
            {
              onSuccess: (room) => {
                void navigate(`/chat?roomId=${room.id}`);
              },
              onError: (err) => {
                setErrorMessage(
                  err instanceof Error ? err.message : 'Unable to open DM'
                );
              },
            }
          );
        }}
      >
        <MessageSquare className="size-3.5" />
        {openDmRoom.isPending ? 'Opening...' : 'Message'}
      </Button>
      {errorMessage && (
        <span className="text-destructive text-xs">{errorMessage}</span>
      )}
    </div>
  );
}

export function MessageStudentButton({ recipientId }: { recipientId: string }) {
  if (!hasClerkPublishableKey()) {
    return null;
  }

  return <MessageStudentButtonInner recipientId={recipientId} />;
}
