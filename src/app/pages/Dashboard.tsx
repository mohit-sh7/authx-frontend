import { useEffect, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { Activity, ArrowRight, ArrowUpRight, Braces, Fingerprint, KeyRound, LogIn, ShieldCheck, UserPlus, Users } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Link } from '../lib/router';
import { Button } from '../components/ui/button';
import { EmptyWorkspaceState } from '../components/EmptyWorkspaceState';

type DashboardStats = {
  projects: number;
  users: number;
  activeSessions: number;
  mfaAdoption: number;
  recentEvents: Array<{ id: string; event: string; userId: string | null; createdAt: string }>;
  sessionActivity: Array<{ date: string; count: number }>;
};

const eventDetails: Record<string, { label: string; icon: typeof LogIn; tone: string }> = {
  USER_LOGIN: { label: 'User signed in', icon: LogIn, tone: 'bg-signal-soft text-signal' },
  SESSION_REVOKED: { label: 'Session revoked', icon: KeyRound, tone: 'bg-tone-amber-soft text-tone-amber' },
  MFA_ENABLED: { label: 'MFA enabled', icon: Fingerprint, tone: 'bg-tone-lavender-soft text-tone-lavender' },
  USER_LOGOUT: { label: 'User signed out', icon: UserPlus, tone: 'bg-positive-soft text-positive' },
};

const shortDate = new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', timeZone: 'UTC' });
const formatChartDate = (value: string) => shortDate.format(new Date(value));

function SessionTrend({ activity }: { activity: DashboardStats['sessionActivity'] }) {
  const [range, setRange] = useState<'all' | 'recent'>('all');
  const reduceMotion = useReducedMotion();
  const data = range === 'recent' ? activity.slice(-3) : activity;
  const dates = data.length > 0
    ? `${formatChartDate(data[0].date)} – ${formatChartDate(data[data.length - 1].date)}`
    : 'No sessions yet';
  const maxCount = data.length > 0 ? Math.max(...data.map(({ count }) => count), 1) : 20;
  const chartCeiling = Math.max(20, Math.ceil(maxCount / 20) * 20);
  return (
    <section className="min-w-0 rounded-lg border bg-card p-4 sm:p-5" aria-labelledby="sessions-title">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 id="sessions-title" className="font-display text-lg font-extrabold">Session activity</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">Weekly active session counts</p>
        </div>
        <div role="group" aria-label="Session chart date range" className="inline-flex max-w-full rounded-xl border bg-background p-0.5">
          {([{ value: 'all', label: 'All weeks' }, { value: 'recent', label: 'Last 3' }] as const).map(({ value, label }) => (
            <button key={value} type="button" aria-pressed={range === value} onClick={() => setRange(value)}
              className={`min-h-11 rounded-lg px-2.5 text-sm font-semibold transition-colors motion-reduce:transition-none ${range === value ? 'bg-signal-soft text-signal' : 'text-muted-foreground hover:text-foreground'}`}>
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 border-t pt-3 text-sm text-muted-foreground">
        <span className="flex items-center gap-2"><span aria-hidden="true" className="size-2 rounded-full bg-signal" /> Active sessions</span>
        <span aria-live="polite">{dates}</span>
      </div>
      <ul className="sr-only">
        {data.map(({ date, count }) => <li key={date}>{formatChartDate(date)}: {count} active sessions</li>)}
      </ul>
      <div className="h-60 w-full min-w-0 font-mono">
        {data.length === 0 ? (
          <div className="flex h-full items-center justify-center rounded-md border border-dashed text-sm text-muted-foreground">
            No session activity recorded yet.
          </div>
        ) : (
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 12, right: 22, bottom: 3, left: 12 }}>
            <defs>
              <linearGradient id="session-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--signal)" stopOpacity={0.26} />
                <stop offset="100%" stopColor="var(--signal)" stopOpacity={0.025} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="4 4" />
            <XAxis dataKey="date" padding={{ left: 12, right: 12 }} axisLine={false} tickLine={false} tickMargin={12}
              tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }} tickFormatter={formatChartDate} />
            <YAxis width={28} domain={[0, chartCeiling]} axisLine={false} tickLine={false} tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }} />
            <Tooltip labelFormatter={(value) => typeof value === 'string' ? formatChartDate(value) : ''}
              contentStyle={{ background: 'var(--card)', color: 'var(--foreground)', borderColor: 'var(--border)', borderRadius: 8 }}
              itemStyle={{ color: 'var(--foreground)' }} />
            <Area type="monotone" dataKey="count" name="Active sessions" stroke="var(--signal)" strokeWidth={2.5}
              fill="url(#session-fill)" fillOpacity={1} dot={{ r: 4, fill: 'var(--card)', strokeWidth: 2 }}
              isAnimationActive={reduceMotion === false} animationDuration={390} animationEasing="ease-out" />
          </AreaChart>
        </ResponsiveContainer>
        )}
      </div>
    </section>
  );
}

