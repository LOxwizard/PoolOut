import type { SessionStatus } from '@/types/session';

export type CollaborationStatus = 'pending' | 'accepted' | 'declined';

export interface CollaborationSessionSummary {
  id: string;
  title: string;
  status: SessionStatus;
  leadId: string;
}

export interface CollaborationApplicantSummary {
  id: string;
  name: string;
  avatarUrl: string;
  college: string;
  branch: string;
  skills: string[];
}

export interface CollaborationRequestDto {
  id: string;
  session: CollaborationSessionSummary;
  applicant: CollaborationApplicantSummary;
  roleAppliedFor: string;
  pitchMessage: string;
  status: CollaborationStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCollaborationPayload {
  sessionId: string;
  roleAppliedFor?: string;
  pitchMessage: string;
}

export interface RespondCollaborationPayload {
  requestId: string;
  status: 'accepted' | 'declined';
}
