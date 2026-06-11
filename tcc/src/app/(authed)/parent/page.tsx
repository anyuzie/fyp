import { redirect } from 'next/navigation';
import { meServer } from '@/src/lib/api/auth.server';

export default async function ParentHomePage() {
  const user = await meServer();

  if (!user) redirect('/login');
  if (user.role !== 'parent') redirect('/unauthorized');
  if (user.status === 'deactivated') redirect('/unauthorized');

  if (!user.user_flags?.onboarding_completed) {
    redirect('/onboarding');
  }

  redirect('/parent/surveys');
}
