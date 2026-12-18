import { AppError } from '../../utils/AppError';
import type { PaginationMeta } from '../../utils/apiResponse';
import { ProjectSessionModel } from '../sessions/sessions.model';
import { UserModel } from '../users/users.model';
import {
  type ChatMessageDto,
  type ChatRoomDto,
  ChatRoomModel,
  MessageModel,
  type PopulatedChatRoomLean,
  type PopulatedMessageLean,
  toChatMessageDto,
  toChatRoomDto,
} from './chat.model';
import type { ListMessagesQuery } from './chat.schema';

const ROOM_SESSION_FIELDS = 'title status';
const MEMBER_POPULATE_FIELDS = 'name avatarUrl college branch';

function buildDmKey(userA: string, userB: string): string {
  return [userA, userB].sort().join(':');
}

async function findPopulatedRoomById(
  roomId: string
): Promise<PopulatedChatRoomLean | null> {
  return ChatRoomModel.findById(roomId)
    .populate('sessionId', ROOM_SESSION_FIELDS)
    .populate('participants', MEMBER_POPULATE_FIELDS)
    .lean<PopulatedChatRoomLean | null>();
}

export async function ensureSessionChatRoomForParticipants(
  sessionId: string,
  participantIds: string[]
): Promise<string> {
  const uniqueIds = Array.from(new Set(participantIds.filter(Boolean)));
  const room = await ChatRoomModel.findOneAndUpdate(
    { type: 'session', sessionId },
    {
      $setOnInsert: {
        type: 'session',
        sessionId,
      },
      $addToSet: {
        participants: { $each: uniqueIds },
      },
    },
    {
      upsert: true,
      returnDocument: 'after',
    }
  )
    .select('_id')
    .lean<{ _id: { toString(): string } } | null>();

  if (!room) {
    throw new AppError(
      500,
      'CHAT_ROOM_SYNC_FAILED',
      'Failed to synchronize session chat room'
    );
  }

  return room._id.toString();
}

export async function openSessionChatRoom(
  sessionId: string,
  requesterUserId: string
): Promise<ChatRoomDto> {
  const session = await ProjectSessionModel.findById(sessionId)
    .select('leadId collaborators')
    .lean<{
      _id: unknown;
      leadId: { toString(): string };
      collaborators: Array<{ toString(): string }>;
    } | null>();

  if (!session) {
    throw new AppError(404, 'SESSION_NOT_FOUND', 'Project session not found');
  }

  const participantIds = [
    session.leadId.toString(),
    ...session.collaborators.map((c) => c.toString()),
  ];

  if (!participantIds.includes(requesterUserId)) {
    throw new AppError(
      403,
      'FORBIDDEN',
      'Only the session lead and accepted collaborators can access session chat'
    );
  }

  const roomId = await ensureSessionChatRoomForParticipants(
    sessionId,
    participantIds
  );
  const populated = await findPopulatedRoomById(roomId);
  if (!populated) {
    throw new AppError(404, 'ROOM_NOT_FOUND', 'Chat room not found');
  }

  return toChatRoomDto(populated);
}

export async function openDmRoom(
  requesterUserId: string,
  recipientId: string
): Promise<ChatRoomDto> {
  if (requesterUserId === recipientId) {
    throw new AppError(
      400,
      'SELF_DM',
      'You cannot start a direct message with yourself'
    );
  }

  const recipientExists = await UserModel.exists({ _id: recipientId });
  if (!recipientExists) {
    throw new AppError(404, 'USER_NOT_FOUND', 'Recipient user not found');
  }

  const dmKey = buildDmKey(requesterUserId, recipientId);
  const participants = [requesterUserId, recipientId].sort();

  const room = await ChatRoomModel.findOneAndUpdate(
    { type: 'dm', dmKey },
    {
      $setOnInsert: {
        type: 'dm',
        dmKey,
        participants,
      },
    },
    {
      upsert: true,
      returnDocument: 'after',
    }
  )
    .select('_id')
    .lean<{ _id: { toString(): string } } | null>();

  if (!room) {
    throw new AppError(500, 'CHAT_ROOM_CREATE_FAILED', 'Failed to open DM room');
  }

  const populated = await findPopulatedRoomById(room._id.toString());
  if (!populated) {
    throw new AppError(404, 'ROOM_NOT_FOUND', 'Chat room not found');
  }

  return toChatRoomDto(populated);
}

export async function listUserChatRooms(userId: string): Promise<ChatRoomDto[]> {
  const memberSessions = await ProjectSessionModel.find({
    $or: [{ leadId: userId }, { collaborators: userId }],
  })
    .select('_id leadId collaborators')
    .limit(50)
    .lean<
      Array<{
        _id: { toString(): string };
        leadId: { toString(): string };
        collaborators: Array<{ toString(): string }>;
      }>
    >();

  if (memberSessions.length > 0) {
    await Promise.all(
      memberSessions.map((session) =>
        ensureSessionChatRoomForParticipants(session._id.toString(), [
          session.leadId.toString(),
          ...session.collaborators.map((c) => c.toString()),
        ])
      )
    );
  }

  const rooms = await ChatRoomModel.find({ participants: userId })
    .sort({ lastMessageAt: -1, updatedAt: -1 })
    .limit(50)
    .populate('sessionId', ROOM_SESSION_FIELDS)
    .populate('participants', MEMBER_POPULATE_FIELDS)
    .lean<PopulatedChatRoomLean[]>();

  return rooms.map(toChatRoomDto);
}

export async function verifyRoomParticipant(
  roomId: string,
  userId: string
): Promise<void> {
  const room = await ChatRoomModel.findById(roomId)
    .select('participants')
    .lean<{ _id: unknown; participants: Array<{ toString(): string }> } | null>();

  if (!room) {
    throw new AppError(404, 'ROOM_NOT_FOUND', 'Chat room not found');
  }

  const isMember = room.participants.some((id) => id.toString() === userId);
  if (!isMember) {
    throw new AppError(
      403,
      'FORBIDDEN',
      'You are not a participant of this chat room'
    );
  }
}

export async function listRoomMessages(
  roomId: string,
  requesterUserId: string,
  query: ListMessagesQuery
): Promise<{ items: ChatMessageDto[]; meta: PaginationMeta }> {
  await verifyRoomParticipant(roomId, requesterUserId);

  const skip = (query.page - 1) * query.limit;

  const [docs, total] = await Promise.all([
    MessageModel.find({ roomId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(query.limit)
      .populate('senderId', MEMBER_POPULATE_FIELDS)
      .lean<PopulatedMessageLean[]>(),
    MessageModel.countDocuments({ roomId }),
  ]);

  return {
    items: docs.reverse().map(toChatMessageDto),
    meta: {
      page: query.page,
      limit: query.limit,
      total,
    },
  };
}

export async function persistRoomMessage(
  roomId: string,
  senderId: string,
  content: string
): Promise<ChatMessageDto> {
  await verifyRoomParticipant(roomId, senderId);

  const created = await MessageModel.create({
    roomId,
    senderId,
    content,
  });

  await ChatRoomModel.findByIdAndUpdate(roomId, {
    $set: { lastMessageAt: created.createdAt },
  });

  const populated = await MessageModel.findById(created._id)
    .populate('senderId', MEMBER_POPULATE_FIELDS)
    .lean<PopulatedMessageLean | null>();

  if (!populated) {
    throw new AppError(
      500,
      'MESSAGE_CREATE_FAILED',
      'Failed to load saved message'
    );
  }

  return toChatMessageDto(populated);
}
