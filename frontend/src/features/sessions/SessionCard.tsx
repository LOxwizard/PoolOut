import { ArrowRight, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { SessionStatusBadge } from '@/features/sessions/SessionStatusBadge';
import type { SessionDto } from '@/types/session';

export interface SessionCardProps {
  session: SessionDto;
}

export function SessionCard({ session }: SessionCardProps) {
  const visibleTags =
    session.neededSkills.length > 0 ? session.neededSkills : session.techStack;

  return (
    <Card className="flex flex-col justify-between">
      <CardHeader className="space-y-2.5">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="line-clamp-2 text-lg leading-snug">
            <Link
              to={`/sessions/${session.id}`}
              className="hover:underline underline-offset-4"
            >
              {session.title}
            </Link>
          </CardTitle>
          <SessionStatusBadge status={session.status} />
        </div>
        <CardDescription className="line-clamp-3">
          {session.summary}
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {session.neededRoles.length > 0 && (
          <div className="space-y-1.5">
            <p className="text-muted-foreground text-xs font-medium">
              Open roles
            </p>
            <div className="flex flex-wrap gap-1.5">
              {session.neededRoles.slice(0, 3).map((role) => (
                <Badge key={role} variant="outline">
                  {role}
                </Badge>
              ))}
              {session.neededRoles.length > 3 && (
                <Badge variant="outline">
                  +{session.neededRoles.length - 3}
                </Badge>
              )}
            </div>
          </div>
        )}

        {visibleTags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {visibleTags.slice(0, 5).map((tag) => (
              <Badge key={tag} variant="secondary">
                {tag}
              </Badge>
            ))}
            {visibleTags.length > 5 && (
              <Badge variant="secondary">+{visibleTags.length - 5}</Badge>
            )}
          </div>
        )}
      </CardContent>

      <CardFooter className="border-border/60 flex items-center justify-between gap-2 border-t pt-4">
        <div className="text-muted-foreground flex min-w-0 flex-col gap-0.5 text-xs">
          <span className="truncate">
            Lead:{' '}
            <Link
              to={`/users/${session.lead.id}`}
              className="text-foreground hover:underline"
            >
              {session.lead.name}
            </Link>
          </span>
          <span className="flex items-center gap-1">
            <Users className="size-3.5" />
            {session.collaboratorCount} collaborator
            {session.collaboratorCount === 1 ? '' : 's'}
          </span>
        </div>

        <Button asChild variant="outline" size="sm">
          <Link to={`/sessions/${session.id}`}>
            View
            <ArrowRight className="size-3.5" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
