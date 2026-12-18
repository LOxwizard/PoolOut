export interface SocialLinks {
  github: string;
  linkedin: string;
  portfolio: string;
  x: string;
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

export interface UpdateProfilePayload {
  name?: string;
  avatarUrl?: string;
  headline?: string;
  college?: string;
  branch?: string;
  graduationYear?: number | null;
  skills?: string[];
  bio?: string;
  socialLinks?: Partial<SocialLinks>;
}

export interface UserListParams {
  page?: number;
  limit?: number;
  q?: string;
  skill?: string;
}
