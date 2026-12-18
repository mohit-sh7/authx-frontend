import { createContext, useContext, useState, type ReactNode } from 'react';
import { mockOrganizations, mockApiKeys, type Organization, type ApiKey } from './mock-data';

export type OrgRole = Organization['role'];
export type OrgMember = { id: string; email: string; role: OrgRole; joinedAt: string };
export type OrgRecord = Omit<Organization, 'memberCount'> & { members: OrgMember[]; apiKeys: ApiKey[] };

export const demoAdminEmail = 'admin@authx.io';

const makeMember = (id: string, email: string, role: OrgRole, joinedAt = new Date().toISOString()): OrgMember =>
  ({ id, email, role, joinedAt });

function seedOrganizations(): OrgRecord[] {
  return mockOrganizations.map(({ id, name, slug, role }) => ({
    id, name, slug, role,
    members: id === 'org_1'
      ? [
          makeMember('acme-owner', demoAdminEmail, 'owner', '2025-11-01T10:00:00Z'),
          makeMember('acme-admin', 'alice@authx.io', 'admin', '2025-11-15T12:00:00Z'),
          makeMember('acme-member', 'bob@authx.io', 'member', '2025-12-01T14:00:00Z'),
        ]
      : [
          makeMember('startup-owner', 'owner@startup.example', 'owner', '2025-12-01T10:00:00Z'),
          makeMember('startup-admin', demoAdminEmail, 'admin', '2025-12-05T10:00:00Z'),
        ],
    apiKeys: id === 'org_1' ? mockApiKeys : [],
  }));
}

const OrganizationContext = createContext<{
  organizations: OrgRecord[];
  create: (name: string, slug: string) => void;
  update: (id: string, change: (current: OrgRecord) => OrgRecord) => void;
} | null>(null);

export function OrganizationProvider({ children }: { children: ReactNode }) {
  const [organizations, setOrganizations] = useState(seedOrganizations);

  function create(name: string, slug: string) {
    const id = crypto.randomUUID();
    const members = [makeMember(`${id}-owner`, demoAdminEmail, 'owner')];
    setOrganizations((items) => [...items, { id, name, slug, role: 'owner', members, apiKeys: [] }]);
  }

  function update(id: string, change: (current: OrgRecord) => OrgRecord) {
    setOrganizations((items) => items.map((item) => item.id === id ? change(item) : item));
  }

  return <OrganizationContext.Provider value={{ organizations, create, update }}>{children}</OrganizationContext.Provider>;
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
  const error = !name ? 'Enter an organization name.'
    : !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) ? 'Use letters, numbers, and single hyphens for the slug.'
    : organizations.some((org) => org.id !== id && org.slug === slug) ? 'That slug is already in use.'
    : null;
  return { name, slug, error };
}
