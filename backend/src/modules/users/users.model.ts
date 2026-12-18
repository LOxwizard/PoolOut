import { Schema, model, type Types } from 'mongoose';

export interface SocialLinks {
  github: string;
  linkedin: string;
  portfolio: string;
  x: string;
}

export interface IUser {
  clerkUserId: string;
  name: string;
  email: string;
  avatarUrl: string;
  headline: string;
  college: string;
  branch: string;
  graduationYear?: number;
  skills: string[];
  bio: string;
  socialLinks?: Partial<SocialLinks>;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserLean extends IUser {
  _id: Types.ObjectId;
}

export interface UserDto {
  id: string;
  clerkUserId: string;
  name: string;
  email: string;
  avatarUrl: string;
  headline: string;
  college: string;
  branch: string;
  graduationYear: number | null;
  skills: string[];
  bio: string;
  socialLinks: SocialLinks;
  connectionCount: number;
  profileCompleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PublicUserDto {
  id: string;
  name: string;
  avatarUrl: string;
  headline: string;
  college: string;
  branch: string;
  graduationYear: number | null;
  skills: string[];
  bio: string;
  socialLinks: SocialLinks;
  connectionCount: number;
  createdAt: string;
}

const socialLinksSchema = new Schema<SocialLinks>(
  {
    github: { type: String, trim: true, maxlength: 500, default: '' },
    linkedin: { type: String, trim: true, maxlength: 500, default: '' },
    portfolio: { type: String, trim: true, maxlength: 500, default: '' },
    x: { type: String, trim: true, maxlength: 500, default: '' },
  },
  { _id: false }
);

const userSchema = new Schema<IUser>(
  {
    clerkUserId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    name: {
      type: String,
      trim: true,
      maxlength: 80,
      default: '',
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      maxlength: 160,
      default: '',
    },
    avatarUrl: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },
    headline: {
      type: String,
      trim: true,
      maxlength: 120,
      default: '',
    },
    college: {
      type: String,
      trim: true,
      maxlength: 120,
      default: '',
    },
    branch: {
      type: String,
      trim: true,
      maxlength: 80,
      default: '',
    },
    graduationYear: {
      type: Number,
      min: 2000,
      max: 2040,
      required: false,
    },
    skills: {
      type: [String],
      default: [],
    },
    bio: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },
    socialLinks: {
      type: socialLinksSchema,
      default: () => ({ github: '', linkedin: '', portfolio: '', x: '' }),
    },
  },
  {
    timestamps: true,
  }
);

userSchema.index({ skills: 1 });
userSchema.index({ updatedAt: -1 });

export const UserModel = model<IUser>('User', userSchema);

export function isProfileComplete(
  user: Pick<IUser, 'name' | 'college' | 'branch'>
): boolean {
  return (
    user.name.trim().length > 0 &&
    user.college.trim().length > 0 &&
    user.branch.trim().length > 0
  );
}

function normalizeSocialLinks(raw?: Partial<SocialLinks>): SocialLinks {
  return {
    github: raw?.github ?? '',
    linkedin: raw?.linkedin ?? '',
    portfolio: raw?.portfolio ?? '',
    x: raw?.x ?? '',
  };
}

export function toUserDto(doc: UserLean, connectionCount = 0): UserDto {
  return {
    id: doc._id.toString(),
    clerkUserId: doc.clerkUserId,
    name: doc.name,
    email: doc.email,
    avatarUrl: doc.avatarUrl,
    headline: doc.headline ?? '',
    college: doc.college,
    branch: doc.branch,
    graduationYear: doc.graduationYear ?? null,
    skills: doc.skills,
    bio: doc.bio,
    socialLinks: normalizeSocialLinks(doc.socialLinks),
    connectionCount,
    profileCompleted: isProfileComplete(doc),
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  };
}

export function toPublicUserDto(
  doc: UserLean,
  connectionCount = 0
): PublicUserDto {
  return {
    id: doc._id.toString(),
    name: doc.name,
    avatarUrl: doc.avatarUrl,
    headline: doc.headline ?? '',
    college: doc.college,
    branch: doc.branch,
    graduationYear: doc.graduationYear ?? null,
    skills: doc.skills,
    bio: doc.bio,
    socialLinks: normalizeSocialLinks(doc.socialLinks),
    connectionCount,
    createdAt: doc.createdAt.toISOString(),
  };
}
