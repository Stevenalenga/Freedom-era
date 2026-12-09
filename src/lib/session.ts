import { cache } from 'react';
import { auth } from '@/auth';

export const isLoggedIn = cache(async () => {
  const session = await auth();
  return Boolean(session?.user);
});
