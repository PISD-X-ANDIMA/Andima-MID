import type { ReactNode } from 'react';
import ActivityTracker from '@/components/activity-tracker';
import DashboardAuthGuard from '@/components/dashboard-auth-guard';

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return <DashboardAuthGuard><ActivityTracker />{children}</DashboardAuthGuard>;
}
