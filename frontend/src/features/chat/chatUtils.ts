import type { ChatRoomDto } from '@/types/chat';

export function getRoomDisplayTitle(
  room: ChatRoomDto,
  currentUserId: string
): string {
  if (room.type === 'session') {
    return room.session?.title || 'Project Pool Chat';
  }

  const peer = room.participants.find((member) => member.id !== currentUserId);
  return peer?.name || 'Direct Message';
}
