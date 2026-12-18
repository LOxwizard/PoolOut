import { zodResolver } from '@hookform/resolvers/zod';
import { Send } from 'lucide-react';
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { z } from 'zod';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { useRoomMessages } from '@/features/chat/chatApi';
import { getRoomDisplayTitle } from '@/features/chat/chatUtils';
import type { SocketConnectionState } from '@/features/chat/useChatSocket';
import { cn } from '@/lib/utils';
import type { ChatRoomDto } from '@/types/chat';

const messageSchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, 'Message cannot be empty')
    .max(2000, 'Message must be at most 2000 characters'),
});

type MessageFormValues = z.infer<typeof messageSchema>;

export interface ChatMessageWindowProps {
  room: ChatRoomDto;
  currentUserId: string;
  connectionState: SocketConnectionState;
  socketError: string | null;
  onSendMessage: (content: string) => Promise<unknown>;
}

export function ChatMessageWindow({
  room,
  currentUserId,
  connectionState,
  socketError,
  onSendMessage,
}: ChatMessageWindowProps) {
  const [page, setPage] = useState(1);
  const [sendError, setSendError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const { data, isPending, isError, error, refetch } = useRoomMessages(
    room.id,
    page,
    30
  );

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<MessageFormValues>({
    resolver: zodResolver(messageSchema),
    defaultValues: { content: '' },
  });

  const messageCount = data?.items.length ?? 0;

  useEffect(() => {
    if (page === 1) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messageCount, page, room.id]);

  const submitForm = handleSubmit(async (values) => {
    try {
      setSendError(null);
      await onSendMessage(values.content);
      reset({ content: '' });
    } catch (err) {
      setSendError(
        err instanceof Error ? err.message : 'Failed to send message'
      );
    }
  });

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      void submitForm();
    }
  };

  const title = getRoomDisplayTitle(room, currentUserId);
  const peer =
    room.type === 'dm'
      ? room.participants.find((p) => p.id !== currentUserId)
      : undefined;
  const totalPages = data
    ? Math.max(1, Math.ceil(data.meta.total / data.meta.limit))
    : 1;

  return (
    <div className="flex h-[560px] flex-col">
      <div className="border-border/80 flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3">
        <div className="min-w-0">
          <h2 className="truncate text-base font-semibold">{title}</h2>
          <p className="text-muted-foreground text-xs">
            {room.type === 'session' && room.session ? (
              <Link
                to={`/sessions/${room.session.id}`}
                className="hover:underline"
              >
                View project session
              </Link>
            ) : peer ? (
              <Link to={`/users/${peer.id}`} className="hover:underline">
                View student profile
              </Link>
            ) : (
              'Direct message'
            )}
          </p>
        </div>

        <Badge
          variant={connectionState === 'connected' ? 'default' : 'outline'}
        >
          {connectionState === 'connected'
            ? 'Live'
            : connectionState === 'connecting'
              ? 'Connecting...'
              : connectionState === 'error'
                ? 'Socket Error'
                : 'Offline'}
        </Badge>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {totalPages > 1 && (
          <div className="flex justify-center gap-2 pb-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Older
            </Button>
            {page > 1 && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Newer
              </Button>
            )}
          </div>
        )}

        {isPending ? (
          <div className="space-y-3">
            <Skeleton className="h-12 w-2/3" />
            <Skeleton className="ml-auto h-12 w-2/3" />
            <Skeleton className="h-12 w-1/2" />
          </div>
        ) : isError || !data ? (
          <div className="space-y-2 py-8 text-center">
            <p className="text-destructive text-sm">
              {error instanceof Error ? error.message : 'Unable to load messages'}
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                void refetch();
              }}
            >
              Retry
            </Button>
          </div>
        ) : data.items.length === 0 ? (
          <div className="text-muted-foreground py-12 text-center text-sm">
            No messages yet. Say hello to start the conversation!
          </div>
        ) : (
          data.items.map((msg) => {
            const isMine = msg.senderId === currentUserId;
            return (
              <div
                key={msg.id}
                className={cn(
                  'flex flex-col gap-1',
                  isMine ? 'items-end' : 'items-start'
                )}
              >
                <span className="text-muted-foreground px-1 text-[11px]">
                  {isMine ? 'You' : msg.sender?.name || 'Teammate'} ·{' '}
                  {new Date(msg.createdAt).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
                <div
                  className={cn(
                    'max-w-[80%] rounded-xl px-3.5 py-2 text-sm whitespace-pre-wrap',
                    isMine
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-secondary text-secondary-foreground'
                  )}
                >
                  {msg.content}
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      <form
        onSubmit={submitForm}
        className="border-border/80 space-y-2 border-t p-3"
      >
        {(socketError || sendError || errors.content) && (
          <p className="text-destructive text-xs">
            {errors.content?.message || sendError || socketError}
          </p>
        )}

        <div className="flex items-end gap-2">
          <Textarea
            aria-label="Chat message"
            rows={2}
            maxLength={2000}
            placeholder="Write a message... (Enter to send, Shift+Enter for newline)"
            className="min-h-11 resize-none"
            onKeyDown={handleKeyDown}
            {...register('content')}
          />
          <Button
            type="submit"
            size="icon"
            aria-label="Send message"
            disabled={isSubmitting || connectionState !== 'connected'}
          >
            <Send className="size-4" />
          </Button>
        </div>
      </form>
    </div>
  );
}
