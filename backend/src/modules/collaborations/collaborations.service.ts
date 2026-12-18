import { AppError } from '../../utils/AppError';
import { ensureSessionChatRoomForParticipants } from '../chat/chat.service';
import { ProjectSessionModel } from '../sessions/sessions.model';
import {
  CollaborationRequestModel,
  type CollaborationRequestDto,
  type PopulatedCollaborationLean,
  toCollaborationDto,
} from './collaborations.model';
import type {
  CreateCollaborationInput,
  ListIncomingQuery,
  ListOutgoingQuery,
  RespondCollaborationInput,
} from './collaborations.schema';

const SESSION_POPULATE_FIELDS = 'title status leadId';
const APPLICANT_POPULATE_FIELDS = 'name avatarUrl college branch skills';

async function findPopulatedRequestById(
  requestId: string
): Promise<PopulatedCollaborationLean | null> {
  return CollaborationRequestModel.findById(requestId)
    .populate('sessionId', SESSION_POPULATE_FIELDS)
    .populate('applicantId', APPLICANT_POPULATE_FIELDS)
    .lean<PopulatedCollaborationLean | null>();
}

export async function createCollaborationRequest(
  applicantId: string,
  input: CreateCollaborationInput
): Promise<CollaborationRequestDto> {
  const session = await ProjectSessionModel.findById(input.sessionId)
    .select('leadId status collaborators')
    .lean<{
      _id: unknown;
      leadId: { toString(): string };
      status: string;
      collaborators: Array<{ toString(): string }>;
    } | null>();

  if (!session) {
    throw new AppError(404, 'SESSION_NOT_FOUND', 'Project session not found');
  }

  if (session.status === 'closed') {
    throw new AppError(
      400,
      'SESSION_CLOSED',
      'Cannot request to join a closed project session'
    );
  }

  if (session.leadId.toString() === applicantId) {
    throw new AppError(
      400,
      'SELF_COLLABORATION',
      'Project leads cannot request to join their own session'
    );
  }

  const alreadyCollaborator = session.collaborators.some(
    (memberId) => memberId.toString() === applicantId
  );
  if (alreadyCollaborator) {
    throw new AppError(
      409,
      'ALREADY_COLLABORATOR',
      'You are already a collaborator on this session'
    );
  }

  const existingPending = await CollaborationRequestModel.findOne({
    sessionId: input.sessionId,
    applicantId,
    status: 'pending',
  })
    .select('_id')
    .lean();

  if (existingPending) {
    throw new AppError(
      409,
      'DUPLICATE_REQUEST',
      'You already have a pending collaboration request for this session'
    );
  }

  const created = await CollaborationRequestModel.create({
    sessionId: input.sessionId,
    applicantId,
    roleAppliedFor: input.roleAppliedFor,
    pitchMessage: input.pitchMessage,
    status: 'pending',
  });

  const populated = await findPopulatedRequestById(created._id.toString());
  if (!populated) {
    throw new AppError(
      500,
      'COLLABORATION_CREATE_FAILED',
      'Failed to load newly created collaboration request'
    );
  }

  return toCollaborationDto(populated);
}

export async function listOutgoingRequests(
  applicantId: string,
  query: ListOutgoingQuery
): Promise<CollaborationRequestDto[]> {
  const filter: Record<string, unknown> = { applicantId };
  if (query.status) {
    filter.status = query.status;
  }

  const docs = await CollaborationRequestModel.find(filter)
    .sort({ createdAt: -1 })
    .limit(50)
    .populate('sessionId', SESSION_POPULATE_FIELDS)
    .populate('applicantId', APPLICANT_POPULATE_FIELDS)
    .lean<PopulatedCollaborationLean[]>();

  return docs
    .filter((doc) => Boolean(doc.sessionId && doc.applicantId))
    .map(toCollaborationDto);
}

export async function listIncomingRequests(
  leadId: string,
  query: ListIncomingQuery
): Promise<CollaborationRequestDto[]> {
  const filter: Record<string, unknown> = {};

  if (query.sessionId) {
    const session = await ProjectSessionModel.findById(query.sessionId)
      .select('leadId')
      .lean<{ _id: unknown; leadId: { toString(): string } } | null>();

    if (!session) {
      throw new AppError(404, 'SESSION_NOT_FOUND', 'Project session not found');
    }

    if (session.leadId.toString() !== leadId) {
      throw new AppError(
        403,
        'FORBIDDEN',
        'Only the session lead can view incoming requests for this session'
      );
    }

    filter.sessionId = query.sessionId;
  } else {
    const ledSessions = await ProjectSessionModel.find({ leadId })
      .select('_id')
      .lean<Array<{ _id: unknown }>>();

    if (ledSessions.length === 0) {
      return [];
    }

    filter.sessionId = { $in: ledSessions.map((s) => s._id) };
  }

  if (query.status) {
    filter.status = query.status;
  }

  const docs = await CollaborationRequestModel.find(filter)
    .sort({ createdAt: -1 })
    .limit(50)
    .populate('sessionId', SESSION_POPULATE_FIELDS)
    .populate('applicantId', APPLICANT_POPULATE_FIELDS)
    .lean<PopulatedCollaborationLean[]>();

  return docs
    .filter((doc) => Boolean(doc.sessionId && doc.applicantId))
    .map(toCollaborationDto);
}

export async function respondToCollaborationRequest(
  requestId: string,
  requesterUserId: string,
  input: RespondCollaborationInput
): Promise<CollaborationRequestDto> {
  const existing = await CollaborationRequestModel.findById(requestId)
    .select('sessionId applicantId status')
    .lean<{
      _id: unknown;
      sessionId: { toString(): string };
      applicantId: { toString(): string };
      status: string;
    } | null>();

  if (!existing) {
    throw new AppError(
      404,
      'COLLABORATION_NOT_FOUND',
      'Collaboration request not found'
    );
  }

  const session = await ProjectSessionModel.findById(existing.sessionId)
    .select('leadId status')
    .lean<{
      _id: unknown;
      leadId: { toString(): string };
      status: string;
    } | null>();

  if (!session) {
    throw new AppError(404, 'SESSION_NOT_FOUND', 'Project session not found');
  }

  if (session.leadId.toString() !== requesterUserId) {
    throw new AppError(
      403,
      'FORBIDDEN',
      'Only the session lead can review collaboration requests'
    );
  }

  if (existing.status !== 'pending') {
    throw new AppError(
      400,
      'INVALID_TRANSITION',
      'Collaboration request has already been reviewed'
    );
  }

  if (input.status === 'accepted' && session.status === 'closed') {
    throw new AppError(
      400,
      'SESSION_CLOSED',
      'Cannot accept collaboration requests into a closed session'
    );
  }

  const updated = await CollaborationRequestModel.findOneAndUpdate(
    { _id: requestId, status: 'pending' },
    { $set: { status: input.status } },
    { returnDocument: 'after' }
  )
    .populate('sessionId', SESSION_POPULATE_FIELDS)
    .populate('applicantId', APPLICANT_POPULATE_FIELDS)
    .lean<PopulatedCollaborationLean | null>();

  if (!updated) {
    throw new AppError(
      400,
      'INVALID_TRANSITION',
      'Collaboration request has already been reviewed'
    );
  }

  if (input.status === 'accepted') {
    await ProjectSessionModel.findByIdAndUpdate(existing.sessionId, {
      $addToSet: { collaborators: existing.applicantId },
    });
    await ensureSessionChatRoomForParticipants(
      existing.sessionId.toString(),
      [session.leadId.toString(), existing.applicantId.toString()]
    );
  }

  return toCollaborationDto(updated);
}
