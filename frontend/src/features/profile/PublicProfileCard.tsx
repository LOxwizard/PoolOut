import { GraduationCap } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import type { PublicUserDto } from '@/types/user';

export interface PublicProfileCardProps {
  profile: PublicUserDto;
}

function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) {
    return 'PO';
  }
  return parts
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}

export function PublicProfileCard({ profile }: PublicProfileCardProps) {
  const academicParts = [
    profile.branch,
    profile.college,
    profile.graduationYear ? `Class of ${profile.graduationYear}` : '',
  ].filter(Boolean);

  return (
    <Card>
      <CardHeader className="flex flex-row items-start gap-4">
        {profile.avatarUrl ? (
          <img
            src={profile.avatarUrl}
            alt={profile.name || 'Student avatar'}
            className="border-border size-14 rounded-full border object-cover"
          />
        ) : (
          <div className="bg-secondary text-secondary-foreground flex size-14 shrink-0 items-center justify-center rounded-full text-base font-semibold">
            {getInitials(profile.name)}
          </div>
        )}

        <div className="space-y-1">
          <CardTitle className="text-xl">
            {profile.name || 'PoolOut Student'}
          </CardTitle>
          <CardDescription className="flex items-center gap-1.5">
            <GraduationCap className="size-4 shrink-0" />
            <span>
              {academicParts.length > 0
                ? academicParts.join(' · ')
                : 'Academic details not added yet'}
            </span>
          </CardDescription>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="space-y-2">
          <h2 className="text-muted-foreground text-xs font-medium tracking-wider uppercase">
            Bio
          </h2>
          <p className="text-sm leading-relaxed">
            {profile.bio || 'No bio provided yet.'}
          </p>
        </div>

        <div className="space-y-2">
          <h2 className="text-muted-foreground text-xs font-medium tracking-wider uppercase">
            Skills
          </h2>
          {profile.skills.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {profile.skills.map((skill) => (
                <Badge key={skill} variant="secondary">
                  {skill}
                </Badge>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground text-sm">No skills listed.</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
