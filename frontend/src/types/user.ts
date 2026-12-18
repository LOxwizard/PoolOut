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

export interface UpdateProfilePayload {
  name?: string;
  avatarUrl?: string;
  college?: string;
  branch?: string;
  graduationYear?: number | null;
  skills?: string[];
  bio?: string;
}
