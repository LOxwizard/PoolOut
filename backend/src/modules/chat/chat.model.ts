import { Schema, model, type Types } from 'mongoose';
import type {
  PopulatedUserRef,
  SessionMemberSummary,
  SessionStatus,
} from '../sessions/sessions.model';

export type ChatRoomType = 'session' | 'dm';

export interface ChatRoomUserState {
  userId: Types.ObjectId;
  clearedAt: Date;
  hidden: boolean;
}

export interface IChatRoom {
  type: ChatRoomType;
  sessionId?: Types.ObjectId;
  dmKey?: string;
  participants: Types.ObjectId[];
  userStates?: ChatRoomUserState[];
  lastMessageAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface IMessage {
  roomId: Types.ObjectId;
  senderId: Types.ObjectId;
  content: string;
  deletedForUserIds: Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

export interface PopulatedChatSessionRef {
  _id: Types.ObjectId;
  title?: string;
  status?: SessionStatus;
}

export interface PopulatedChatRoomLean {
  _id: Types.ObjectId;
  type: ChatRoomType;
  sessionId?: PopulatedChatSessionRef | null;
  participants: PopulatedUserRef[];
  userStates?: Array<{
    userId: Types.ObjectId;
    clearedAt: Date;
    hidden: boolean;
  }>;
  lastMessageAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface PopulatedMessageLean {
  _id: Types.ObjectId;
  roomId: Types.ObjectId;
  senderId: PopulatedUserRef | Types.ObjectId;
  content: string;
  createdAt: Date;
}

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

export interface ChatMessageDto {
  id: string;
  roomId: string;
  senderId: string;
  sender?: SessionMemberSummary;
  content: string;
  createdAt: string;
}

const chatRoomSchema = new Schema<IChatRoom>(
  {
    type: {
      type: String,
      enum: ['session', 'dm'],
      required: true,
      index: true,
    },
    sessionId: {
      type: Schema.Types.ObjectId,
      ref: 'ProjectSession',
      required: false,
    },
    dmKey: {
      type: String,
      trim: true,
      required: false,
    },
    participants: {
      type: [
        {
          type: Schema.Types.ObjectId,
          ref: 'User',
        },
      ],
      required: true,
      default: [],
    },
    userStates: {
      type: [
        {
          userId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
          },
          clearedAt: {
            type: Date,
            required: true,
          },
          hidden: {
            type: Boolean,
            default: false,
          },
        },
      ],
      default: [],
    },
    lastMessageAt: {
      type: Date,
      required: false,
    },
  },
  {
    timestamps: true,
  }
);

chatRoomSchema.index(
  { sessionId: 1 },
  {
    unique: true,
    partialFilterExpression: { type: 'session' },
  }
);
chatRoomSchema.index(
  { dmKey: 1 },
  {
    unique: true,
    partialFilterExpression: { type: 'dm' },
  }
);
chatRoomSchema.index({ participants: 1, lastMessageAt: -1, updatedAt: -1 });

const messageSchema = new Schema<IMessage>(
  {
    roomId: {
      type: Schema.Types.ObjectId,
      ref: 'ChatRoom',
      required: true,
      index: true,
    },
    senderId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    content: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },
    deletedForUserIds: {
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

messageSchema.index({ roomId: 1, createdAt: -1 });

export const ChatRoomModel = model<IChatRoom>('ChatRoom', chatRoomSchema);
export const MessageModel = model<IMessage>('Message', messageSchema);

function mapMember(user: PopulatedUserRef): SessionMemberSummary {
  return {
    id: user._id.toString(),
    name: user.name?.trim() || 'PoolOut Student',
    avatarUrl: user.avatarUrl ?? '',
    college: user.college ?? '',
    branch: user.branch ?? '',
  };
}

export function toChatRoomDto(doc: PopulatedChatRoomLean): ChatRoomDto {
  const participants = (doc.participants ?? [])
    .filter((member): member is PopulatedUserRef => Boolean(member && member._id))
    .map(mapMember);

  const session =
    doc.type === 'session' && doc.sessionId && doc.sessionId._id
      ? {
          id: doc.sessionId._id.toString(),
          title: doc.sessionId.title?.trim() || 'Project Pool',
          status: doc.sessionId.status ?? 'open',
        }
      : null;

  return {
    id: doc._id.toString(),
    type: doc.type,
    session,
    participants,
    lastMessageAt: doc.lastMessageAt ? doc.lastMessageAt.toISOString() : null,
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  };
}

function isPopulatedUser(
  ref: PopulatedUserRef | Types.ObjectId
): ref is PopulatedUserRef {
  return typeof ref === 'object' && ref !== null && 'name' in ref;
}

export function toChatMessageDto(doc: PopulatedMessageLean): ChatMessageDto {
  const senderId = isPopulatedUser(doc.senderId)
    ? doc.senderId._id.toString()
    : doc.senderId.toString();

  return {
    id: doc._id.toString(),
    roomId: doc.roomId.toString(),
    senderId,
    sender: isPopulatedUser(doc.senderId) ? mapMember(doc.senderId) : undefined,
    content: doc.content,
    createdAt: doc.createdAt.toISOString(),
  };
}
