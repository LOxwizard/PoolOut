import { ArrowLeft } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { SessionForm } from '@/features/sessions/SessionForm';
import { useCreateSession } from '@/features/sessions/sessionApi';
import type { SessionFormValues } from '@/features/sessions/sessionSchema';

export function CreateSessionPage() {
  const navigate = useNavigate();
  const createSession = useCreateSession();

  const handleSubmit = (values: SessionFormValues) => {
    const initialStatus =
      values.status === 'in-progress' ? 'in-progress' : 'open';

    createSession.mutate(
      {
        title: values.title,
        summary: values.summary,
        description: values.description,
        techStack: values.techStack,
        neededRoles: values.neededRoles,
        neededSkills: values.neededSkills,
        status: initialStatus,
      },
      {
        onSuccess: (created) => {
          void navigate(`/pools/${created.id}`);
        },
      }
    );
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Button asChild variant="ghost" size="sm">
        <Link to="/pools">
          <ArrowLeft className="size-4" />
          Back to pools
        </Link>
      </Button>

      <SessionForm
        mode="create"
        isSubmitting={createSession.isPending}
        errorMessage={
          createSession.isError
            ? createSession.error instanceof Error
              ? createSession.error.message
              : 'Failed to create project pool'
            : null
        }
        onSubmit={handleSubmit}
        onCancel={() => {
          void navigate('/pools');
        }}
      />
    </div>
  );
}
