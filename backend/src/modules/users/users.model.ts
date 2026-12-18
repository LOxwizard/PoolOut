import { Schema, model, type Types } from 'mongoose';

export interface IUser {
  clerkUserId: string;
  name: string;
  email: string;
  avatarUrl: string;
  college: string;
  branch: string;
  graduationYear?: number;
  skills: string[];
  bio: string;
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
  college: string;
  branch: string;
  graduationYear: number | null;
  skills: string[];
  bio: string;
  profileCompleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PublicUserDto {
  id: string;
  name: string;
  avatarUrl: string;
  college: string;
  branch: string;
  graduationYear: number | null;
  skills: string[];
  bio: string;
  createdAt: string;
}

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
  },
  {
    timestamps: true,
  }
);

export const UserModel = model<IUser>('User', userSchema);

export function isProfileComplete(user: Pick<IUser, 'name' | 'college' | 'branch'>): boolean {
  return (
    user.name.trim().length > 0 &&
    user.college.trim().length > 0 &&
    user.branch.trim().length > 0
  );
}

export function toUserDto(doc: UserLean): UserDto {
  return {
    id: doc._id.toString(),
    clerkUserId: doc.clerkUserId,
    name: doc.name,
    email: doc.email,
    avatarUrl: doc.avatarUrl,
    college: doc.college,
    branch: doc.branch,
    graduationYear: doc.graduationYear ?? null,
    skills: doc.skills,
    bio: doc.bio,
    profileCompleted: isProfileComplete(doc),
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  };
}

export function toPublicUserDto(doc: UserLean): PublicUserDto {
  return {
    id: doc._id.toString(),
    name: doc.name,
    avatarUrl: doc.avatarUrl,
    college: doc.college,
    branch: doc.branch,
    graduationYear: doc.graduationYear ?? null,
    skills: doc.skills,
    bio: doc.bio,
    createdAt: doc.createdAt.toISOString(),
  };
}
