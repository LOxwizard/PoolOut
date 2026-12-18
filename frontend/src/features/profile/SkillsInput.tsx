import { Plus, X } from 'lucide-react';
import { useState, type KeyboardEvent } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export interface SkillsInputProps {
  id?: string;
  value: string[];
  onChange: (nextSkills: string[]) => void;
  disabled?: boolean;
}

const MAX_SKILLS = 20;

export function SkillsInput({
  id = 'skills-input',
  value,
  onChange,
  disabled = false,
}: SkillsInputProps) {
  const [draft, setDraft] = useState('');

  const addSkill = () => {
    const trimmed = draft.trim();
    if (!trimmed || value.length >= MAX_SKILLS) {
      return;
    }

    const exists = value.some(
      (item) => item.toLowerCase() === trimmed.toLowerCase()
    );
    if (exists) {
      setDraft('');
      return;
    }

    onChange([...value, trimmed.slice(0, 40)]);
    setDraft('');
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault();
      addSkill();
    }
  };

  const removeSkill = (target: string) => {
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
          placeholder="Add a skill (e.g., React, Embedded C, PyTorch)"
          disabled={disabled || value.length >= MAX_SKILLS}
          maxLength={40}
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={addSkill}
          disabled={disabled || draft.trim().length === 0 || value.length >= MAX_SKILLS}
        >
          <Plus className="size-4" />
          Add
        </Button>
      </div>

      {value.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {value.map((skill) => (
            <Badge key={skill} variant="secondary" className="gap-1.5 pr-1">
              <span>{skill}</span>
              <button
                type="button"
                onClick={() => removeSkill(skill)}
                disabled={disabled}
                aria-label={`Remove skill ${skill}`}
                className="text-muted-foreground hover:text-foreground rounded-xs p-0.5 focus-visible:ring-2 focus-visible:outline-none"
              >
                <X className="size-3" />
              </button>
            </Badge>
          ))}
        </div>
      ) : (
        <p className="text-muted-foreground text-xs">
          Press Enter or click Add to tag your technical skills (up to 20).
        </p>
      )}
    </div>
  );
}
