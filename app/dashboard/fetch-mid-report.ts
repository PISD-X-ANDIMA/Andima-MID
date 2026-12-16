import { supabase } from '@/lib/supabaseClient';

export type MidDashboardSummary = {
  employees: number;
  vacancies: number;
  kpis: number;
  customers: number;
  completedTasks: number;
  profit: number;
  outstanding: number;
  highRisk: number;
};

const RETRY_DELAY_MS = 600;
// Beberapa komponen dashboard memuat laporan bersamaan; satu refresh sesi dipakai bersama
// supaya refresh token tidak dipakai berkali-kali.
let refreshingSession: Promise<string | null> | null = null;

function refreshAccessToken() {
  refreshingSession ??= supabase.auth.refreshSession()
    .then(({ data, error }) => (error ? null : data.session?.access_token ?? null))
    .catch(() => null)
    .finally(() => { refreshingSession = null; });
  return refreshingSession;
}

function wait(ms: number, signal?: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(signal.reason);
    }, { once: true });
  });
}

export async function fetchMidReport<T>(path: string, signal?: AbortSignal, neonSession = false): Promise<T> {
  let token: string | null = null;
  if (!neonSession) {
    const { data: { session }, error } = await supabase.auth.getSession();
    signal?.throwIfAborted();
    if (error) throw error;
    if (!session) throw new Error('Sesi login tidak ditemukan.');
    token = session.access_token;
  }

  const request = (accessToken: string | null) => {
    const headers = new Headers();
    if (accessToken) headers.set('Authorization', `Bearer ${accessToken}`);
    return fetch(path, { headers, cache: 'no-store', signal });
  };

  let response: Response;
  try {
    response = await request(token);
  } catch (error) {
    if (signal?.aborted) throw error;
    // Koneksi sempat putus: coba sekali lagi.
    await wait(RETRY_DELAY_MS, signal);
    response = await request(token);
  }

  if (!response.ok) {
    if (response.status === 401 && !neonSession) {
      // Token bisa kedaluwarsa saat tab lama dibiarkan atau laptop tidur: perbarui sesi lalu ulangi sekali.
      const freshToken = await refreshAccessToken();
      signal?.throwIfAborted();
      if (freshToken) response = await request(freshToken);
    } else if (response.status >= 500) {
      // Gangguan sesaat di server, Supabase, atau database: ulangi sekali.
      await wait(RETRY_DELAY_MS, signal);
      response = await request(token);
    }
  }

  // Respons non-JSON (mis. halaman timeout dari hosting) jangan berakhir sebagai SyntaxError yang membingungkan.
  const result = await response.json().catch(() => ({})) as { data?: T; error?: string };
  if (!response.ok || result.data === undefined) throw new Error(result.error || 'Data MID gagal dimuat.');
  return result.data;
}
