import { Badge } from '@/components/ui/badge';
import type { CollaborationStatus } from '@/types/collaboration';

export interface CollaborationStatusBadgeProps {
  status: CollaborationStatus;
}

const STATUS_CONFIG: Record<
  CollaborationStatus,
  { label: string; variant: 'default' | 'secondary' | 'outline' | 'destructive' }
> = {
  pending: { label: 'Pending', variant: 'secondary' },
  accepted: { label: 'Accepted', variant: 'default' },
  declined: { label: 'Declined', variant: 'outline' },
};

export function CollaborationStatusBadge({
  status,
}: CollaborationStatusBadgeProps) {
  const config = STATUS_CONFIG[status];
  return <Badge variant={config.variant}>{config.label}</Badge>;
}
