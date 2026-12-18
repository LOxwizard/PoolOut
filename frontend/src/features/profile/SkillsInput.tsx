import { TagListInput } from '@/components/ui/tag-list-input';

export interface SkillsInputProps {
  id?: string;
  value: string[];
  onChange: (nextSkills: string[]) => void;
  disabled?: boolean;
}

export function SkillsInput({
  id = 'skills-input',
  value,
  onChange,
  disabled = false,
}: SkillsInputProps) {
  return (
    <TagListInput
      id={id}
      value={value}
      onChange={onChange}
      placeholder="Add a skill (e.g., React, Embedded C, PyTorch)"
      emptyHint="Press Enter or click Add to tag your technical skills (up to 20)."
      itemLabel="skill"
      maxItems={20}
      maxLength={40}
      disabled={disabled}
    />
  );
}
