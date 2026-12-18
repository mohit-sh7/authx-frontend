import { useState } from 'react';
import { Plus, Building2, ChevronRight, Search } from 'lucide-react';
import { readOrganizationFields, useOrganizations } from '../lib/organization-state';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Link } from '../lib/router';
import { toast } from 'sonner';
import { EmptyWorkspaceState } from '../components/EmptyWorkspaceState';

export function OrganizationsPage() {
  const { organizations, loading, create } = useOrganizations();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const results = organizations.filter(({ name, slug }) => `${name} ${slug}`.toLowerCase().includes(query.trim().toLowerCase()));

  const handleCreateOrg = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const { name, slug, error } = readOrganizationFields(e.currentTarget, organizations);
    if (error) { setError(error); return; }
    try {
      await create(name, slug);
      setQuery('');
      setIsCreateOpen(false);
      toast.success('Organization created successfully');
    } catch (err: any) {
      setError(err?.message || 'Create a project first before creating an organization.');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
        <header className="mb-5 flex flex-wrap items-end justify-between gap-4 border-b pb-5">
          <div>
            <p className="mb-2 font-mono text-sm font-medium text-signal">Workspace / Teams</p>
            <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">Organizations</h1>
            <p className="mt-2 text-sm text-muted-foreground">Manage your organizations and team access.</p>
          </div>

          <Dialog open={isCreateOpen} onOpenChange={(open) => { setError(null); setIsCreateOpen(open); }}>
            <DialogTrigger asChild>
              <Button className="min-h-11 bg-brand-action text-brand-action-ink hover:bg-brand-action/90">
                <Plus aria-hidden="true" />
                New organization
              </Button>
            </DialogTrigger>
            <DialogContent className="[&>button:last-child]:grid [&>button:last-child]:size-11 [&>button:last-child]:place-items-center">
              <DialogHeader>
                <DialogTitle className="pr-10">New organization</DialogTitle>
                <DialogDescription>Create a new organization in your AuthX workspace.</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleCreateOrg} className="space-y-4 mt-4">
                <div>
                  <Label htmlFor="name">Organization Name</Label>
                  <Input
                    id="name"
                    name="name"
                    placeholder="Acme Corporation"
                    required
                    maxLength={80}
                    className="mt-2 h-11"
                  />
                </div>
                <div>
                  <Label htmlFor="slug">Slug</Label>
                  <Input
                    id="slug"
                    name="slug"
                    placeholder="acme-corp"
                    required
                    maxLength={64}
                    aria-describedby="org-slug-help"
                    className="mt-2 h-11"
                  />
                  <p id="org-slug-help" className="mt-1 text-sm text-muted-foreground">
                    A unique identifier, like acme-corp.
                  </p>
                </div>
                {error && <p role="alert" className="text-sm text-red-700 dark:text-red-300">{error}</p>}
                <div className="flex flex-wrap justify-end gap-3 pt-4">
                  <Button type="button" variant="outline" className="min-h-11" onClick={() => setIsCreateOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" className="min-h-11 bg-brand-action text-brand-action-ink hover:bg-brand-action/90">
                    Create organization
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </header>

        {!loading && organizations.length === 0 ? (
          <EmptyWorkspaceState
            kind="organization"
            onAction={() => setIsCreateOpen(true)}
          />
        ) : (
          <section aria-label="Organization directory" className="rounded-lg border bg-card">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b p-4">
              <div className="relative w-full sm:max-w-sm">
                <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-3.5 size-4 text-muted-foreground" />
                <Input type="search" aria-label="Search organizations" placeholder="Search by name or slug" value={query}
                  onChange={(event) => setQuery(event.target.value)} className="h-11 border-border bg-background pl-9" />
              </div>
              <p role="status" className="text-sm text-muted-foreground">{results.length} of {organizations.length} organizations</p>
            </div>
            <ul className="divide-y">
              {results.map((org) => (
                <li key={org.id}>
                  <Link to={`/organizations/${org.id}`} className="flex min-h-16 flex-wrap items-center gap-3 px-4 py-3 hover:bg-signal-soft/50 focus-visible:outline-offset-[-2px]">
                    <span className="grid size-10 shrink-0 place-items-center rounded-md bg-signal-soft text-signal"><Building2 size={18} aria-hidden="true" /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block wrap-anywhere font-semibold">{org.name}</span>
                      <span className="block wrap-anywhere font-mono text-sm text-muted-foreground">/{org.slug}</span>
                    </span>
                    <span className="flex flex-wrap items-center gap-2 sm:gap-4">
                      <Badge variant="outline" className="bg-signal-soft capitalize text-signal">{org.role}</Badge>
                      <span className="text-sm text-muted-foreground">{org.members.length} {org.members.length === 1 ? 'member' : 'members'}</span>
                      <ChevronRight className="size-4 text-signal" aria-hidden="true" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            {!results.length && <p className="p-5 text-sm text-muted-foreground">No matching organizations. Try a different name or slug.</p>}
          </section>
        )}
    </div>
  );
}
