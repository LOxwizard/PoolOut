import { AppError } from '../../utils/AppError';
import type { PaginationMeta } from '../../utils/apiResponse';
import { escapeRegex, normalizeUniqueTags } from '../../utils/commonSchemas';
import { getAcceptedConnectedUserIds } from '../connections/connections.service';
import { ProjectSessionModel } from '../sessions/sessions.model';
import { UserModel } from '../users/users.model';
import {
  type PersonalizedMatchReason,
  type PopulatedUpdateLean,
  ProjectUpdateModel,
  type UpdateDto,
  toUpdateDto,
} from './updates.model';
import type { CreateUpdateInput, ListUpdatesQuery } from './updates.schema';

const SESSION_POPULATE_FIELDS = 'title status neededSkills techStack';
const AUTHOR_POPULATE_FIELDS = 'name avatarUrl college branch';

async function findPopulatedUpdateById(
  updateId: string
): Promise<PopulatedUpdateLean | null> {
  return ProjectUpdateModel.findById(updateId)
    .populate('sessionId', SESSION_POPULATE_FIELDS)
    .populate('authorId', AUTHOR_POPULATE_FIELDS)
    .lean<PopulatedUpdateLean | null>();
}

function buildTextTagFilters(query: ListUpdatesQuery): Record<string, unknown>[] {
  const conditions: Record<string, unknown>[] = [];

  if (query.sessionId) {
    conditions.push({ sessionId: query.sessionId });
  }

  if (query.tag) {
    conditions.push({
      tags: {
        $regex: `^${escapeRegex(query.tag)}$`,
        $options: 'i',
      },
    });
  }

  if (query.q) {
    const pattern = escapeRegex(query.q);
    conditions.push({
      $or: [
        { title: { $regex: pattern, $options: 'i' } },
        { content: { $regex: pattern, $options: 'i' } },
      ],
    });
  }

  return conditions;
}

export async function listUpdates(
  query: ListUpdatesQuery
): Promise<{ items: UpdateDto[]; meta: PaginationMeta }> {
  const conditions = buildTextTagFilters(query);
  const filter: Record<string, unknown> =
    conditions.length > 0 ? { $and: conditions } : {};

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
      .map((doc) => toUpdateDto(doc)),
    meta: {
      page: query.page,
      limit: query.limit,
      total,
    },
  };
}

export async function listPersonalizedUpdates(
  userId: string,
  query: ListUpdatesQuery
): Promise<{ items: UpdateDto[]; meta: PaginationMeta }> {
  const [user, connectedUserIds, mySessions] = await Promise.all([
    UserModel.findById(userId).select('skills').lean<{ skills?: string[] } | null>(),
    getAcceptedConnectedUserIds(userId),
    ProjectSessionModel.find({
      $or: [{ leadId: userId }, { collaborators: userId }],
    })
      .select('_id')
      .lean<Array<{ _id: { toString(): string } }>>(),
  ]);

  const userSkills = (user?.skills ?? [])
    .map((s) => s.trim())
    .filter(Boolean);
  const userSkillMap = new Map<string, string>(
    userSkills.map((s) => [s.toLowerCase(), s])
  );

  const skillRegexes = userSkills.map(
    (skill) => new RegExp(`^${escapeRegex(skill)}$`, 'i')
  );

  const skillMatchedSessions =
    skillRegexes.length > 0
      ? await ProjectSessionModel.find({
          $or: [
            { neededSkills: { $in: skillRegexes } },
            { techStack: { $in: skillRegexes } },
          ],
        })
          .select('_id')
          .lean<Array<{ _id: { toString(): string } }>>()
      : [];

  const connectedSet = new Set(connectedUserIds);
  const mySessionIds = mySessions.map((s) => s._id.toString());
  const mySessionSet = new Set(mySessionIds);
  const skillSessionIds = skillMatchedSessions.map((s) => s._id.toString());

  const personalOr: Record<string, unknown>[] = [];
  if (connectedUserIds.length > 0) {
    personalOr.push({ authorId: { $in: connectedUserIds } });
  }
  if (mySessionIds.length > 0) {
    personalOr.push({ sessionId: { $in: mySessionIds } });
  }
  if (skillSessionIds.length > 0) {
    personalOr.push({ sessionId: { $in: skillSessionIds } });
  }
  if (skillRegexes.length > 0) {
    personalOr.push({ tags: { $in: skillRegexes } });
  }

  if (personalOr.length === 0) {
    return {
      items: [],
      meta: {
        page: query.page,
        limit: query.limit,
        total: 0,
      },
    };
  }

  const conditions = [{ $or: personalOr }, ...buildTextTagFilters(query)];
  const filter = { $and: conditions };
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

  const items = docs
    .filter((doc) => Boolean(doc.sessionId && doc.authorId))
    .map((doc) => {
      const matchReasons: PersonalizedMatchReason[] = [];
      const authorId = doc.authorId?._id.toString() ?? '';
      const sessionId = doc.sessionId?._id.toString() ?? '';

      if (connectedSet.has(authorId)) {
        matchReasons.push('connection');
      }
      if (mySessionSet.has(sessionId)) {
        matchReasons.push('my-session');
      }

      const candidateTags = [
        ...(doc.tags ?? []),
        ...(doc.sessionId?.neededSkills ?? []),
        ...(doc.sessionId?.techStack ?? []),
      ];
      const matchedSkillsSet = new Set<string>();
      for (const rawTag of candidateTags) {
        const matched = userSkillMap.get(rawTag.trim().toLowerCase());
        if (matched) {
          matchedSkillsSet.add(matched);
        }
      }

      if (matchedSkillsSet.size > 0) {
        matchReasons.push('skill');
      }

      return toUpdateDto(doc, {
        matchReasons,
        matchedSkills: Array.from(matchedSkillsSet),
      });
    });

  return {
    items,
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
