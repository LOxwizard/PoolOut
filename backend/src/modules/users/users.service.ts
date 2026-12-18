import { createClerkClient } from '@clerk/express';
import { env } from '../../config/env';
import { AppError } from '../../utils/AppError';
import {
  type PublicUserDto,
  type UserDto,
  type UserLean,
  UserModel,
  toPublicUserDto,
  toUserDto,
} from './users.model';
import type { UpdateProfileInput } from './users.schema';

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

function normalizeSkills(skills: string[]): string[] {
  const seen = new Set<string>();
  const normalized: string[] = [];

  for (const raw of skills) {
    const trimmed = raw.trim();
    if (!trimmed) {
      continue;
    }
    const key = trimmed.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      normalized.push(trimmed);
    }
  }

  return normalized;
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
    // Handle rare race condition on simultaneous first requests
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
  const user = await UserModel.findById(userId).lean<UserLean | null>();
  if (!user) {
    throw new AppError(404, 'USER_NOT_FOUND', 'User not found');
  }

  return toUserDto(user);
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
  if (input.college !== undefined) {
    setFields.college = input.college;
  }
  if (input.branch !== undefined) {
    setFields.branch = input.branch;
  }
  if (input.skills !== undefined) {
    setFields.skills = normalizeSkills(input.skills);
  }
  if (input.bio !== undefined) {
    setFields.bio = input.bio;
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

  const updated = await UserModel.findByIdAndUpdate(userId, updateQuery, {
    returnDocument: 'after',
    runValidators: true,
  }).lean<UserLean | null>();

  if (!updated) {
    throw new AppError(404, 'USER_NOT_FOUND', 'User not found');
  }

  return toUserDto(updated);
}

export async function getPublicUserById(userId: string): Promise<PublicUserDto> {
  const user = await UserModel.findById(userId).lean<UserLean | null>();
  if (!user) {
    throw new AppError(404, 'USER_NOT_FOUND', 'User not found');
  }

  return toPublicUserDto(user);
}
