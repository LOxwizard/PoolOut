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
import {
  sessionFormSchema,
  type SessionFormValues,
} from '@/features/sessions/sessionSchema';

export interface SessionFormProps {
  mode: 'create' | 'edit';
  initialValues?: Partial<SessionFormValues>;
  isSubmitting: boolean;
  errorMessage?: string | null;
  onSubmit: (values: SessionFormValues) => void;
  onCancel?: () => void;
}

export function SessionForm({
  mode,
  initialValues,
  isSubmitting,
  errorMessage,
  onSubmit,
  onCancel,
}: SessionFormProps) {
  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SessionFormValues>({
    resolver: zodResolver(sessionFormSchema),
    defaultValues: {
      title: initialValues?.title ?? '',
      summary: initialValues?.summary ?? '',
      description: initialValues?.description ?? '',
      techStack: initialValues?.techStack ?? [],
      neededRoles: initialValues?.neededRoles ?? [],
      neededSkills: initialValues?.neededSkills ?? [],
      status: initialValues?.status ?? 'open',
    },
  });

  const allowedStatuses: Array<{
    value: SessionFormValues['status'];
    label: string;
  }> =
    mode === 'create'
      ? [
          { value: 'open', label: 'Open (Recruiting)' },
          { value: 'in-progress', label: 'In Progress' },
        ]
      : [
          { value: 'open', label: 'Open (Recruiting)' },
          { value: 'in-progress', label: 'In Progress' },
          { value: 'closed', label: 'Completed' },
        ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          {mode === 'create' ? 'Launch a Project Pool' : 'Edit Project Pool'}
        </CardTitle>
        <CardDescription>
          Define your project vision, stack, and the collaborators your pool
          needs to ship together.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="session-title">Pool Title</Label>
            <Input
              id="session-title"
              placeholder="Autonomous Campus Delivery Rover"
              maxLength={120}
              {...register('title')}
            />
            {errors.title && (
              <p className="text-destructive text-xs">{errors.title.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="session-summary">Short Summary</Label>
            <Textarea
              id="session-summary"
              rows={2}
              maxLength={280}
              placeholder="One- or two-sentence pitch shown in discovery cards."
              {...register('summary')}
            />
            {errors.summary && (
              <p className="text-destructive text-xs">
                {errors.summary.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="session-description">
              Problem & Project Vision
            </Label>
            <Textarea
              id="session-description"
              rows={6}
              maxLength={4000}
              placeholder="Describe the problem you are solving, current progress, architecture, and what collaborators will build."
              {...register('description')}
            />
            {errors.description && (
              <p className="text-destructive text-xs">
                {errors.description.message}
              </p>
            )}
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="session-roles">Open Roles</Label>
              <Controller
                control={control}
                name="neededRoles"
                render={({ field }) => (
                  <TagListInput
                    id="session-roles"
                    value={field.value}
                    onChange={field.onChange}
                    placeholder="e.g., Firmware Engineer, UI Developer"
                    emptyHint="Add roles you need (up to 15)."
                    itemLabel="role"
                    maxItems={15}
                    maxLength={60}
                    disabled={isSubmitting}
                  />
                )}
              />
              {errors.neededRoles && (
                <p className="text-destructive text-xs">
                  {errors.neededRoles.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="session-skills">Needed Skills</Label>
              <Controller
                control={control}
                name="neededSkills"
                render={({ field }) => (
                  <TagListInput
                    id="session-skills"
                    value={field.value}
                    onChange={field.onChange}
                    placeholder="e.g., ROS2, TypeScript, PCB Design"
                    emptyHint="Tag specific skills collaborators should bring (up to 20)."
                    itemLabel="skill"
                    maxItems={20}
                    maxLength={40}
                    disabled={isSubmitting}
                  />
                )}
              />
              {errors.neededSkills && (
                <p className="text-destructive text-xs">
                  {errors.neededSkills.message}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="session-tech">Tech Stack</Label>
            <Controller
              control={control}
              name="techStack"
              render={({ field }) => (
                <TagListInput
                  id="session-tech"
                  value={field.value}
                  onChange={field.onChange}
                  placeholder="e.g., React, Express, MongoDB, ESP32"
                  emptyHint="List the tools and frameworks your project uses (up to 20)."
                  itemLabel="tech item"
                  maxItems={20}
                  maxLength={40}
                  disabled={isSubmitting}
                />
              )}
            />
            {errors.techStack && (
              <p className="text-destructive text-xs">
                {errors.techStack.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="session-status">Pool Status</Label>
            <select
              id="session-status"
              className="border-input bg-background/60 focus-visible:border-ring focus-visible:ring-ring/50 flex h-9 w-full max-w-xs rounded-md border px-3 py-1 text-sm outline-none focus-visible:ring-[3px]"
              {...register('status')}
            >
              {allowedStatuses.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            {errors.status && (
              <p className="text-destructive text-xs">{errors.status.message}</p>
            )}
          </div>

          {errorMessage && (
            <p className="text-destructive text-sm">{errorMessage}</p>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting
                ? mode === 'create'
                  ? 'Creating...'
                  : 'Saving...'
                : mode === 'create'
                  ? 'Create pool'
                  : 'Save changes'}
            </Button>
            {onCancel && (
              <Button
                type="button"
                variant="outline"
                onClick={onCancel}
                disabled={isSubmitting}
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
