import type { ReactNode } from 'react';
import AuthTabGuard from '@/components/dashboard-auth-guard';

export default function ProfileLayout({ children }: { children: ReactNode }) {
  return <AuthTabGuard>{children}</AuthTabGuard>;
}
