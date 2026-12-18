import { AppError } from '../../utils/AppError';
import type { PaginationMeta } from '../../utils/apiResponse';
import { escapeRegex, normalizeUniqueTags } from '../../utils/commonSchemas';
import { ProjectSessionModel } from '../sessions/sessions.model';
import {
  type PopulatedUpdateLean,
  ProjectUpdateModel,
  type UpdateDto,
  toUpdateDto,
} from './updates.model';
import type { CreateUpdateInput, ListUpdatesQuery } from './updates.schema';

const SESSION_POPULATE_FIELDS = 'title status neededSkills';
const AUTHOR_POPULATE_FIELDS = 'name avatarUrl college branch';

async function findPopulatedUpdateById(
  updateId: string
): Promise<PopulatedUpdateLean | null> {
  return ProjectUpdateModel.findById(updateId)
    .populate('sessionId', SESSION_POPULATE_FIELDS)
    .populate('authorId', AUTHOR_POPULATE_FIELDS)
    .lean<PopulatedUpdateLean | null>();
}

export async function listUpdates(
  query: ListUpdatesQuery
): Promise<{ items: UpdateDto[]; meta: PaginationMeta }> {
  const filter: Record<string, unknown> = {};

  if (query.sessionId) {
    filter.sessionId = query.sessionId;
  }

  if (query.tag) {
    filter.tags = {
      $regex: `^${escapeRegex(query.tag)}$`,
      $options: 'i',
    };
  }

  if (query.q) {
    const pattern = escapeRegex(query.q);
    filter.$or = [
      { title: { $regex: pattern, $options: 'i' } },
      { content: { $regex: pattern, $options: 'i' } },
    ];
  }

  const skip = (query.page - 1) * query.limit;

  const [docs, total] = await Promise.all([
    ProjectUpdateModel.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(query.limit)
      .populate('sessionId', SESSION_POPULATE_FIELDS)
      .populate('authorId', AUTHOR_POPULATE_FIELDS)
      .lean<PopulatedUpdateLean[]>(),
    ProjectUpdateModel.countDocuments(filter),
  ]);

  return {
    items: docs
      .filter((doc) => Boolean(doc.sessionId && doc.authorId))
      .map(toUpdateDto),
    meta: {
      page: query.page,
      limit: query.limit,
      total,
    },
  };
}

export async function createUpdate(
  requesterUserId: string,
  input: CreateUpdateInput
): Promise<UpdateDto> {
  const session = await ProjectSessionModel.findById(input.sessionId)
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
      'Only the session lead can post progress updates'
    );
  }

  if (session.status === 'closed') {
    throw new AppError(
      400,
      'SESSION_CLOSED',
      'Cannot post updates to a closed project session'
    );
  }

  const created = await ProjectUpdateModel.create({
    sessionId: input.sessionId,
    authorId: requesterUserId,
    title: input.title,
    content: input.content,
    tags: normalizeUniqueTags(input.tags),
  });

  const populated = await findPopulatedUpdateById(created._id.toString());
  if (!populated) {
    throw new AppError(
      500,
      'UPDATE_CREATE_FAILED',
      'Failed to load newly created project update'
    );
  }

  return toUpdateDto(populated);
}

export async function deleteUpdate(
  updateId: string,
  requesterUserId: string
): Promise<{ id: string }> {
  const existing = await ProjectUpdateModel.findById(updateId)
    .select('authorId')
    .lean<{ _id: unknown; authorId: { toString(): string } } | null>();

  if (!existing) {
    throw new AppError(404, 'UPDATE_NOT_FOUND', 'Project update not found');
  }

  if (existing.authorId.toString() !== requesterUserId) {
    throw new AppError(
      403,
      'FORBIDDEN',
      'Only the update author can delete this update'
    );
  }

  await ProjectUpdateModel.findByIdAndDelete(updateId);
  return { id: updateId };
}
