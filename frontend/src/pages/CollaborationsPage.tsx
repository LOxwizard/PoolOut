import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { CollaborationRequestCard } from '@/features/collaborations/CollaborationRequestCard';
import {
  useIncomingCollaborations,
  useOutgoingCollaborations,
  useRespondCollaboration,
} from '@/features/collaborations/collaborationApi';
import type { CollaborationStatus } from '@/types/collaboration';

const STATUS_FILTERS: Array<{
  value: CollaborationStatus | 'all';
  label: string;
}> = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'accepted', label: 'Accepted' },
  { value: 'declined', label: 'Declined' },
];

export function CollaborationsPage() {
  const [activeTab, setActiveTab] = useState<'incoming' | 'outgoing'>(
    'incoming'
  );
  const [statusFilter, setStatusFilter] = useState<
    CollaborationStatus | 'all'
  >('all');

  const selectedStatus = statusFilter === 'all' ? undefined : statusFilter;

  const incomingQuery = useIncomingCollaborations(
    { status: selectedStatus },
    activeTab === 'incoming'
  );
  const outgoingQuery = useOutgoingCollaborations(
    selectedStatus,
    activeTab === 'outgoing'
  );
  const respond = useRespondCollaboration();

  const activeQuery =
    activeTab === 'incoming' ? incomingQuery : outgoingQuery;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Collaboration Requests
          </h1>
          <p className="text-muted-foreground text-sm">
            Review incoming join requests for your projects or track your
            outgoing applications.
          </p>
        </div>

        <Button asChild variant="outline" size="sm">
          <Link to="/sessions">Browse sessions</Link>
        </Button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3">
        <div className="flex gap-2">
          <Button
            type="button"
            size="sm"
            variant={activeTab === 'incoming' ? 'default' : 'ghost'}
            onClick={() => setActiveTab('incoming')}
          >
            Incoming Requests
          </Button>
          <Button
            type="button"
            size="sm"
            variant={activeTab === 'outgoing' ? 'default' : 'ghost'}
            onClick={() => setActiveTab('outgoing')}
          >
            My Applications
          </Button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {STATUS_FILTERS.map((opt) => (
            <Button
              key={opt.value}
              type="button"
              size="sm"
              variant={statusFilter === opt.value ? 'secondary' : 'outline'}
              onClick={() => setStatusFilter(opt.value)}
            >
              {opt.label}
            </Button>
          ))}
        </div>
      </div>

      {respond.isError && activeTab === 'incoming' && (
        <p className="text-destructive text-sm">
          {respond.error instanceof Error
            ? respond.error.message
            : 'Failed to update collaboration request'}
        </p>
      )}

      {activeQuery.isPending ? (
        <div className="space-y-3">
          <Skeleton className="h-36 w-full" />
          <Skeleton className="h-36 w-full" />
        </div>
      ) : activeQuery.isError || !activeQuery.data ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Unable to load requests
            </CardTitle>
            <CardDescription>
              {activeQuery.error instanceof Error
                ? activeQuery.error.message
                : 'Unexpected error'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                void activeQuery.refetch();
              }}
            >
              Retry
            </Button>
          </CardContent>
        </Card>
      ) : activeQuery.data.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              {activeTab === 'incoming'
                ? 'No incoming requests'
                : 'No applications sent'}
            </CardTitle>
            <CardDescription>
              {activeTab === 'incoming'
                ? 'When students apply to join your hosted sessions, their requests will appear here.'
                : 'Explore open project sessions and send a join request to collaborate.'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild size="sm">
              <Link to="/sessions">Explore sessions</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {activeQuery.data.map((reqItem) => (
            <CollaborationRequestCard
              key={reqItem.id}
              request={reqItem}
              mode={activeTab}
              isUpdating={respond.isPending}
              onRespond={
                activeTab === 'incoming'
                  ? (requestId, status) =>
                      respond.mutate({ requestId, status })
                  : undefined
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}
