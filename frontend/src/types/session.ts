export type SessionStatus = 'open' | 'in-progress' | 'closed';

export interface SessionMemberSummary {
  id: string;
  name: string;
  avatarUrl: string;
  college: string;
  branch: string;
}

export interface SessionDto {
  id: string;
  lead: SessionMemberSummary;
  title: string;
  summary: string;
  description: string;
  techStack: string[];
  neededRoles: string[];
  neededSkills: string[];
  status: SessionStatus;
  collaborators: SessionMemberSummary[];
  collaboratorCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface SessionListParams {
  page?: number;
  limit?: number;
  status?: SessionStatus;
  skill?: string;
  tech?: string;
  q?: string;
  leadId?: string;
}

export interface CreateSessionPayload {
  title: string;
  summary: string;
  description: string;
  techStack: string[];
  neededRoles: string[];
  neededSkills: string[];
  status: 'open' | 'in-progress';
}

export interface UpdateSessionPayload {
  title?: string;
  summary?: string;
  description?: string;
  techStack?: string[];
  neededRoles?: string[];
  neededSkills?: string[];
  status?: SessionStatus;
}
