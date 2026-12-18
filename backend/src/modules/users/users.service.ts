import { createClerkClient } from '@clerk/express';
import { env } from '../../config/env';
import { AppError } from '../../utils/AppError';
import type { PaginationMeta } from '../../utils/apiResponse';
import { escapeRegex, normalizeUniqueTags } from '../../utils/commonSchemas';
import { ConnectionModel } from '../connections/connections.model';
import {
  type PublicUserDto,
  type UserDto,
  type UserLean,
  UserModel,
  toPublicUserDto,
  toUserDto,
} from './users.model';
import type { ListUsersQuery, UpdateProfileInput } from './users.schema';

const clerkClient = createClerkClient({
  secretKey: env.CLERK_SECRET_KEY,
  publishableKey: env.CLERK_PUBLISHABLE_KEY,
});

interface ClerkSeedData {
  name: string;
  email: string;
  avatarUrl: string;
}

async function fetchClerkSeedData(clerkUserId: string): Promise<ClerkSeedData> {
  try {
    const clerkUser = await clerkClient.users.getUser(clerkUserId);
    const fullName = [clerkUser.firstName, clerkUser.lastName]
      .filter((part): part is string => Boolean(part && part.trim()))
      .join(' ')
      .trim();
    const primaryEmail =
      clerkUser.emailAddresses.find(
        (e) => e.id === clerkUser.primaryEmailAddressId
      )?.emailAddress ??
      clerkUser.emailAddresses[0]?.emailAddress ??
      '';

    return {
      name: fullName || clerkUser.username || 'PoolOut Student',
      email: primaryEmail.toLowerCase(),
      avatarUrl: clerkUser.imageUrl ?? '',
    };
  } catch (error) {
    console.warn(
      `[users] Clerk profile lookup skipped/failed for ${clerkUserId}:`,
      error instanceof Error ? error.message : 'Unknown error'
    );
    return {
      name: 'PoolOut Student',
      email: '',
      avatarUrl: '',
    };
  }
}

async function getConnectionCount(userId: string): Promise<number> {
  return ConnectionModel.countDocuments({
    status: 'accepted',
    $or: [{ requesterId: userId }, { recipientId: userId }],
  });
}

export async function findOrCreateUserByClerkId(
  clerkUserId: string
): Promise<UserDto> {
  const existing = await UserModel.findOne({ clerkUserId }).lean<UserLean | null>();
  if (existing) {
    return toUserDto(existing);
  }

  const seed = await fetchClerkSeedData(clerkUserId);

  try {
    const created = await UserModel.findOneAndUpdate(
      { clerkUserId },
      {
        $setOnInsert: {
          clerkUserId,
          name: seed.name,
          email: seed.email,
          avatarUrl: seed.avatarUrl,
        },
      },
      {
        upsert: true,
        returnDocument: 'after',
        setDefaultsOnInsert: true,
      }
    ).lean<UserLean | null>();

    if (!created) {
      throw new AppError(500, 'USER_SYNC_FAILED', 'Failed to synchronize user');
    }

    return toUserDto(created);
  } catch (error: unknown) {
    if (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      (error as { code?: unknown }).code === 11000
    ) {
      const retry = await UserModel.findOne({ clerkUserId }).lean<UserLean | null>();
      if (retry) {
        return toUserDto(retry);
      }
    }
    throw error;
  }
}

export async function getUserById(userId: string): Promise<UserDto> {
  const [user, connectionCount] = await Promise.all([
    UserModel.findById(userId).lean<UserLean | null>(),
    getConnectionCount(userId),
  ]);
  if (!user) {
    throw new AppError(404, 'USER_NOT_FOUND', 'User not found');
  }

  return toUserDto(user, connectionCount);
}

