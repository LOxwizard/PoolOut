import { Check, X } from 'lucide-react';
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
import { CollaborationStatusBadge } from '@/features/collaborations/CollaborationStatusBadge';
import type { CollaborationRequestDto } from '@/types/collaboration';

export interface CollaborationRequestCardProps {
  request: CollaborationRequestDto;
  mode: 'incoming' | 'outgoing';
  showSessionLink?: boolean;
  isUpdating?: boolean;
  onRespond?: (requestId: string, status: 'accepted' | 'declined') => void;
}

export function CollaborationRequestCard({
  request,
  mode,
  showSessionLink = true,
  isUpdating = false,
  onRespond,
}: CollaborationRequestCardProps) {
  const canReview =
    mode === 'incoming' && request.status === 'pending' && Boolean(onRespond);
  const sessionClosed = request.session.status === 'closed';

  return (
    <Card>
      <CardHeader className="space-y-2">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="space-y-1">
            {showSessionLink && (
              <CardTitle className="text-base">
                <Link
                  to={`/sessions/${request.session.id}`}
                  className="hover:underline underline-offset-4"
                >
                  {request.session.title}
                </Link>
              </CardTitle>
            )}

            <CardDescription className="text-xs">
              {mode === 'incoming' ? (
                <>
                  Applicant:{' '}
                  <Link
                    to={`/users/${request.applicant.id}`}
                    className="text-foreground font-medium hover:underline"
                  >
                    {request.applicant.name}
                  </Link>
                  {request.applicant.branch
                    ? ` · ${request.applicant.branch}`
                    : ''}
                  {request.applicant.college
                    ? ` · ${request.applicant.college}`
                    : ''}
                </>
              ) : (
                <>
                  Submitted {new Date(request.createdAt).toLocaleDateString()}
                </>
              )}
              {request.roleAppliedFor
                ? ` · Role: ${request.roleAppliedFor}`
                : ''}
            </CardDescription>
          </div>

          <CollaborationStatusBadge status={request.status} />
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        <p className="text-sm leading-relaxed whitespace-pre-wrap">
          {request.pitchMessage}
        </p>

        {mode === 'incoming' && request.applicant.skills.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {request.applicant.skills.slice(0, 6).map((skill) => (
              <Badge key={skill} variant="secondary">
                {skill}
              </Badge>
            ))}
          </div>
        )}
      </CardContent>

      {canReview && onRespond && (
        <CardFooter className="border-border/60 flex flex-wrap items-center gap-2 border-t pt-4">
          <Button
            type="button"
            size="sm"
            disabled={isUpdating || sessionClosed}
            onClick={() => onRespond(request.id, 'accepted')}
          >
            <Check className="size-3.5" />
            Accept
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={isUpdating}
            onClick={() => onRespond(request.id, 'declined')}
          >
            <X className="size-3.5" />
            Decline
          </Button>
          {sessionClosed && (
            <span className="text-muted-foreground text-xs">
              Reopen session to accept requests.
            </span>
          )}
        </CardFooter>
      )}
    </Card>
  );
}
