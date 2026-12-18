import { Menu } from 'lucide-react';
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Skeleton } from '@/components/ui/skeleton';
import { ChatMessageWindow } from '@/features/chat/ChatMessageWindow';
import { ChatRoomList } from '@/features/chat/ChatRoomList';
import { useChatRooms } from '@/features/chat/chatApi';
import { useChatSocket } from '@/features/chat/useChatSocket';
import { useCurrentUser } from '@/features/profile/profileApi';

export function ChatPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);

  const { data: currentUser, isPending: userPending } = useCurrentUser();
  const {
    data: rooms,
    isPending: roomsPending,
    isError,
    error,
    refetch,
  } = useChatRooms();

  const requestedRoomId = searchParams.get('roomId') ?? undefined;
  const activeRoom =
    rooms?.find((room) => room.id === requestedRoomId) ?? rooms?.[0];

  const { connectionState, socketError, sendMessage } = useChatSocket(
    activeRoom?.id
  );

  const selectRoom = (roomId: string) => {
    setSearchParams({ roomId });
    setMobileSheetOpen(false);
  };

  if (userPending || roomsPending) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-[560px] w-full rounded-xl" />
      </div>
    );
  }

  if (isError || !rooms || !currentUser) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Unable to load chat</CardTitle>
          <CardDescription>
            {error instanceof Error
              ? error.message
              : 'Could not reach the chat service.'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              void refetch();
            }}
          >
            Retry
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Real-Time Chat
          </h1>
          <p className="text-muted-foreground text-sm">
            Session group rooms and direct messages with engineering peers.
          </p>
        </div>

        <Sheet open={mobileSheetOpen} onOpenChange={setMobileSheetOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" size="sm" className="md:hidden">
              <Menu className="size-4" />
              Conversations ({rooms.length})
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="p-0">
            <SheetHeader className="border-b p-4">
              <SheetTitle>Conversations</SheetTitle>
            </SheetHeader>
            <ChatRoomList
              rooms={rooms}
              currentUserId={currentUser.id}
              selectedRoomId={activeRoom?.id}
              onSelectRoom={selectRoom}
            />
          </SheetContent>
        </Sheet>
      </div>

      {rooms.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">No conversations yet</CardTitle>
            <CardDescription>
              Host a project session, join a team, or message a project lead
              from any session or student profile.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            <Button asChild size="sm">
              <Link to="/sessions">Browse sessions</Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link to="/sessions/new">Host a session</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="border-border bg-card grid overflow-hidden rounded-xl border md:grid-cols-[280px_1fr]">
          <aside className="border-border hidden max-h-[560px] overflow-y-auto border-r md:block">
            <div className="border-border/80 border-b px-4 py-3 text-xs font-medium tracking-wider uppercase">
              Conversations
            </div>
            <ChatRoomList
              rooms={rooms}
              currentUserId={currentUser.id}
              selectedRoomId={activeRoom?.id}
              onSelectRoom={selectRoom}
            />
          </aside>

          <section>
            {activeRoom ? (
              <ChatMessageWindow
                key={activeRoom.id}
                room={activeRoom}
                currentUserId={currentUser.id}
                connectionState={connectionState}
                socketError={socketError}
                onSendMessage={sendMessage}
              />
            ) : (
              <div className="text-muted-foreground flex h-[560px] items-center justify-center text-sm">
                Select a conversation to start messaging.
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
