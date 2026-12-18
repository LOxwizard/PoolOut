import { AppError } from '../../utils/AppError';
import type { PaginationMeta } from '../../utils/apiResponse';
import { escapeRegex, normalizeUniqueTags } from '../../utils/commonSchemas';
import { ensureSessionChatRoomForParticipants } from '../chat/chat.service';
import {
  type PopulatedSessionLean,
  ProjectSessionModel,
  type SessionDto,
  toSessionDto,
} from './sessions.model';
import type {
  CreateSessionInput,
  ListSessionsQuery,
  UpdateSessionInput,
} from './sessions.schema';

const MEMBER_POPULATE_FIELDS = 'name avatarUrl college branch';

async function findPopulatedSessionById(
  sessionId: string
): Promise<PopulatedSessionLean | null> {
  return ProjectSessionModel.findById(sessionId)
    .populate('leadId', MEMBER_POPULATE_FIELDS)
    .populate('collaborators', MEMBER_POPULATE_FIELDS)
    .lean<PopulatedSessionLean | null>();
}

export async function listSessions(
  query: ListSessionsQuery
): Promise<{ items: SessionDto[]; meta: PaginationMeta }> {
  const filter: Record<string, unknown> = {};

  if (query.status) {
    filter.status = query.status;
  }

  if (query.leadId) {
    filter.leadId = query.leadId;
  }

  if (query.skill) {
    filter.neededSkills = {
      $regex: `^${escapeRegex(query.skill)}$`,
      $options: 'i',
    };
  }

  if (query.tech) {
    filter.techStack = {
      $regex: `^${escapeRegex(query.tech)}$`,
      $options: 'i',
    };
  }

  if (query.q) {
    const pattern = escapeRegex(query.q);
    filter.$or = [
      { title: { $regex: pattern, $options: 'i' } },
      { summary: { $regex: pattern, $options: 'i' } },
    ];
  }

  const skip = (query.page - 1) * query.limit;

  const [docs, total] = await Promise.all([
    ProjectSessionModel.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(query.limit)
      .populate('leadId', MEMBER_POPULATE_FIELDS)
      .populate('collaborators', MEMBER_POPULATE_FIELDS)
      .lean<PopulatedSessionLean[]>(),
    ProjectSessionModel.countDocuments(filter),
  ]);

  return {
    items: docs.map(toSessionDto),
    meta: {
      page: query.page,
      limit: query.limit,
      total,
    },
  };
}

export async function listMySessions(userId: string): Promise<SessionDto[]> {
  const docs = await ProjectSessionModel.find({
    $or: [{ leadId: userId }, { collaborators: userId }],
  })
    .sort({ updatedAt: -1 })
    .limit(50)
    .populate('leadId', MEMBER_POPULATE_FIELDS)
    .populate('collaborators', MEMBER_POPULATE_FIELDS)
    .lean<PopulatedSessionLean[]>();

  return docs.map(toSessionDto);
}

export async function getSessionById(sessionId: string): Promise<SessionDto> {
  const doc = await findPopulatedSessionById(sessionId);
  if (!doc) {
    throw new AppError(404, 'SESSION_NOT_FOUND', 'Project session not found');
  }

  return toSessionDto(doc);
}

export async function createSession(
  leadId: string,
  input: CreateSessionInput
): Promise<SessionDto> {
  const created = await ProjectSessionModel.create({
    leadId,
    title: input.title,
    summary: input.summary,
    description: input.description,
    techStack: normalizeUniqueTags(input.techStack),
    neededRoles: normalizeUniqueTags(input.neededRoles),
    neededSkills: normalizeUniqueTags(input.neededSkills),
    status: input.status,
    collaborators: [],
  });

  const populated = await findPopulatedSessionById(created._id.toString());
  if (!populated) {
    throw new AppError(
      500,
      'SESSION_CREATE_FAILED',
      'Failed to load newly created session'
    );
  }

  await ensureSessionChatRoomForParticipants(created._id.toString(), [leadId]);

  return toSessionDto(populated);
}

export async function updateSession(
  sessionId: string,
  requesterUserId: string,
  input: UpdateSessionInput
): Promise<SessionDto> {
  const existing = await ProjectSessionModel.findById(sessionId)
    .select('leadId')
    .lean<{ _id: unknown; leadId: { toString(): string } } | null>();

  if (!existing) {
    throw new AppError(404, 'SESSION_NOT_FOUND', 'Project session not found');
  }

  if (existing.leadId.toString() !== requesterUserId) {
    throw new AppError(
      403,
      'FORBIDDEN',
      'Only the session lead can update this project session'
    );
  }

  const updateFields: Record<string, unknown> = {};
  if (input.title !== undefined) {
    updateFields.title = input.title;
  }
  if (input.summary !== undefined) {
    updateFields.summary = input.summary;
  }
  if (input.description !== undefined) {
    updateFields.description = input.description;
  }
  if (input.techStack !== undefined) {
    updateFields.techStack = normalizeUniqueTags(input.techStack);
  }
  if (input.neededRoles !== undefined) {
    updateFields.neededRoles = normalizeUniqueTags(input.neededRoles);
  }
  if (input.neededSkills !== undefined) {
    updateFields.neededSkills = normalizeUniqueTags(input.neededSkills);
  }
  if (input.status !== undefined) {
    updateFields.status = input.status;
  }

  const updated = await ProjectSessionModel.findByIdAndUpdate(
    sessionId,
    { $set: updateFields },
    { returnDocument: 'after', runValidators: true }
  )
    .populate('leadId', MEMBER_POPULATE_FIELDS)
    .populate('collaborators', MEMBER_POPULATE_FIELDS)
    .lean<PopulatedSessionLean | null>();

  if (!updated) {
    throw new AppError(404, 'SESSION_NOT_FOUND', 'Project session not found');
  }

  return toSessionDto(updated);
}
