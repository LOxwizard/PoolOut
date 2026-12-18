import { Clock, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { SessionStatusBadge } from '@/features/sessions/SessionStatusBadge';
import type { UpdateDto } from '@/types/update';

export interface UpdateCardProps {
  update: UpdateDto;
  showSessionContext?: boolean;
  canDelete?: boolean;
  isDeleting?: boolean;
  onDelete?: (updateId: string) => void;
}

function formatTimestamp(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return isoString;
  }
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function UpdateCard({
  update,
  showSessionContext = true,
  canDelete = false,
  isDeleting = false,
  onDelete,
}: UpdateCardProps) {
  return (
    <Card>
      <CardHeader className="space-y-2.5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="space-y-1">
            {showSessionContext && (
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  to={`/sessions/${update.session.id}`}
                  className="text-sm font-semibold hover:underline underline-offset-4"
                >
                  {update.session.title}
                </Link>
                <SessionStatusBadge status={update.session.status} />
              </div>
            )}

            <CardDescription className="flex flex-wrap items-center gap-2 text-xs">
              <span>
                Posted by{' '}
                <Link
                  to={`/users/${update.author.id}`}
                  className="text-foreground font-medium hover:underline"
                >
                  {update.author.name}
                </Link>
                {update.author.college ? ` · ${update.author.college}` : ''}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="size-3" />
                {formatTimestamp(update.createdAt)}
              </span>
            </CardDescription>
          </div>

          {canDelete && onDelete && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Delete project update"
              disabled={isDeleting}
              onClick={() => onDelete(update.id)}
            >
              <Trash2 className="text-muted-foreground hover:text-destructive size-4" />
            </Button>
          )}
        </div>

        {update.title && (
          <CardTitle className="text-base">{update.title}</CardTitle>
        )}
      </CardHeader>

      <CardContent className="space-y-4">
        {update.matchReasons && update.matchReasons.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {update.matchReasons.includes('connection') && (
              <Badge variant="outline" className="text-xs">
                Connected
              </Badge>
            )}
            {update.matchReasons.includes('my-session') && (
              <Badge variant="outline" className="text-xs">
                Your session
              </Badge>
            )}
            {update.matchReasons.includes('skill') && (
              <Badge variant="outline" className="text-xs">
                Matches:{' '}
                {update.matchedSkills && update.matchedSkills.length > 0
                  ? update.matchedSkills.join(', ')
                  : 'Your skills'}
              </Badge>
            )}
          </div>
        )}

        <p className="text-sm leading-relaxed whitespace-pre-wrap">
          {update.content}
        </p>

        {update.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {update.tags.map((tag) => (
              <Badge key={tag} variant="secondary">
                #{tag}
              </Badge>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
