import type { ChatRoomDto } from '@/types/chat';

export function getRoomDisplayTitle(
  room: ChatRoomDto,
  currentUserId: string
): string {
  if (room.type === 'session') {
    return room.session?.title || 'Project Session Chat';
  }

  const peer = room.participants.find((p) => p.id !== currentUserId);
  return peer?.name || 'Direct Message';
}
