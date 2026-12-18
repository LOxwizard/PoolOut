export type ConnectionStatus = 'pending' | 'accepted' | 'declined';

export interface ConnectionUserSummary {
  id: string;
  name: string;
  avatarUrl: string;
  headline: string;
  college: string;
  branch: string;
  skills: string[];
}

export interface ConnectionDto {
  id: string;
  requester: ConnectionUserSummary;
  recipient: ConnectionUserSummary;
  status: ConnectionStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ConnectionRelationshipDto {
  status: 'none' | ConnectionStatus;
  direction: 'incoming' | 'outgoing' | null;
  connectionId: string | null;
}
