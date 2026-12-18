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
import { getRoomDisplayTitle } from '@/features/chat/chatUtils';
import {
  useChatRooms,
  useDeleteChatRoom,
} from '@/features/chat/chatApi';
import { useChatSocket } from '@/features/chat/useChatSocket';
import { useCurrentUser } from '@/features/profile/profileApi';
import type { ChatRoomDto } from '@/types/chat';

export function ChatPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [roomPendingDelete, setRoomPendingDelete] =
    useState<ChatRoomDto | null>(null);

  const { data: currentUser, isPending: userPending } = useCurrentUser();
  const {
    data: rooms,
    isPending: roomsPending,
    isError,
    error,
    refetch,
  } = useChatRooms();
  const deleteChatRoom = useDeleteChatRoom();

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

  const handleDeleteRoom = async (roomId: string) => {
    await deleteChatRoom.mutateAsync(roomId);
    setRoomPendingDelete(null);
    if (requestedRoomId === roomId) {
      setSearchParams({});
    }
  };

  if (userPending || roomsPending) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-[580px] w-full rounded-xl" />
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
            Pool group rooms and direct messages with engineering peers.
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
              onRequestDeleteRoom={(room) => {
                setMobileSheetOpen(false);
                setRoomPendingDelete(room);
              }}
            />
          </SheetContent>
        </Sheet>
      </div>

      {roomPendingDelete && (
        <Card className="border-destructive/40 bg-secondary/40">
          <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4 text-sm">
            <div>
              <p className="font-medium">
                Delete conversation &ldquo;
                {getRoomDisplayTitle(roomPendingDelete, currentUser.id)}
                &rdquo; for you?
              </p>
              <p className="text-muted-foreground text-xs">
                This clears and removes the chat only from your view. Other
                participants keep their messages.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant="destructive"
                disabled={deleteChatRoom.isPending}
                onClick={() => {
                  void handleDeleteRoom(roomPendingDelete.id);
                }}
              >
                {deleteChatRoom.isPending ? 'Deleting...' : 'Delete for me'}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={deleteChatRoom.isPending}
                onClick={() => setRoomPendingDelete(null)}
              >
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {rooms.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">No conversations yet</CardTitle>
            <CardDescription>
              Launch a project pool, join a crew, or message a pool lead from
              any pool or builder profile.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            <Button asChild size="sm">
              <Link to="/pools">Browse pools</Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link to="/pools/new">Launch a pool</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="border-border bg-card/90 grid overflow-hidden rounded-xl border backdrop-blur-xs md:grid-cols-[290px_1fr]">
          <aside className="border-border hidden max-h-[580px] overflow-y-auto border-r md:block">
            <div className="border-border/80 border-b px-4 py-3 text-xs font-medium tracking-wider uppercase">
              Conversations
            </div>
            <ChatRoomList
              rooms={rooms}
              currentUserId={currentUser.id}
              selectedRoomId={activeRoom?.id}
              onSelectRoom={selectRoom}
              onRequestDeleteRoom={(room) => setRoomPendingDelete(room)}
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
                isDeletingRoom={deleteChatRoom.isPending}
                onSendMessage={sendMessage}
                onDeleteRoom={handleDeleteRoom}
              />
            ) : (
              <div className="text-muted-foreground flex h-[580px] items-center justify-center text-sm">
                Select a conversation to start messaging.
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
