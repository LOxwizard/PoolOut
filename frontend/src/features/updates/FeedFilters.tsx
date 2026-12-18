import { Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export interface FeedFiltersProps {
  searchQuery: string;
  tagFilter: string;
  onSearchQueryChange: (value: string) => void;
  onTagFilterChange: (value: string) => void;
  onReset: () => void;
}

export function FeedFilters({
  searchQuery,
  tagFilter,
  onSearchQueryChange,
  onTagFilterChange,
  onReset,
}: FeedFiltersProps) {
  const hasFilters =
    searchQuery.trim().length > 0 || tagFilter.trim().length > 0;

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <div className="relative flex-1">
        <Search className="text-muted-foreground pointer-events-none absolute top-2.5 left-3 size-4" />
        <Input
          aria-label="Search feed updates"
          value={searchQuery}
          onChange={(event) => onSearchQueryChange(event.target.value)}
          placeholder="Search progress updates..."
          className="pl-9"
        />
      </div>

      <Input
        aria-label="Filter updates by tag"
        value={tagFilter}
        onChange={(event) => onTagFilterChange(event.target.value)}
        placeholder="Filter by tag (e.g., milestone)"
        className="sm:w-64"
      />

      {hasFilters && (
        <Button type="button" size="sm" variant="ghost" onClick={onReset}>
          <X className="size-3.5" />
          Clear
        </Button>
      )}
    </div>
  );
}
