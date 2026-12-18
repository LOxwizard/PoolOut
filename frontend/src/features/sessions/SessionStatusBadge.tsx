import { Badge } from '@/components/ui/badge';
import type { SessionStatus } from '@/types/session';

export interface SessionStatusBadgeProps {
  status: SessionStatus;
}

const STATUS_META: Record<
  SessionStatus,
  { label: string; variant: 'default' | 'secondary' | 'outline' }
> = {
  open: { label: 'Open', variant: 'default' },
  'in-progress': { label: 'In Progress', variant: 'secondary' },
  closed: { label: 'Completed', variant: 'outline' },
};

export function SessionStatusBadge({ status }: SessionStatusBadgeProps) {
  const meta = STATUS_META[status];
  return <Badge variant={meta.variant}>{meta.label}</Badge>;
}
