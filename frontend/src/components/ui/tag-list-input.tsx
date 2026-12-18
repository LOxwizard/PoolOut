import { Plus, X } from 'lucide-react';
import { useState, type KeyboardEvent } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export interface TagListInputProps {
  id: string;
  value: string[];
  onChange: (nextItems: string[]) => void;
  placeholder: string;
  emptyHint: string;
  itemLabel?: string;
  maxItems?: number;
  maxLength?: number;
  disabled?: boolean;
}

export function TagListInput({
  id,
  value,
  onChange,
  placeholder,
  emptyHint,
  itemLabel = 'item',
  maxItems = 20,
  maxLength = 40,
  disabled = false,
}: TagListInputProps) {
  const [draft, setDraft] = useState('');

  const addItem = () => {
    const trimmed = draft.trim();
    if (!trimmed || value.length >= maxItems) {
      return;
    }

    const exists = value.some(
      (item) => item.toLowerCase() === trimmed.toLowerCase()
    );
    if (exists) {
      setDraft('');
      return;
    }

    onChange([...value, trimmed.slice(0, maxLength)]);
    setDraft('');
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault();
      addItem();
    }
  };

  const removeItem = (target: string) => {
    onChange(value.filter((item) => item !== target));
  };

  return (
    <div className="space-y-2.5">
      <div className="flex gap-2">
        <Input
          id={id}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={disabled || value.length >= maxItems}
          maxLength={maxLength}
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={addItem}
          disabled={disabled || draft.trim().length === 0 || value.length >= maxItems}
        >
          <Plus className="size-4" />
          Add
        </Button>
      </div>

      {value.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {value.map((item) => (
            <Badge key={item} variant="secondary" className="gap-1.5 pr-1">
              <span>{item}</span>
              <button
                type="button"
                onClick={() => removeItem(item)}
                disabled={disabled}
                aria-label={`Remove ${itemLabel} ${item}`}
                className="text-muted-foreground hover:text-foreground rounded-xs p-0.5 focus-visible:ring-2 focus-visible:outline-none"
              >
                <X className="size-3" />
              </button>
            </Badge>
          ))}
        </div>
      ) : (
        <p className="text-muted-foreground text-xs">{emptyHint}</p>
      )}
    </div>
  );
}