export async function updateCurrentUser(
  userId: string,
  input: UpdateProfileInput
): Promise<UserDto> {
  const setFields: Record<string, unknown> = {};
  const unsetFields: Record<string, 1> = {};

  if (input.name !== undefined) {
    setFields.name = input.name;
  }
  if (input.avatarUrl !== undefined) {
    setFields.avatarUrl = input.avatarUrl;
  }
  if (input.headline !== undefined) {
    setFields.headline = input.headline;
  }
  if (input.college !== undefined) {
    setFields.college = input.college;
  }
  if (input.branch !== undefined) {
    setFields.branch = input.branch;
  }
  if (input.skills !== undefined) {
    setFields.skills = normalizeUniqueTags(input.skills);
  }
  if (input.bio !== undefined) {
    setFields.bio = input.bio;
  }
  if (input.socialLinks !== undefined) {
    if (input.socialLinks.github !== undefined) {
      setFields['socialLinks.github'] = input.socialLinks.github;
    }
    if (input.socialLinks.linkedin !== undefined) {
      setFields['socialLinks.linkedin'] = input.socialLinks.linkedin;
    }
    if (input.socialLinks.portfolio !== undefined) {
      setFields['socialLinks.portfolio'] = input.socialLinks.portfolio;
    }
    if (input.socialLinks.x !== undefined) {
      setFields['socialLinks.x'] = input.socialLinks.x;
    }
  }
  if (input.graduationYear === null) {
    unsetFields.graduationYear = 1;
  } else if (input.graduationYear !== undefined) {
    setFields.graduationYear = input.graduationYear;
  }

  const updateQuery: {
    $set?: Record<string, unknown>;
    $unset?: Record<string, 1>;
  } = {};

  if (Object.keys(setFields).length > 0) {
    updateQuery.$set = setFields;
  }
  if (Object.keys(unsetFields).length > 0) {
    updateQuery.$unset = unsetFields;
  }

  const [updated, connectionCount] = await Promise.all([
    UserModel.findByIdAndUpdate(userId, updateQuery, {
      returnDocument: 'after',
      runValidators: true,
    }).lean<UserLean | null>(),
    getConnectionCount(userId),
  ]);

  if (!updated) {
    throw new AppError(404, 'USER_NOT_FOUND', 'User not found');
  }

  return toUserDto(updated, connectionCount);
}

export async function getPublicUserById(
  userId: string
): Promise<PublicUserDto> {
  const [user, connectionCount] = await Promise.all([
    UserModel.findById(userId).lean<UserLean | null>(),
    getConnectionCount(userId),
  ]);
  if (!user) {
    throw new AppError(404, 'USER_NOT_FOUND', 'User not found');
  }

  return toPublicUserDto(user, connectionCount);
}

export async function listUsersDirectory(
  query: ListUsersQuery
): Promise<{ items: PublicUserDto[]; meta: PaginationMeta }> {
  const filter: Record<string, unknown> = {};

  if (query.skill) {
    filter.skills = {
      $regex: `^${escapeRegex(query.skill)}$`,
      $options: 'i',
    };
  }

  if (query.q) {
    const pattern = escapeRegex(query.q);
    filter.$or = [
      { name: { $regex: pattern, $options: 'i' } },
      { headline: { $regex: pattern, $options: 'i' } },
      { college: { $regex: pattern, $options: 'i' } },
      { branch: { $regex: pattern, $options: 'i' } },
    ];
  }

  const skip = (query.page - 1) * query.limit;

  const [docs, total] = await Promise.all([
    UserModel.find(filter)
      .sort({ updatedAt: -1 })
      .skip(skip)
      .limit(query.limit)
      .lean<UserLean[]>(),
    UserModel.countDocuments(filter),
  ]);

  const userIds = docs.map((d) => d._id);
  const connectionDocs =
    userIds.length > 0
      ? await ConnectionModel.find({
          status: 'accepted',
          $or: [
            { requesterId: { $in: userIds } },
            { recipientId: { $in: userIds } },
          ],
        })
          .select('requesterId recipientId')
          .lean<
            Array<{
              requesterId: { toString(): string };
              recipientId: { toString(): string };
            }>
          >()
      : [];

  const counts = new Map<string, number>();
  for (const conn of connectionDocs) {
    const a = conn.requesterId.toString();
    const b = conn.recipientId.toString();
    counts.set(a, (counts.get(a) ?? 0) + 1);
    counts.set(b, (counts.get(b) ?? 0) + 1);
  }

  return {
    items: docs.map((doc) =>
      toPublicUserDto(doc, counts.get(doc._id.toString()) ?? 0)
    ),
    meta: {
      page: query.page,
      limit: query.limit,
      total,
    },
  };
}
