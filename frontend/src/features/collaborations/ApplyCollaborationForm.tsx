import { zodResolver } from '@hookform/resolvers/zod';
import { Send } from 'lucide-react';
import { useForm } from 'react-hook-form';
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
import { Textarea } from '@/components/ui/textarea';
import { useCreateCollaboration } from '@/features/collaborations/collaborationApi';
import {
  collaborationFormSchema,
  type CollaborationFormValues,
} from '@/features/collaborations/collaborationSchema';

export interface ApplyCollaborationFormProps {
  sessionId: string;
  neededRoles: string[];
}

export function ApplyCollaborationForm({
  sessionId,
  neededRoles,
}: ApplyCollaborationFormProps) {
  const createCollaboration = useCreateCollaboration();

  const {
    register,
    setValue,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CollaborationFormValues>({
    resolver: zodResolver(collaborationFormSchema),
    defaultValues: {
      roleAppliedFor: neededRoles[0] ?? '',
      pitchMessage: '',
    },
  });

  const onSubmit = (values: CollaborationFormValues) => {
    createCollaboration.mutate(
      {
        sessionId,
        roleAppliedFor: values.roleAppliedFor || undefined,
        pitchMessage: values.pitchMessage,
      },
      {
        onSuccess: () => {
          reset({
            roleAppliedFor: neededRoles[0] ?? '',
            pitchMessage: '',
          });
        },
      }
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Request to Join Session</CardTitle>
        <CardDescription>
          Pitch how your skills fit this project so the Project Lead can review
          and add you.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="collab-role">Role (optional)</Label>
            <Input
              id="collab-role"
              maxLength={60}
              placeholder="e.g., Backend Developer, ML Engineer"
              {...register('roleAppliedFor')}
            />
            {neededRoles.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {neededRoles.map((role) => (
                  <Button
                    key={role}
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-7 px-2.5 text-xs"
                    onClick={() =>
                      setValue('roleAppliedFor', role, { shouldDirty: true })
                    }
                  >
                    {role}
                  </Button>
                ))}
              </div>
            )}
            {errors.roleAppliedFor && (
              <p className="text-destructive text-xs">
                {errors.roleAppliedFor.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="collab-pitch">Your Pitch</Label>
            <Textarea
              id="collab-pitch"
              rows={3}
              maxLength={1000}
              placeholder="Introduce yourself, relevant projects/skills, and what you'd like to build here."
              {...register('pitchMessage')}
            />
            {errors.pitchMessage && (
              <p className="text-destructive text-xs">
                {errors.pitchMessage.message}
              </p>
            )}
          </div>

          {createCollaboration.isError && (
            <p className="text-destructive text-sm">
              {createCollaboration.error instanceof Error
                ? createCollaboration.error.message
                : 'Failed to submit collaboration request'}
            </p>
          )}

          <Button
            type="submit"
            size="sm"
            disabled={createCollaboration.isPending}
          >
            <Send className="size-3.5" />
            {createCollaboration.isPending
              ? 'Sending request...'
              : 'Send join request'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
