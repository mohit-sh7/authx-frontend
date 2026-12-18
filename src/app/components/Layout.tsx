import { ReactNode, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Link, useRouter } from '../lib/router';
import {
  LayoutDashboard,
  FolderKanban,
  Users,
  Key,
  Webhook,
  Activity,
  Building2,
  Shield,
  Menu,
  ChevronRight,
  LogOut,
  Search,
  ArrowUpRight,
} from 'lucide-react';
import { Button } from './ui/button';
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from './ui/sheet';
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from './ui/dialog';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { ThemeToggle } from './ThemeToggle';
import { apiRequest } from '../lib/api';
import { toast } from 'sonner';

interface PlatformUserProfile {
  id: string;
  name: string;
  email: string;
}

interface LayoutProps {
  children: ReactNode;
  onSignOut: () => void;
}

const navItems = [
  { path: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { path: '/projects', label: 'Projects', icon: FolderKanban },
  { path: '/organizations', label: 'Organizations', icon: Building2 },
  { path: '/users', label: 'Users', icon: Users },
  { path: '/sessions', label: 'Sessions', icon: Shield },
  { path: '/api-keys', label: 'API Keys', icon: Key },
  { path: '/webhooks', label: 'Webhooks', icon: Webhook },
  { path: '/audit-logs', label: 'Audit Logs', icon: Activity },
];

const groups = [
  { label: 'Workspace', items: navItems.slice(0, 3) },
  { label: 'Identity', items: navItems.slice(3, 5) },
  { label: 'Developer', items: navItems.slice(5) },
];

const matches = (current: string, path: string) =>
  current === path || current.startsWith(`${path}/`) || (current === '/' && path === '/dashboard');

function AccountCard({
  user,
  onUserUpdated,
  onSignOut,
}: {
  user: PlatformUserProfile | null;
  onUserUpdated: (next: PlatformUserProfile) => void;
  onSignOut: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [nameInput, setNameInput] = useState(user?.name ?? '');
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (user?.name) setNameInput(user.name);
  }, [user?.name]);

  const displayName = user?.name || 'User';
  const displayEmail = user?.email || 'Loading...';
  const initials = displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('') || 'U';

  async function handleSaveName() {
    if (!nameInput.trim()) return;
    setSaving(true);
    try {
      const updated = await apiRequest<PlatformUserProfile>('/v1/platform/auth/me', {
        method: 'PATCH',
        body: JSON.stringify({ name: nameInput.trim() }),
      });
      onUserUpdated(updated);
      toast.success('Account name updated');
      setOpen(false);
    } catch (err: any) {
      toast.error(err?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteAccount() {
    setSaving(true);
    try {
      await apiRequest('/v1/platform/auth/me', { method: 'DELETE' });
      toast.success('Account deleted');
      setOpen(false);
      onSignOut();
    } catch (err: any) {
      toast.error(err?.message || 'Failed to delete account');
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(next) => { setOpen(next); setConfirmDelete(false); }}>
      <DialogTrigger asChild>
        <button
          type="button"
          className="mx-3 mb-3 mt-4 flex w-[calc(100%-1.5rem)] items-center gap-2.5 rounded-xl border bg-background p-2.5 text-left transition-colors hover:border-signal/50 hover:bg-signal-soft/30"
          aria-label="Account settings"
        >
          <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-tone-lavender-soft text-sm font-bold text-tone-lavender">
            {initials}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{displayName}</p>
            <p className="truncate text-xs text-muted-foreground">{displayEmail}</p>
          </div>
        </button>
      </DialogTrigger>
      <DialogContent className="rounded-2xl bg-card p-5 sm:max-w-md">
        <DialogTitle className="font-display text-lg font-extrabold">Account Settings</DialogTitle>
        <DialogDescription>Manage your AuthX console profile and session.</DialogDescription>
        <div className="mt-3 space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="acct-email">Email</Label>
            <Input id="acct-email" value={displayEmail} disabled />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="acct-name">Display Name</Label>
            <div className="flex gap-2">
              <Input
                id="acct-name"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="Your name"
              />
              <Button type="button" onClick={handleSaveName} disabled={saving || !nameInput.trim()}>
                {saving ? 'Saving...' : 'Save'}
              </Button>
            </div>
          </div>
          {user?.id && (
            <div className="space-y-1">
              <Label>Account ID</Label>
              <code className="block truncate rounded border bg-background px-2.5 py-1.5 text-xs text-muted-foreground">
                {user.id}
              </code>
            </div>
          )}
          <div className="flex items-center justify-between border-t pt-4">
            <Button type="button" variant="outline" onClick={onSignOut}>
              <LogOut className="mr-2 size-4" /> Sign out
            </Button>
            {!confirmDelete ? (
              <Button type="button" variant="ghost" className="text-red-500 hover:text-red-600" onClick={() => setConfirmDelete(true)}>
                Delete account
              </Button>
            ) : (
              <Button type="button" variant="destructive" disabled={saving} onClick={handleDeleteAccount}>
                Confirm delete
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function Sidebar({
  onNavigate,
  user,
  onUserUpdated,
  onSignOut,
}: {
  onNavigate?: () => void;
  user: PlatformUserProfile | null;
  onUserUpdated: (next: PlatformUserProfile) => void;
  onSignOut: () => void;
}) {
  const { currentPath } = useRouter();

  return (
    <div className="flex h-full w-full flex-col overflow-y-auto bg-card text-foreground">
      <Link to="/dashboard" onClick={onNavigate} className="mx-3 my-4 flex min-h-14 items-center gap-3 rounded-xl px-2">
        <span className="grid size-10 shrink-0 place-items-center rounded-[13px] bg-brand-action text-brand-action-ink shadow-sm">
          <svg viewBox="0 0 24 24" fill="none" width="23" height="23" aria-hidden="true">
            <path d="M5 18 11 5h2l6 13M8 13h8m-4 1v5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square" />
          </svg>
        </span>
        <span><span className="block font-display text-xl font-extrabold leading-tight tracking-tight">AuthX</span><span className="text-sm text-muted-foreground">Identity console</span></span>
      </Link>
      <nav aria-label="Console navigation" className="flex-1 space-y-5 px-3 py-3">
        {groups.map(({ label, items }) => (
          <div key={label}>
            <p className="mb-1.5 px-3 text-sm font-semibold text-muted-foreground">{label}</p>
            {items.map(({ path, label, icon: Icon }) => {
              const active = matches(currentPath, path);
              return (
                <Link key={path} to={path} onClick={onNavigate} aria-current={active ? 'page' : undefined}
                  className={`my-0.5 flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm transition-colors motion-reduce:transition-none ${active ? 'bg-signal-soft font-bold text-signal' : 'font-medium text-muted-foreground hover:bg-background hover:text-foreground'}`}>
                  <Icon size={17} aria-hidden="true" />
                  {label}
                  {active && <span aria-hidden="true" className="ml-auto size-1.5 rounded-full bg-signal motion-safe:animate-confirm-pop" />}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>
      <AccountCard user={user} onUserUpdated={onUserUpdated} onSignOut={onSignOut} />
    </div>
  );
}

function MobileSidebar({
  user,
  onUserUpdated,
  onSignOut,
}: {
  user: PlatformUserProfile | null;
  onUserUpdated: (next: PlatformUserProfile) => void;
  onSignOut: () => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" className="size-11 shrink-0" aria-label="Open navigation">
          <Menu className="w-5 h-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-72 max-w-[90vw] p-0 text-foreground motion-reduce:animate-none">
        <SheetTitle className="sr-only">Console navigation</SheetTitle>
        <SheetDescription className="sr-only">Browse AuthX workspace pages.</SheetDescription>
        <Sidebar onNavigate={() => setOpen(false)} user={user} onUserUpdated={onUserUpdated} onSignOut={onSignOut} />
      </SheetContent>
    </Sheet>
  );
}

function QuickNavigation() {
  const { currentPath, navigate } = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const field = useRef<HTMLInputElement>(null);
  const results = useRef<HTMLUListElement>(null);
  const entries = groups.flatMap(({ label, items }) =>
    items.map((item) => ({ ...item, group: label })));
  const filtered = entries.filter(({ label, group }) =>
    `${label} ${group}`.toLowerCase().includes(query.trim().toLowerCase()));

  useEffect(() => {
    function shortcut(event: globalThis.KeyboardEvent) {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== 'k') return;
      if (document.querySelector('[role="dialog"][data-state="open"]')) return;
      event.preventDefault();
      setQuery('');
      setOpen(true);
    }
    window.addEventListener('keydown', shortcut);
    return () => window.removeEventListener('keydown', shortcut);
  }, []);

  function choose(path: string) {
    setOpen(false);
    if (currentPath !== path) navigate(path);
  }

  function onKeys(event: KeyboardEvent) {
    const buttons = Array.from(results.current?.querySelectorAll('button') ?? []);
    if (!buttons.length) return;
    if (event.key === 'Enter' && event.target === field.current) {
      event.preventDefault();
      choose(filtered[0].path);
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (event.key === 'ArrowDown') (buttons[index + 1] ?? field.current)?.focus();
    else if (index < 0) buttons[buttons.length - 1].focus();
    else (buttons[index - 1] ?? field.current)?.focus();
  }

  return (
    <Dialog open={open} onOpenChange={(next) => { if (next) setQuery(''); setOpen(next); }}>
      <DialogTrigger asChild>
        <Button variant="ghost" className="h-11 min-w-11 rounded-xl text-muted-foreground lg:border lg:bg-background" aria-label="Find a page">
          <Search aria-hidden="true" /><span className="hidden lg:inline">Find a page</span>
          <kbd aria-hidden="true" className="hidden rounded border bg-card px-1.5 font-mono text-xs xl:inline">⌘/Ctrl K</kbd>
        </Button>
      </DialogTrigger>
      <DialogContent onKeyDown={onKeys} onOpenAutoFocus={(event) => { event.preventDefault(); field.current?.focus(); }}
        className="gap-3 rounded-2xl bg-card p-4 sm:p-5 [&>button:last-child]:grid [&>button:last-child]:size-11 [&>button:last-child]:place-items-center">
        <DialogTitle className="pr-12 font-display font-extrabold">Find a page</DialogTitle>
        <DialogDescription>Jump to a section of the AuthX workspace.</DialogDescription>
        <div className="relative">
          <Search size={17} className="pointer-events-none absolute left-3 top-3.5 text-muted-foreground" aria-hidden="true" />
          <input ref={field} value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Search workspace pages"
            placeholder="Search pages…" className="h-11 w-full rounded-xl border bg-background pl-10 pr-3 text-sm" />
        </div>
        <ul ref={results} aria-label="Matching pages" className="max-h-[min(45dvh,22rem)] space-y-1 overflow-auto p-1">
          {filtered.map(({ path, label, group, icon: Icon }) => (
            <li key={path}>
              <button type="button" onClick={() => choose(path)} className="group flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-left text-sm hover:bg-signal-soft focus-visible:bg-signal-soft">
                <Icon size={17} className="shrink-0 text-signal" aria-hidden="true" />
                <span className="min-w-0 flex-1 font-semibold">{label}</span>
                <span className="text-muted-foreground">{group}</span>
                <ArrowUpRight size={15} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
        {!filtered.length && <p role="status" className="rounded-xl bg-background p-3 text-sm text-muted-foreground">No pages found. Try “projects” or “sessions”.</p>}
        <p className="hidden border-t pt-3 text-sm text-muted-foreground sm:block">↑ ↓ to browse · Enter to open · Esc to close</p>
      </DialogContent>
    </Dialog>
  );
}

export function Layout({ children, onSignOut }: LayoutProps) {
  const { currentPath } = useRouter();
  const mainRef = useRef<HTMLElement>(null);
  const [user, setUser] = useState<PlatformUserProfile | null>(null);

  useEffect(() => {
    let active = true;
    apiRequest<PlatformUserProfile>('/v1/platform/auth/me')
      .then((res) => { if (active) setUser(res); })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (mainRef.current) mainRef.current.scrollTop = 0;
    mainRef.current?.focus({ preventScroll: true });
  }, [currentPath]);
  const page = navItems.find(({ path }) => matches(currentPath, path))?.label ?? 'Console';
  return (
    <div className="flex h-dvh overflow-hidden bg-background">
      <aside className="hidden w-56 shrink-0 border-r md:block">
        <Sidebar user={user} onUserUpdated={setUser} onSignOut={onSignOut} />
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex min-h-16 shrink-0 items-center gap-2 border-b bg-card px-3 sm:px-6 lg:px-8">
          <div className="md:hidden"><MobileSidebar user={user} onUserUpdated={setUser} onSignOut={onSignOut} /></div>
          <div className="flex min-w-0 items-center gap-2 text-sm">
            <span className="hidden text-muted-foreground sm:inline">Workspace</span>
            <ChevronRight className="hidden size-4 text-muted-foreground sm:block" aria-hidden="true" />
            <span className="truncate font-semibold">{page}</span>
          </div>
          <div className="ml-auto flex shrink-0 items-center gap-0.5 sm:gap-2">
            <QuickNavigation />
            <span className="hidden items-center gap-2 rounded-full bg-positive-soft px-3 py-1 font-mono text-xs text-positive min-[420px]:inline-flex">
              <span className="size-1.5 rounded-full bg-positive" aria-hidden="true" /> Live API
            </span>
            <ThemeToggle />
            <Button variant="ghost" className="size-11 text-muted-foreground" aria-label="Sign out" title="Sign out" onClick={onSignOut}>
              <LogOut aria-hidden="true" />
            </Button>
          </div>
        </header>

        <main ref={mainRef} tabIndex={-1} className="min-h-0 flex-1 overflow-auto focus:outline-none">
          <div key={currentPath} className="motion-safe:animate-console-fade">{children}</div>
        </main>
      </div>
    </div>
  );
}
