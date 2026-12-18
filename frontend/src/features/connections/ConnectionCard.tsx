import { Check, UserMinus, X } from 'lucide-react';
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
import { MessageStudentButton } from '@/features/chat/OpenChatActions';
import type { ConnectionDto, ConnectionUserSummary } from '@/types/connection';

export interface ConnectionCardProps {
  connection: ConnectionDto;
  currentUserId: string;
  isUpdating?: boolean;
  onRespond?: (connectionId: string, status: 'accepted' | 'declined') => void;
  onRemove?: (connectionId: string) => void;
}

function getPeer(
  connection: ConnectionDto,
  currentUserId: string
): { peer: ConnectionUserSummary; isIncoming: boolean } {
  const isIncoming = connection.recipient.id === currentUserId;
  return {
    peer: isIncoming ? connection.requester : connection.recipient,
    isIncoming,
  };
}

export function ConnectionCard({
  connection,
  currentUserId,
  isUpdating = false,
  onRespond,
  onRemove,
}: ConnectionCardProps) {
  const { peer, isIncoming } = getPeer(connection, currentUserId);
  const metaLine = [peer.branch, peer.college].filter(Boolean).join(' · ');

  return (
    <Card className="flex flex-col justify-between">
      <CardHeader className="space-y-1.5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 space-y-1">
            <CardTitle className="truncate text-base">
              <Link
                to={`/users/${peer.id}`}
                className="hover:underline underline-offset-4"
              >
                {peer.name}
              </Link>
            </CardTitle>
            {peer.headline && (
              <p className="text-foreground/90 line-clamp-1 text-xs font-medium">
                {peer.headline}
              </p>
            )}
            <CardDescription className="truncate text-xs">
              {metaLine || 'PoolOut Student'}
            </CardDescription>
          </div>

          <Badge
            variant={
              connection.status === 'accepted' ? 'default' : 'secondary'
            }
          >
            {connection.status === 'accepted'
              ? 'Connected'
              : isIncoming
                ? 'Incoming'
                : 'Sent'}
          </Badge>
        </div>
      </CardHeader>

      {peer.skills.length > 0 && (
        <CardContent>
          <div className="flex flex-wrap gap-1.5">
            {peer.skills.slice(0, 5).map((skill) => (
              <Badge key={skill} variant="secondary">
                {skill}
              </Badge>
            ))}
          </div>
        </CardContent>
      )}

      <CardFooter className="border-border/60 flex flex-wrap items-center gap-2 border-t pt-4">
        <Button asChild variant="outline" size="sm">
          <Link to={`/users/${peer.id}`}>Portfolio</Link>
        </Button>

        <MessageStudentButton recipientId={peer.id} />

        {connection.status === 'pending' && isIncoming && onRespond && (
          <>
            <Button
              type="button"
              size="sm"
              disabled={isUpdating}
              onClick={() => onRespond(connection.id, 'accepted')}
            >
              <Check className="size-3.5" />
              Accept
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={isUpdating}
              onClick={() => onRespond(connection.id, 'declined')}
            >
              <X className="size-3.5" />
              Decline
            </Button>
          </>
        )}

        {(connection.status === 'accepted' ||
          (connection.status === 'pending' && !isIncoming)) &&
          onRemove && (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              disabled={isUpdating}
              onClick={() => onRemove(connection.id)}
            >
              <UserMinus className="size-3.5" />
              {connection.status === 'pending' ? 'Withdraw' : 'Remove'}
            </Button>
          )}
      </CardFooter>
    </Card>
  );
}
