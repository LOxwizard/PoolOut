import type { SessionMemberSummary, SessionStatus } from '@/types/session';

export type ChatRoomType = 'session' | 'dm';

export interface ChatRoomSessionSummary {
  id: string;
  title: string;
  status: SessionStatus;
}

export interface ChatRoomDto {
  id: string;
  type: ChatRoomType;
  session: ChatRoomSessionSummary | null;
  participants: SessionMemberSummary[];
  lastMessageAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface OpenDmPayload {
  recipientId: string;
}
