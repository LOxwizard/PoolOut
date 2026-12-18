import type { SessionMemberSummary, SessionStatus } from '@/types/session';

export interface UpdateSessionSummary {
  id: string;
  title: string;
  status: SessionStatus;
  neededSkills: string[];
}

export type PersonalizedMatchReason = 'connection' | 'my-session' | 'skill';

export interface UpdateDto {
  id: string;
  session: UpdateSessionSummary;
  author: SessionMemberSummary;
  title: string;
  content: string;
  tags: string[];
  matchReasons?: PersonalizedMatchReason[];
  matchedSkills?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface UpdateListParams {
  page?: number;
  limit?: number;
  sessionId?: string;
  tag?: string;
  q?: string;
}

export interface CreateUpdatePayload {
  sessionId: string;
  title?: string;
  content: string;
  tags: string[];
}
