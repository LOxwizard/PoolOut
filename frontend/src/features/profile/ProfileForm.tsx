import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2 } from 'lucide-react';
import { useEffect } from 'react';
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
import { Textarea } from '@/components/ui/textarea';
import { SkillsInput } from '@/features/profile/SkillsInput';
import { useUpdateProfile } from '@/features/profile/profileApi';
import {
  profileFormSchema,
  type ProfileFormValues,
} from '@/features/profile/profileSchema';
import type { UserDto } from '@/types/user';

export interface ProfileFormProps {
  user: UserDto;
}

function toDefaultValues(user: UserDto): ProfileFormValues {
  return {
    name: user.name,
    college: user.college,
    branch: user.branch,
    graduationYear:
      user.graduationYear !== null ? String(user.graduationYear) : '',
    skills: user.skills,
    bio: user.bio,
    avatarUrl: user.avatarUrl,
  };
}

export function ProfileForm({ user }: ProfileFormProps) {
  const updateProfile = useUpdateProfile();

  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: toDefaultValues(user),
  });

  useEffect(() => {
    reset(toDefaultValues(user));
  }, [user, reset]);

  const onSubmit = (values: ProfileFormValues) => {
    updateProfile.mutate({
      name: values.name,
      college: values.college,
      branch: values.branch,
      graduationYear:
        values.graduationYear === '' ? null : Number(values.graduationYear),
      skills: values.skills,
      bio: values.bio,
      avatarUrl: values.avatarUrl,
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Student Profile</CardTitle>
        <CardDescription>
          Share your academic background and skills so project leads and
          collaborators can connect with you.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="profile-name">Display Name</Label>
              <Input
                id="profile-name"
                placeholder="Ada Lovelace"
                {...register('name')}
              />
              {errors.name && (
                <p className="text-destructive text-xs">{errors.name.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="profile-college">College / Institution</Label>
              <Input
                id="profile-college"
                placeholder="NIT / IIIT / State Engineering College"
                {...register('college')}
              />
              {errors.college && (
                <p className="text-destructive text-xs">
                  {errors.college.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="profile-branch">Branch / Major</Label>
              <Input
                id="profile-branch"
                placeholder="Computer Science & Engineering"
                {...register('branch')}
              />
              {errors.branch && (
                <p className="text-destructive text-xs">
                  {errors.branch.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="profile-grad-year">
                Graduation Year (optional)
              </Label>
              <Input
                id="profile-grad-year"
                inputMode="numeric"
                placeholder="2027"
                {...register('graduationYear')}
              />
              {errors.graduationYear && (
                <p className="text-destructive text-xs">
                  {errors.graduationYear.message}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="profile-avatar">Avatar URL (optional)</Label>
            <Input
              id="profile-avatar"
              type="url"
              placeholder="https://..."
              {...register('avatarUrl')}
            />
            {errors.avatarUrl && (
              <p className="text-destructive text-xs">
                {errors.avatarUrl.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="skills-input">Skills & Technologies</Label>
            <Controller
              control={control}
              name="skills"
              render={({ field }) => (
                <SkillsInput
                  id="skills-input"
                  value={field.value}
                  onChange={field.onChange}
                  disabled={updateProfile.isPending}
                />
              )}
            />
            {errors.skills && (
              <p className="text-destructive text-xs">{errors.skills.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="profile-bio">Bio</Label>
            <Textarea
              id="profile-bio"
              rows={4}
              maxLength={500}
              placeholder="What are you building or excited to collaborate on?"
              {...register('bio')}
            />
            {errors.bio && (
              <p className="text-destructive text-xs">{errors.bio.message}</p>
            )}
          </div>

          {updateProfile.isError && (
            <p className="text-destructive text-sm">
              {updateProfile.error instanceof Error
                ? updateProfile.error.message
                : 'Failed to save profile'}
            </p>
          )}

          {updateProfile.isSuccess && !isDirty && (
            <p className="flex items-center gap-1.5 text-sm text-emerald-400">
              <CheckCircle2 className="size-4" />
              Profile saved.
            </p>
          )}

          <div className="flex items-center gap-3">
            <Button type="submit" disabled={updateProfile.isPending}>
              {updateProfile.isPending ? 'Saving...' : 'Save profile'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
