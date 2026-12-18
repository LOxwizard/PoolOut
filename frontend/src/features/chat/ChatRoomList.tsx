import { Layers, MessageCircle } from 'lucide-react';
import { getRoomDisplayTitle } from '@/features/chat/chatUtils';
import { SessionStatusBadge } from '@/features/sessions/SessionStatusBadge';
import { cn } from '@/lib/utils';
import type { ChatRoomDto } from '@/types/chat';

export interface ChatRoomListProps {
  rooms: ChatRoomDto[];
  currentUserId: string;
  selectedRoomId?: string;
  onSelectRoom: (roomId: string) => void;
}

export function ChatRoomList({
  rooms,
  currentUserId,
  selectedRoomId,
  onSelectRoom,
}: ChatRoomListProps) {
  if (rooms.length === 0) {
    return (
      <div className="text-muted-foreground p-4 text-sm">
        No chat rooms yet. Host or join a project session, or message a project
        lead to start chatting.
      </div>
    );
  }

  return (
    <div className="divide-border/60 flex flex-col divide-y">
      {rooms.map((room) => {
        const isSelected = room.id === selectedRoomId;
        const title = getRoomDisplayTitle(room, currentUserId);
        const peer =
          room.type === 'dm'
            ? room.participants.find((p) => p.id !== currentUserId)
            : undefined;

        return (
          <button
            key={room.id}
            type="button"
            onClick={() => onSelectRoom(room.id)}
            className={cn(
              'hover:bg-accent/60 flex w-full flex-col gap-1.5 px-4 py-3 text-left transition-colors',
              isSelected && 'bg-accent'
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="flex min-w-0 items-center gap-2 text-sm font-medium">
                {room.type === 'session' ? (
                  <Layers className="text-muted-foreground size-4 shrink-0" />
                ) : (
                  <MessageCircle className="text-muted-foreground size-4 shrink-0" />
                )}
                <span className="truncate">{title}</span>
              </span>

              {room.type === 'session' && room.session && (
                <SessionStatusBadge status={room.session.status} />
              )}
            </div>

            <span className="text-muted-foreground truncate text-xs">
              {room.type === 'session'
                ? `${room.participants.length} participant${room.participants.length === 1 ? '' : 's'}`
                : peer?.college || 'Direct message'}
            </span>
          </button>
        );
      })}
    </div>
  );
}
