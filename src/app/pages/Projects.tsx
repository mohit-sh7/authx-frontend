import { useEffect, useRef, useState } from 'react';
import { Plus, Copy, Check, ArrowUpRight, Box, Search, ChevronRight } from 'lucide-react';
import { apiRequest, type ProjectSummary } from '../lib/api';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Dialog, DialogTrigger } from '../components/ui/dialog';
import { Link } from '../lib/router';
import { toast } from 'sonner';
import { ProjectCreationWizard } from '../components/ProjectCreationWizard';
import { EmptyWorkspaceState } from '../components/EmptyWorkspaceState';
import { Input } from '../components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';

const environmentFilters = ['all', 'production', 'development'] as const;
const createdDate = new Intl.DateTimeFormat(undefined, { year: 'numeric', month: 'short', day: 'numeric' });

export function ProjectsPage() {
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [environmentFilter, setEnvironmentFilter] = useState<(typeof environmentFilters)[number]>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let active = true;
    apiRequest<{ projects: ProjectSummary[] }>('/v1/projects')
      .then((res) => {
        if (active) setProjects(res.projects ?? []);
      })
      .catch(() => {
        if (active) toast.error('Failed to load projects from backend');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  const shown = projects.filter((project) => (
    (environmentFilter === 'all' || project.environment === environmentFilter) &&
    `${project.name} ${project.id}`.toLowerCase().includes(query.trim().toLowerCase())
  ));
  const selected = shown.find(({ id }) => id === selectedId) ?? shown[0];

  useEffect(() => () => { if (copyTimer.current) clearTimeout(copyTimer.current); }, []);

  const handleCopyKey = async (key: string) => {
    try {
      await navigator.clipboard.writeText(key);
      setCopiedKey(key);
      toast.success('Public key copied to clipboard');
      if (copyTimer.current) clearTimeout(copyTimer.current);
      copyTimer.current = setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      toast.error('Couldn’t copy the public key. You can select and copy it manually.');
    }
  };

  const handleCreateProject = async (projectData: any) => {
    try {
      const res = await apiRequest<{
        data: {
          id: string;
          name: string;
          apiKeys: { publicKey: string; secretKey: string };
        };
      }>('/v1/projects', {
        method: 'POST',
        body: JSON.stringify({
          name: projectData.name,
          allowedOrigins: projectData.allowedOrigins ?? [],
        }),
      });

      const newProject: ProjectSummary = {
        id: res.data.id,
        name: res.data.name,
        environment: projectData.environment || 'development',
        publicKey: res.data.apiKeys.publicKey,
        allowedOrigins: projectData.allowedOrigins ?? [],
        createdAt: new Date().toISOString(),
      };

      setProjects((previous) => [newProject, ...previous]);
      setQuery('');
      setEnvironmentFilter('all');
      setSelectedId(newProject.id);
      setIsWizardOpen(false);
      toast.success(`${res.data.name} created! Public key: ${res.data.apiKeys.publicKey}`);
    } catch (err: any) {
      toast.error(err?.message || 'Failed to create project');
    }
  };

  return (
    <Dialog open={isWizardOpen} onOpenChange={setIsWizardOpen}>
    <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
        <header className="mb-5 flex flex-wrap items-end justify-between gap-4 border-b pb-5">
          <div>
            <p className="mb-2 font-mono text-sm font-medium text-signal">Workspace / Applications</p>
            <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">Projects</h1>
            <p className="mt-2 max-w-[34ch] text-sm leading-relaxed text-muted-foreground">Manage login experiences and public keys for your apps.</p>
          </div>

          <DialogTrigger asChild><Button
            className="min-h-11 bg-brand-action px-4 text-brand-action-ink hover:bg-brand-action/90"
          >
            <Plus aria-hidden="true" /> New project
          </Button></DialogTrigger>
        </header>

        {isWizardOpen && (
          <ProjectCreationWizard 
            onClose={() => setIsWizardOpen(false)}
            onConfirm={handleCreateProject}
          />
        )}

        {!loading && projects.length === 0 ? (
          <EmptyWorkspaceState
            kind="project"
            onAction={() => setIsWizardOpen(true)}
          />
        ) : (
        <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,.52fr)]">
          <section className="min-w-0 rounded-lg border bg-card" aria-label="Applications">
            <div className="space-y-3 border-b p-4">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-3.5 size-4 text-muted-foreground" aria-hidden="true" />
                <Input type="search" value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Search projects"
                  placeholder="Search by name or ID" className="h-11 border-border bg-background pl-9" />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div role="group" aria-label="Filter by environment" className="flex flex-wrap gap-1">
                  {environmentFilters.map((filter) => (
                    <Button key={filter} type="button" variant="ghost" aria-pressed={environmentFilter === filter}
                      onClick={() => setEnvironmentFilter(filter)}
                      className={`min-h-11 capitalize ${environmentFilter === filter ? 'bg-signal-soft text-signal' : 'text-muted-foreground'}`}>
                      {filter}
                    </Button>
                  ))}
                </div>
                <p className="text-sm text-muted-foreground" role="status">{shown.length} of {projects.length} projects</p>
              </div>
            </div>
            <Table aria-label="Project inventory">
              <TableHeader className="bg-background">
                <TableRow>
                  <TableHead scope="col" className="pl-4">Application</TableHead>
                  <TableHead scope="col" className="hidden sm:table-cell">Environment</TableHead>
                  <TableHead scope="col" className="hidden lg:table-cell">Created</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {shown.map((project) => (
                  <TableRow key={project.id} className={selected?.id === project.id ? 'bg-signal-soft/55' : undefined}>
                    <TableCell className="p-0">
                      <Button type="button" variant="ghost" aria-pressed={selected?.id === project.id}
                        onClick={() => setSelectedId(project.id)}
                        className="min-h-14 w-full justify-start whitespace-normal px-4 text-left">
                        <Box className="text-signal" aria-hidden="true" />
                        <span className="min-w-0 flex-1 wrap-break-word">{project.name}
                          <span className="block text-sm capitalize text-muted-foreground sm:hidden">{project.environment}</span>
                        </span>
                        <ChevronRight className={selected?.id === project.id ? 'text-signal' : 'text-muted-foreground'} aria-hidden="true" />
                      </Button>
                    </TableCell>
                    <TableCell className="hidden sm:table-cell"><EnvironmentBadge environment={project.environment} /></TableCell>
                    <TableCell className="hidden text-muted-foreground lg:table-cell">{createdDate.format(new Date(project.createdAt))}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {!shown.length && <div className="p-6 text-sm text-muted-foreground">No matching projects. Try another search or environment.</div>}
          </section>
          {selected && (
            <aside key={selected.id} aria-label="Selected project details" className="min-w-0 rounded-lg border bg-card motion-safe:animate-console-fade">
              <div className="border-b p-4">
                <p className="mb-2 text-sm text-muted-foreground">Project details</p>
                <p className="mb-2 wrap-break-word font-display text-lg font-bold">{selected.name}</p>
                <EnvironmentBadge environment={selected.environment} />
              </div>
              <dl className="space-y-4 p-4 text-sm">
                <div><dt className="font-semibold">Created</dt><dd className="mt-1 text-muted-foreground">{createdDate.format(new Date(selected.createdAt))}</dd></div>
                <div>
                  <dt className="mb-1 font-semibold">Public key</dt>
                  <dd className="flex min-w-0 items-center gap-2 rounded-md border bg-background pl-2.5">
                    <code className="flex-1 wrap-anywhere py-2 text-muted-foreground">{selected.publicKey}</code>
                    <Button variant="ghost" className="size-11 shrink-0" onClick={() => handleCopyKey(selected.publicKey)}
                      aria-label={copiedKey === selected.publicKey ? 'Public key copied' : `Copy public key for ${selected.name}`}>
                      {copiedKey === selected.publicKey ? <Check className="text-positive motion-safe:animate-confirm-pop" /> : <Copy />}
                    </Button>
                  </dd>
                </div>
              </dl>
              <Button variant="ghost" asChild className="min-h-11 w-full justify-between rounded-t-none border-t px-4 text-signal">
                <Link to={`/projects/${selected.id}/settings`}>Project settings <ArrowUpRight aria-hidden="true" /></Link>
              </Button>
            </aside>
          )}
        </div>
        )}
    </div>
    </Dialog>
  );
}

function EnvironmentBadge({ environment }: { environment: string }) {
  return (
    <Badge variant="outline" className={`capitalize ${environment === 'production' ? 'border-transparent bg-positive-soft text-positive' : 'bg-background text-muted-foreground'}`}>
      {environment}
    </Badge>
  );
}
