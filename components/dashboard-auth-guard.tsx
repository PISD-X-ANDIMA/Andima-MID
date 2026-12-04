'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { supabase } from '@/lib/supabaseClient';
import MidDashboardSkeleton from '@/app/dashboard/skeleton';

export default function DashboardAuthGuard({ children }: { children: ReactNode }) {
  const [verified, setVerified] = useState(false);
  useEffect(() => {
    let active = true;
    void supabase.auth.getUser().then(({ data: { user }, error }) => {
      if (!active) return;
      if (error || !user) window.location.replace('/login');
      else setVerified(true);
    }).catch(() => { if (active) window.location.replace('/login'); });
    return () => { active = false; };
  }, []);
  return verified ? <>{children}</> : <MidDashboardSkeleton />;
}