function RecentEvents({ events }: { events: DashboardStats['recentEvents'] }) {
  return (
    <section className="min-w-0 rounded-lg border bg-card" aria-labelledby="activity-title">
      <div className="border-b px-4 py-4 sm:px-5">
        <h2 id="activity-title" className="font-display text-lg font-extrabold">Recent activity</h2>
        <p className="mt-0.5 text-sm text-muted-foreground">Latest events from the audit log</p>
      </div>
      <ul className="divide-y px-4 sm:px-5">
        {events.length === 0 ? (
          <li className="py-6 text-sm text-muted-foreground">No audit events recorded yet.</li>
        ) : (
          events.slice(0, 4).map((event) => {
            const { label, icon: Icon, tone } = eventDetails[event.event] ?? {
              label: event.event,
              icon: ShieldCheck,
              tone: 'bg-signal-soft text-signal',
            };
            return (
              <li key={event.id} className="flex items-center gap-3 py-3">
                <span className={`grid size-9 shrink-0 place-items-center rounded-xl ${tone}`}>
                  <Icon size={16} aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold">{label}</p>
                  <p className="break-all text-sm text-muted-foreground">{event.userId ?? 'System'}</p>
                </div>
                <time dateTime={event.createdAt} className="shrink-0 text-sm text-muted-foreground">{formatChartDate(event.createdAt)}</time>
              </li>
            );
          })
        )}
      </ul>
      <Link to="/audit-logs" className="group flex min-h-11 items-center gap-2 rounded-b-lg border-t px-4 text-sm font-semibold text-signal hover:bg-signal-soft sm:px-5">
        View audit log <ArrowRight className="motion-safe:transition-transform motion-safe:group-hover:translate-x-1" size={15} aria-hidden="true" />
      </Link>
    </section>
  );
}

export function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<DashboardStats>({
    projects: 0,
    users: 0,
    activeSessions: 0,
    mfaAdoption: 0,
    recentEvents: [],
    sessionActivity: [],
  });

  useEffect(() => {
    let active = true;
    apiRequest<DashboardStats>('/v1/dashboard/stats')
      .then((res) => { if (active) setStats(res); })
      .catch(() => {})
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const metrics = [
    { label: 'Projects', value: stats.projects.toLocaleString(), change: 'live', icon: Braces, tone: 'bg-tone-lavender-soft text-tone-lavender' },
    { label: 'Total users', value: stats.users.toLocaleString(), change: 'live', icon: Users, tone: 'bg-signal-soft text-signal' },
    { label: 'Active sessions', value: stats.activeSessions.toLocaleString(), change: 'live', icon: Activity, tone: 'bg-positive-soft text-positive' },
    { label: 'MFA adoption', value: `${stats.mfaAdoption}%`, change: 'live', icon: ShieldCheck, tone: 'bg-tone-amber-soft text-tone-amber' },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b pb-5 motion-safe:animate-console-reveal">
        <div>
          <p className="mb-2 font-mono text-sm font-medium text-signal">Workspace / Monitoring</p>
          <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">Identity overview</h1>
          <p className="mt-2 text-sm text-muted-foreground">Live metrics, session trends, and recent audit events.</p>
        </div>
        <Button asChild variant="outline" className="min-h-11 bg-card">
          <Link to="/projects">View projects <ArrowUpRight aria-hidden="true" /></Link>
        </Button>
      </header>

      {!loading && stats.projects === 0 ? (
        <EmptyWorkspaceState kind="project" />
      ) : (
        <>
          <section aria-label="Workspace metrics">
            <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border bg-border lg:grid-cols-4">
              {metrics.map(({ label, value, change, icon: Icon, tone }, index) => (
                <div key={label} style={{ animationDelay: `${index * 42}ms` }}
                  className="min-w-0 bg-card p-3 motion-safe:animate-console-fade sm:p-4">
                  <dt className="text-sm font-semibold text-muted-foreground">
                    <span className={`mb-2.5 grid size-9 place-items-center rounded-xl ${tone}`}>
                      <Icon size={18} aria-hidden="true" />
                    </span>
                    {label}
                  </dt>
                  <dd className="mt-1.5 flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1.5">
                    <span className="font-display text-2xl font-extrabold tracking-tight tabular-nums sm:text-3xl">{value}</span>
                    <span className="inline-flex items-center gap-0.5 rounded-full bg-positive-soft px-1.5 py-0.5 font-mono text-xs font-medium text-positive">
                      <ArrowUpRight size={12} aria-hidden="true" /> {change}
                    </span>
                  </dd>
                </div>
              ))}
            </dl>
          </section>
          <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
            <SessionTrend activity={stats.sessionActivity || []} />
            <RecentEvents events={stats.recentEvents} />
          </div>
        </>
      )}
    </div>
  );
}
