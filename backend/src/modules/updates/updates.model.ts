import { Schema, model, type Types } from 'mongoose';
import type {
  PopulatedUserRef,
  SessionMemberSummary,
  SessionStatus,
} from '../sessions/sessions.model';

export interface IProjectUpdate {
  sessionId: Types.ObjectId;
  authorId: Types.ObjectId;
  title: string;
  content: string;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface PopulatedSessionSummaryRef {
  _id: Types.ObjectId;
  title?: string;
  status?: SessionStatus;
  neededSkills?: string[];
  techStack?: string[];
}

export interface PopulatedUpdateLean {
  _id: Types.ObjectId;
  sessionId: PopulatedSessionSummaryRef | null;
  authorId: PopulatedUserRef | null;
  title: string;
  content: string;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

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

const projectUpdateSchema = new Schema<IProjectUpdate>(
  {
    sessionId: {
      type: Schema.Types.ObjectId,
      ref: 'ProjectSession',
      required: true,
      index: true,
    },
    authorId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      trim: true,
      maxlength: 120,
      default: '',
    },
    content: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },
    tags: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

projectUpdateSchema.index({ createdAt: -1 });
projectUpdateSchema.index({ sessionId: 1, createdAt: -1 });
projectUpdateSchema.index({ tags: 1 });

export const ProjectUpdateModel = model<IProjectUpdate>(
  'ProjectUpdate',
  projectUpdateSchema
);

export function toUpdateDto(
  doc: PopulatedUpdateLean,
  personalization?: {
    matchReasons: PersonalizedMatchReason[];
    matchedSkills: string[];
  }
): UpdateDto {
  const sessionRef = doc.sessionId;
  const authorRef = doc.authorId;

  return {
    id: doc._id.toString(),
    session: {
      id: sessionRef?._id.toString() ?? '',
      title: sessionRef?.title?.trim() || 'Project Session',
      status: sessionRef?.status ?? 'open',
      neededSkills: sessionRef?.neededSkills ?? [],
    },
    author: {
      id: authorRef?._id.toString() ?? '',
      name: authorRef?.name?.trim() || 'PoolOut Student',
      avatarUrl: authorRef?.avatarUrl ?? '',
      college: authorRef?.college ?? '',
      branch: authorRef?.branch ?? '',
    },
    title: doc.title,
    content: doc.content,
    tags: doc.tags,
    ...(personalization
      ? {
          matchReasons: personalization.matchReasons,
          matchedSkills: personalization.matchedSkills,
        }
      : {}),
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  };
}
