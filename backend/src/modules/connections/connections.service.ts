import { AppError } from '../../utils/AppError';
import { UserModel } from '../users/users.model';
import {
  type ConnectionDto,
  ConnectionModel,
  type ConnectionStatus,
  type PopulatedConnectionLean,
  toConnectionDto,
} from './connections.model';
import type { ListConnectionsQuery } from './connections.schema';

const USER_POPULATE_FIELDS = 'name avatarUrl headline college branch skills';

function buildPairKey(userA: string, userB: string): string {
  return [userA, userB].sort().join(':');
}

async function findPopulatedConnectionById(
  connectionId: string
): Promise<PopulatedConnectionLean | null> {
  return ConnectionModel.findById(connectionId)
    .populate('requesterId', USER_POPULATE_FIELDS)
    .populate('recipientId', USER_POPULATE_FIELDS)
    .lean<PopulatedConnectionLean | null>();
}

export async function countAcceptedConnections(userId: string): Promise<number> {
  return ConnectionModel.countDocuments({
    status: 'accepted',
    $or: [{ requesterId: userId }, { recipientId: userId }],
  });
}

export async function getAcceptedConnectedUserIds(
  userId: string
): Promise<string[]> {
  const docs = await ConnectionModel.find({
    status: 'accepted',
    $or: [{ requesterId: userId }, { recipientId: userId }],
  })
    .select('requesterId recipientId')
    .lean<
      Array<{
        requesterId: { toString(): string };
        recipientId: { toString(): string };
      }>
    >();

  return docs.map((doc) => {
    const reqId = doc.requesterId.toString();
    const recId = doc.recipientId.toString();
    return reqId === userId ? recId : reqId;
  });
}

export async function sendConnectionRequest(
  requesterId: string,
  recipientId: string
): Promise<ConnectionDto> {
  if (requesterId === recipientId) {
    throw new AppError(
      400,
      'SELF_CONNECTION',
      'You cannot connect with yourself'
    );
  }

  const recipientExists = await UserModel.exists({ _id: recipientId });
  if (!recipientExists) {
    throw new AppError(404, 'USER_NOT_FOUND', 'Student profile not found');
  }

  const pairKey = buildPairKey(requesterId, recipientId);
  const existing = await ConnectionModel.findOne({ pairKey })
    .select('_id requesterId status')
    .lean<{
      _id: { toString(): string };
      requesterId: { toString(): string };
      status: ConnectionStatus;
    } | null>();

  if (existing) {
    if (existing.status === 'accepted') {
      throw new AppError(
        409,
        'ALREADY_CONNECTED',
        'You are already connected with this student'
      );
    }

    if (existing.status === 'pending') {
      throw new AppError(
        409,
        'CONNECTION_PENDING',
        existing.requesterId.toString() === requesterId
          ? 'Connection request already sent'
          : 'This student has already sent you a pending connection request'
      );
    }

    const reopened = await ConnectionModel.findByIdAndUpdate(
      existing._id,
      {
        $set: {
          requesterId,
          recipientId,
          status: 'pending',
        },
      },
      { returnDocument: 'after' }
    )
      .populate('requesterId', USER_POPULATE_FIELDS)
      .populate('recipientId', USER_POPULATE_FIELDS)
      .lean<PopulatedConnectionLean | null>();

    if (!reopened) {
      throw new AppError(
        500,
        'CONNECTION_CREATE_FAILED',
        'Failed to resend connection request'
      );
    }

    return toConnectionDto(reopened);
  }

  const created = await ConnectionModel.create({
    requesterId,
    recipientId,
    pairKey,
    status: 'pending',
  });

  const populated = await findPopulatedConnectionById(created._id.toString());
  if (!populated) {
    throw new AppError(
      500,
      'CONNECTION_CREATE_FAILED',
      'Failed to load newly created connection request'
    );
  }

  return toConnectionDto(populated);
}

