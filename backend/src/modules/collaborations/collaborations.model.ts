import { Schema, model, type Types } from 'mongoose';
import type { SessionStatus } from '../sessions/sessions.model';

export type CollaborationStatus = 'pending' | 'accepted' | 'declined';

export interface ICollaborationRequest {
  sessionId: Types.ObjectId;
  applicantId: Types.ObjectId;
  roleAppliedFor: string;
  pitchMessage: string;
  status: CollaborationStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface PopulatedCollabSessionRef {
  _id: Types.ObjectId;
  title?: string;
  status?: SessionStatus;
  leadId?: Types.ObjectId;
}

export interface PopulatedApplicantRef {
  _id: Types.ObjectId;
  name?: string;
  avatarUrl?: string;
  college?: string;
  branch?: string;
  skills?: string[];
}

export interface PopulatedCollaborationLean {
  _id: Types.ObjectId;
  sessionId: PopulatedCollabSessionRef | null;
  applicantId: PopulatedApplicantRef | null;
  roleAppliedFor: string;
  pitchMessage: string;
  status: CollaborationStatus;
  createdAt: Date;
  updatedAt: Date;
}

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

const collaborationRequestSchema = new Schema<ICollaborationRequest>(
  {
    sessionId: {
      type: Schema.Types.ObjectId,
      ref: 'ProjectSession',
      required: true,
      index: true,
    },
    applicantId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    roleAppliedFor: {
      type: String,
      trim: true,
      maxlength: 60,
      default: '',
    },
    pitchMessage: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000,
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'declined'],
      default: 'pending',
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

collaborationRequestSchema.index(
  { sessionId: 1, applicantId: 1 },
  {
    unique: true,
    partialFilterExpression: { status: 'pending' },
  }
);
collaborationRequestSchema.index({ sessionId: 1, status: 1, createdAt: -1 });
collaborationRequestSchema.index({ applicantId: 1, createdAt: -1 });

export const CollaborationRequestModel = model<ICollaborationRequest>(
  'CollaborationRequest',
  collaborationRequestSchema
);

export function toCollaborationDto(
  doc: PopulatedCollaborationLean
): CollaborationRequestDto {
  const sessionRef = doc.sessionId;
  const applicantRef = doc.applicantId;

  return {
    id: doc._id.toString(),
    session: {
      id: sessionRef?._id.toString() ?? '',
      title: sessionRef?.title?.trim() || 'Project Session',
      status: sessionRef?.status ?? 'open',
      leadId: sessionRef?.leadId?.toString() ?? '',
    },
    applicant: {
      id: applicantRef?._id.toString() ?? '',
      name: applicantRef?.name?.trim() || 'PoolOut Student',
      avatarUrl: applicantRef?.avatarUrl ?? '',
      college: applicantRef?.college ?? '',
      branch: applicantRef?.branch ?? '',
      skills: applicantRef?.skills ?? [],
    },
    roleAppliedFor: doc.roleAppliedFor,
    pitchMessage: doc.pitchMessage,
    status: doc.status,
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  };
}
