import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { TagListInput } from '@/components/ui/tag-list-input';
import { Textarea } from '@/components/ui/textarea';
import { useCreateUpdate } from '@/features/updates/updateApi';
import {
  updateFormSchema,
  type UpdateFormValues,
} from '@/features/updates/updateSchema';
import type { SessionDto } from '@/types/session';

export interface UpdateComposerFormProps {
  fixedSessionId?: string;
  availableSessions?: SessionDto[];
  onCreated?: () => void;
  onCancel?: () => void;
}

export function UpdateComposerForm({
  fixedSessionId,
  availableSessions,
  onCreated,
  onCancel,
}: UpdateComposerFormProps) {
  const createUpdate = useCreateUpdate();
  const defaultSessionId =
    fixedSessionId ?? availableSessions?.[0]?.id ?? '';

  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<UpdateFormValues>({
    resolver: zodResolver(updateFormSchema),
    defaultValues: {
      sessionId: defaultSessionId,
      title: '',
      content: '',
      tags: [],
    },
  });

  const onSubmit = (values: UpdateFormValues) => {
    createUpdate.mutate(
      {
        sessionId: fixedSessionId ?? values.sessionId,
        title: values.title || undefined,
        content: values.content,
        tags: values.tags,
      },
      {
        onSuccess: () => {
          reset({
            sessionId: fixedSessionId ?? values.sessionId,
            title: '',
            content: '',
            tags: [],
          });
          onCreated?.();
        },
      }
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Log Progress Update</CardTitle>
        <CardDescription>
          Share milestones, prototypes, or blockers with potential
          collaborators.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {!fixedSessionId && availableSessions && (
            <div className="space-y-2">
              <Label htmlFor="update-session">Project Session</Label>
              <select
                id="update-session"
                className="border-input bg-background/60 focus-visible:border-ring focus-visible:ring-ring/50 flex h-9 w-full rounded-md border px-3 py-1 text-sm outline-none focus-visible:ring-[3px]"
                {...register('sessionId')}
              >
                {availableSessions.map((session) => (
                  <option key={session.id} value={session.id}>
                    {session.title} ({session.status})
                  </option>
                ))}
              </select>
              {errors.sessionId && (
                <p className="text-destructive text-xs">
                  {errors.sessionId.message}
                </p>
              )}
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="update-title">Headline (optional)</Label>
            <Input
              id="update-title"
              maxLength={120}
              placeholder="e.g., Completed motor controller PCB v1"
              {...register('title')}
            />
            {errors.title && (
              <p className="text-destructive text-xs">{errors.title.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="update-content">Progress Details</Label>
            <Textarea
              id="update-content"
              rows={4}
              maxLength={2000}
              placeholder="What did you build or learn today? Mention what help you need next."
              {...register('content')}
            />
            {errors.content && (
              <p className="text-destructive text-xs">
                {errors.content.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="update-tags">Tags (optional)</Label>
            <Controller
              control={control}
              name="tags"
              render={({ field }) => (
                <TagListInput
                  id="update-tags"
                  value={field.value}
                  onChange={field.onChange}
                  placeholder="e.g., milestone, ros2, prototype"
                  emptyHint="Add up to 10 tags to help students discover this update."
                  itemLabel="tag"
                  maxItems={10}
                  maxLength={30}
                  disabled={createUpdate.isPending}
                />
              )}
            />
            {errors.tags && (
              <p className="text-destructive text-xs">{errors.tags.message}</p>
            )}
          </div>

          {createUpdate.isError && (
            <p className="text-destructive text-sm">
              {createUpdate.error instanceof Error
                ? createUpdate.error.message
                : 'Failed to post update'}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="submit"
              size="sm"
              disabled={createUpdate.isPending}
            >
              {createUpdate.isPending ? 'Posting...' : 'Post update'}
            </Button>
            {onCancel && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={createUpdate.isPending}
                onClick={onCancel}
              >
                Cancel
              </Button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
