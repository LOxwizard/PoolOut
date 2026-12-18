import { Schema, model, type Types } from 'mongoose';

export type SessionStatus = 'open' | 'in-progress' | 'closed';

export interface IProjectSession {
  leadId: Types.ObjectId;
  title: string;
  summary: string;
  description: string;
  techStack: string[];
  neededRoles: string[];
  neededSkills: string[];
  status: SessionStatus;
  collaborators: Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

export interface SessionMemberSummary {
  id: string;
  name: string;
  avatarUrl: string;
  college: string;
  branch: string;
}

export interface PopulatedUserRef {
  _id: Types.ObjectId;
  name?: string;
  avatarUrl?: string;
  college?: string;
  branch?: string;
}

export interface PopulatedSessionLean {
  _id: Types.ObjectId;
  leadId: PopulatedUserRef;
  title: string;
  summary: string;
  description: string;
  techStack: string[];
  neededRoles: string[];
  neededSkills: string[];
  status: SessionStatus;
  collaborators: PopulatedUserRef[];
  createdAt: Date;
  updatedAt: Date;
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

const projectSessionSchema = new Schema<IProjectSession>(
  {
    leadId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    summary: {
      type: String,
      required: true,
      trim: true,
      maxlength: 280,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 4000,
    },
    techStack: {
      type: [String],
      default: [],
    },
    neededRoles: {
      type: [String],
      default: [],
    },
    neededSkills: {
      type: [String],
      default: [],
    },
    status: {
      type: String,
      enum: ['open', 'in-progress', 'closed'],
      default: 'open',
      index: true,
    },
    collaborators: {
      type: [
        {
          type: Schema.Types.ObjectId,
          ref: 'User',
        },
      ],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

projectSessionSchema.index({ status: 1, createdAt: -1 });
projectSessionSchema.index({ leadId: 1, createdAt: -1 });
projectSessionSchema.index({ neededSkills: 1 });
projectSessionSchema.index({ techStack: 1 });

export const ProjectSessionModel = model<IProjectSession>(
  'ProjectSession',
  projectSessionSchema
);

function toMemberSummary(user: PopulatedUserRef): SessionMemberSummary {
  return {
    id: user._id.toString(),
    name: user.name?.trim() || 'PoolOut Student',
    avatarUrl: user.avatarUrl ?? '',
    college: user.college ?? '',
    branch: user.branch ?? '',
  };
}

export function toSessionDto(doc: PopulatedSessionLean): SessionDto {
  const collaborators = (doc.collaborators ?? [])
    .filter((member): member is PopulatedUserRef => Boolean(member && member._id))
    .map(toMemberSummary);

  return {
    id: doc._id.toString(),
    lead: toMemberSummary(doc.leadId),
    title: doc.title,
    summary: doc.summary,
    description: doc.description,
    techStack: doc.techStack,
    neededRoles: doc.neededRoles,
    neededSkills: doc.neededSkills,
    status: doc.status,
    collaborators,
    collaboratorCount: collaborators.length,
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  };
}
