import { Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { SessionStatus } from '@/types/session';

export interface SessionFiltersProps {
  status: SessionStatus | 'all';
  searchQuery: string;
  skillFilter: string;
  onStatusChange: (status: SessionStatus | 'all') => void;
  onSearchQueryChange: (value: string) => void;
  onSkillFilterChange: (value: string) => void;
  onReset: () => void;
}

const STATUS_OPTIONS: Array<{ value: SessionStatus | 'all'; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'open', label: 'Open' },
  { value: 'in-progress', label: 'In Progress' },
  { value: 'closed', label: 'Closed' },
];

export function SessionFilters({
  status,
  searchQuery,
  skillFilter,
  onStatusChange,
  onSearchQueryChange,
  onSkillFilterChange,
  onReset,
}: SessionFiltersProps) {
  const hasFilters =
    status !== 'all' ||
    searchQuery.trim().length > 0 ||
    skillFilter.trim().length > 0;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        {STATUS_OPTIONS.map((option) => (
          <Button
            key={option.value}
            type="button"
            size="sm"
            variant={status === option.value ? 'default' : 'outline'}
            onClick={() => onStatusChange(option.value)}
          >
            {option.label}
          </Button>
        ))}

        {hasFilters && (
          <Button type="button" size="sm" variant="ghost" onClick={onReset}>
            <X className="size-3.5" />
            Clear filters
          </Button>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="relative">
          <Search className="text-muted-foreground pointer-events-none absolute top-2.5 left-3 size-4" />
          <Input
            aria-label="Search sessions"
            value={searchQuery}
            onChange={(event) => onSearchQueryChange(event.target.value)}
            placeholder="Search by project title or summary..."
            className="pl-9"
          />
        </div>

        <Input
          aria-label="Filter by needed skill"
          value={skillFilter}
          onChange={(event) => onSkillFilterChange(event.target.value)}
          placeholder="Filter by needed skill (e.g., React, Embedded C)"
        />
      </div>
    </div>
  );
}
