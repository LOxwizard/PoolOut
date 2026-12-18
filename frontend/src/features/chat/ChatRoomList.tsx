import { Layers, MessageCircle, Trash2 } from 'lucide-react';
import { getRoomDisplayTitle } from '@/features/chat/chatUtils';
import { SessionStatusBadge } from '@/features/sessions/SessionStatusBadge';
import { cn } from '@/lib/utils';
import type { ChatRoomDto } from '@/types/chat';

export interface ChatRoomListProps {
  rooms: ChatRoomDto[];
  currentUserId: string;
  selectedRoomId?: string;
  onSelectRoom: (roomId: string) => void;
  onRequestDeleteRoom?: (room: ChatRoomDto) => void;
}

export function ChatRoomList({
  rooms,
  currentUserId,
  selectedRoomId,
  onSelectRoom,
  onRequestDeleteRoom,
}: ChatRoomListProps) {
  if (rooms.length === 0) {
    return (
      <div className="text-muted-foreground p-4 text-sm">
        No conversations yet. Launch or join a project pool, or message a
        builder to start chatting.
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
          <div
            key={room.id}
            className={cn(
              'group hover:bg-accent/60 flex items-center gap-1 pr-2 transition-colors',
              isSelected && 'bg-accent'
            )}
          >
            <button
              type="button"
              onClick={() => onSelectRoom(room.id)}
              className="flex min-w-0 flex-1 flex-col gap-1.5 px-4 py-3 text-left"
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

            {onRequestDeleteRoom && (
              <button
                type="button"
                aria-label={`Delete chat ${title}`}
                title="Delete chat for me"
                onClick={(event) => {
                  event.stopPropagation();
                  onRequestDeleteRoom(room);
                }}
                className="text-muted-foreground hover:text-destructive rounded-md p-1.5 opacity-0 transition-opacity group-hover:opacity-100 focus:opacity-100"
              >
                <Trash2 className="size-3.5" />
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