export async function listMyConnections(
  userId: string,
  query: ListConnectionsQuery
): Promise<ConnectionDto[]> {
  const filter: Record<string, unknown> = {
    $or: [{ requesterId: userId }, { recipientId: userId }],
  };
  if (query.status) {
    filter.status = query.status;
  }

  const docs = await ConnectionModel.find(filter)
    .sort({ updatedAt: -1 })
    .limit(100)
    .populate('requesterId', USER_POPULATE_FIELDS)
    .populate('recipientId', USER_POPULATE_FIELDS)
    .lean<PopulatedConnectionLean[]>();

  return docs
    .filter((doc) => Boolean(doc.requesterId && doc.recipientId))
    .map(toConnectionDto);
}

export interface ConnectionRelationshipDto {
  status: 'none' | ConnectionStatus;
  direction: 'incoming' | 'outgoing' | null;
  connectionId: string | null;
}

export async function getConnectionStatusWithUser(
  currentUserId: string,
  targetUserId: string
): Promise<ConnectionRelationshipDto> {
  if (currentUserId === targetUserId) {
    return { status: 'none', direction: null, connectionId: null };
  }

  const pairKey = buildPairKey(currentUserId, targetUserId);
  const doc = await ConnectionModel.findOne({ pairKey })
    .select('_id requesterId status')
    .lean<{
      _id: { toString(): string };
      requesterId: { toString(): string };
      status: ConnectionStatus;
    } | null>();

  if (!doc) {
    return { status: 'none', direction: null, connectionId: null };
  }

  return {
    status: doc.status,
    direction:
      doc.requesterId.toString() === currentUserId ? 'outgoing' : 'incoming',
    connectionId: doc._id.toString(),
  };
}

export async function respondToConnection(
  connectionId: string,
  requesterUserId: string,
  status: 'accepted' | 'declined'
): Promise<ConnectionDto> {
  const existing = await ConnectionModel.findById(connectionId)
    .select('recipientId status')
    .lean<{
      _id: unknown;
      recipientId: { toString(): string };
      status: ConnectionStatus;
    } | null>();

  if (!existing) {
    throw new AppError(404, 'CONNECTION_NOT_FOUND', 'Connection not found');
  }

  if (existing.recipientId.toString() !== requesterUserId) {
    throw new AppError(
      403,
      'FORBIDDEN',
      'Only the recipient can accept or decline this connection request'
    );
  }

  if (existing.status !== 'pending') {
    throw new AppError(
      400,
      'INVALID_TRANSITION',
      'Connection request has already been reviewed'
    );
  }

  const updated = await ConnectionModel.findOneAndUpdate(
    { _id: connectionId, status: 'pending' },
    { $set: { status } },
    { returnDocument: 'after' }
  )
    .populate('requesterId', USER_POPULATE_FIELDS)
    .populate('recipientId', USER_POPULATE_FIELDS)
    .lean<PopulatedConnectionLean | null>();

  if (!updated) {
    throw new AppError(
      400,
      'INVALID_TRANSITION',
      'Connection request has already been reviewed'
    );
  }

  return toConnectionDto(updated);
}

export async function removeConnection(
  connectionId: string,
  requesterUserId: string
): Promise<{ id: string }> {
  const existing = await ConnectionModel.findById(connectionId)
    .select('requesterId recipientId')
    .lean<{
      _id: unknown;
      requesterId: { toString(): string };
      recipientId: { toString(): string };
    } | null>();

  if (!existing) {
    throw new AppError(404, 'CONNECTION_NOT_FOUND', 'Connection not found');
  }

  const isParticipant =
    existing.requesterId.toString() === requesterUserId ||
    existing.recipientId.toString() === requesterUserId;

  if (!isParticipant) {
    throw new AppError(
      403,
      'FORBIDDEN',
      'You are not part of this connection'
    );
  }

  await ConnectionModel.findByIdAndDelete(connectionId);
  return { id: connectionId };
}
