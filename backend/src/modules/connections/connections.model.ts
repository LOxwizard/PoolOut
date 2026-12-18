import { Schema, model, type Types } from 'mongoose';

export type ConnectionStatus = 'pending' | 'accepted' | 'declined';

export interface IConnection {
  requesterId: Types.ObjectId;
  recipientId: Types.ObjectId;
  pairKey: string;
  status: ConnectionStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface PopulatedConnectionUserRef {
  _id: Types.ObjectId;
  name?: string;
  avatarUrl?: string;
  headline?: string;
  college?: string;
  branch?: string;
  skills?: string[];
}

export interface PopulatedConnectionLean {
  _id: Types.ObjectId;
  requesterId: PopulatedConnectionUserRef | null;
  recipientId: PopulatedConnectionUserRef | null;
  status: ConnectionStatus;
  createdAt: Date;
  updatedAt: Date;
}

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

const connectionSchema = new Schema<IConnection>(
  {
    requesterId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    recipientId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    pairKey: {
      type: String,
      required: true,
      unique: true,
      trim: true,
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

connectionSchema.index({ requesterId: 1, status: 1, updatedAt: -1 });
connectionSchema.index({ recipientId: 1, status: 1, updatedAt: -1 });

export const ConnectionModel = model<IConnection>(
  'Connection',
  connectionSchema
);

function mapConnectionUser(
  user: PopulatedConnectionUserRef | null
): ConnectionUserSummary {
  return {
    id: user?._id.toString() ?? '',
    name: user?.name?.trim() || 'PoolOut Student',
    avatarUrl: user?.avatarUrl ?? '',
    headline: user?.headline ?? '',
    college: user?.college ?? '',
    branch: user?.branch ?? '',
    skills: user?.skills ?? [],
  };
}

export function toConnectionDto(doc: PopulatedConnectionLean): ConnectionDto {
  return {
    id: doc._id.toString(),
    requester: mapConnectionUser(doc.requesterId),
    recipient: mapConnectionUser(doc.recipientId),
    status: doc.status,
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  };
}
