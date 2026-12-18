import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { apiRequest } from './api';
import type { ApiKey, Organization } from './mock-data';

export type OrgRole = Organization['role'];
export type OrgMember = { id: string; email: string; role: OrgRole; joinedAt: string };
export type OrgRecord = Omit<Organization, 'memberCount'> & {
  projectId?: string;
  members: OrgMember[];
  apiKeys: ApiKey[];
};

const OrganizationContext = createContext<{
  organizations: OrgRecord[];
  loading: boolean;
  create: (name: string, slug: string) => Promise<void>;
  update: (id: string, change: (current: OrgRecord) => OrgRecord) => void;
} | null>(null);

export function OrganizationProvider({ children }: { children: ReactNode }) {
  const [organizations, setOrganizations] = useState<OrgRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiRequest<{
      organizations: Array<{
        id: string;
        projectId: string;
        name: string;
        createdAt: string;
        members?: OrgMember[];
      }>;
    }>('/v1/orgs')
      .then((res) => {
        if (!active) return;
        const mapped: OrgRecord[] = (res.organizations || []).map((o) => ({
          id: o.id,
          projectId: o.projectId,
          name: o.name || 'Organization',
          slug: (o.name || 'org').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
          role: 'owner',
          members: o.members || [],
          apiKeys: [],
        }));
        setOrganizations(mapped);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  async function create(name: string, slug: string) {
    const res = await apiRequest<{ organization: { id: string; projectId: string; name: string } }>('/v1/orgs', {
      method: 'POST',
      body: JSON.stringify({ name }),
    });
    const o = res.organization;
    setOrganizations((items) => [
      { id: o.id, projectId: o.projectId, name: o.name, slug, role: 'owner', members: [], apiKeys: [] },
      ...items,
    ]);
  }

  function update(id: string, change: (current: OrgRecord) => OrgRecord) {
    setOrganizations((items) => items.map((item) => (item.id === id ? change(item) : item)));
  }

  return (
    <OrganizationContext.Provider value={{ organizations, loading, create, update }}>
      {children}
    </OrganizationContext.Provider>
  );
}

export function useOrganizations() {
  const context = useContext(OrganizationContext);
  if (!context) throw new Error('OrganizationProvider is required');
  return context;
}

export function readOrganizationFields(form: HTMLFormElement, organizations: OrgRecord[], id?: string) {
  const data = new FormData(form);
  const name = String(data.get('name') ?? '').trim();
  const slug = String(data.get('slug') ?? '').trim().toLowerCase();
  const error = !name
    ? 'Enter an organization name.'
    : !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)
      ? 'Use letters, numbers, and single hyphens for the slug.'
      : organizations.some((org) => org.id !== id && org.slug === slug)
        ? 'That slug is already in use.'
        : null;
  return { name, slug, error };
}
