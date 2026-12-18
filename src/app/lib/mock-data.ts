// Mock data for the Auth-as-a-Service platform

export interface User {
  id: string;
  email: string;
  status: 'active' | 'disabled' | 'banned';
  mfaEnabled: boolean;
  lastLoginAt: string;
  createdAt: string;
}

export interface Session {
  id: string;
  userId: string;
  device: {
    name: string;
    ip: string;
  };
  createdAt: string;
  lastActive: string;
  current: boolean;
}

export interface Device {
  id: string;
  name: string;
  fingerprint: string;
  lastSeen: string;
}

export interface Project {
  id: string;
  name: string;
  environment: 'development' | 'production';
  publicKey: string;
  createdAt: string;
}

export interface Organization {
  id: string;
  name: string;
  slug: string;
  role: 'owner' | 'admin' | 'member';
  memberCount: number;
}

export interface ApiKey {
  id: string;
  name: string;
  prefix: string;
  scopes: string[];
  createdAt: string;
  lastUsedAt: string | null;
}

export interface Webhook {
  id: string;
  url: string;
  events: string[];
  enabled: boolean;
  createdAt: string;
}

export interface AuditEvent {
  id: string;
  event: string;
  actor: {
    userId?: string;
    email?: string;
    ip?: string;
  };
  metadata?: Record<string, any>;
  timestamp: string;
}

// Mock data
export const mockUsers: User[] = [
  {
    id: 'usr_1',
    email: 'alice@example.com',
    status: 'active',
    mfaEnabled: true,
    lastLoginAt: '2026-01-06T09:30:00Z',
    createdAt: '2025-12-01T10:00:00Z',
  },
  {
    id: 'usr_2',
    email: 'bob@company.com',
    status: 'active',
    mfaEnabled: false,
    lastLoginAt: '2026-01-05T14:20:00Z',
    createdAt: '2025-12-15T11:00:00Z',
  },
  {
    id: 'usr_3',
    email: 'charlie@startup.io',
    status: 'disabled',
    mfaEnabled: true,
    lastLoginAt: '2025-12-20T08:15:00Z',
    createdAt: '2025-11-10T09:00:00Z',
  },
];

export const mockSessions: Session[] = [
  {
    id: 'sess_1',
    userId: 'usr_1',
    device: { name: 'Chrome on macOS', ip: '192.168.1.100' },
    createdAt: '2026-01-06T08:00:00Z',
    lastActive: '2026-01-06T10:30:00Z',
    current: true,
  },
  {
    id: 'sess_2',
    userId: 'usr_1',
    device: { name: 'Safari on iPhone', ip: '10.0.0.50' },
    createdAt: '2026-01-05T14:00:00Z',
    lastActive: '2026-01-05T18:00:00Z',
    current: false,
  },
];

export const mockDevices: Device[] = [
  {
    id: 'dev_1',
    name: 'MacBook Pro',
    fingerprint: 'fp_abc123',
    lastSeen: '2026-01-06T10:30:00Z',
  },
  {
    id: 'dev_2',
    name: 'iPhone 15',
    fingerprint: 'fp_xyz789',
    lastSeen: '2026-01-05T18:00:00Z',
  },
];

export const mockProjects: Project[] = [
  {
    id: 'proj_1',
    name: 'Production App',
    environment: 'production',
    publicKey: 'authx_pub_live_abc123xyz789',
    createdAt: '2025-11-01T10:00:00Z',
  },
  {
    id: 'proj_2',
    name: 'Development',
    environment: 'development',
    publicKey: 'authx_pub_dev_def456uvw012',
    createdAt: '2025-11-15T12:00:00Z',
  },
];

export const mockOrganizations: Organization[] = [
  {
    id: 'org_1',
    name: 'Acme Corporation',
    slug: 'acme',
    role: 'owner',
    memberCount: 12,
  },
  {
    id: 'org_2',
    name: 'Startup Inc',
    slug: 'startup-inc',
    role: 'admin',
    memberCount: 5,
  },
];

export const mockApiKeys: ApiKey[] = [
  {
    id: 'key_1',
    name: 'CI/CD Pipeline',
    prefix: 'authx_org_live_abc',
    scopes: ['users:read', 'sessions:revoke'],
    createdAt: '2025-12-01T10:00:00Z',
    lastUsedAt: '2026-01-06T09:00:00Z',
  },
  {
    id: 'key_2',
    name: 'Analytics Service',
    prefix: 'authx_org_live_xyz',
    scopes: ['audit:read'],
    createdAt: '2025-12-15T11:00:00Z',
    lastUsedAt: null,
  },
];

export const mockWebhooks: Webhook[] = [
  {
    id: 'wh_1',
    url: 'https://example.com/webhooks/authx',
    events: ['user.created', 'session.revoked'],
    enabled: true,
    createdAt: '2025-11-20T10:00:00Z',
  },
  {
    id: 'wh_2',
    url: 'https://analytics.example.com/events',
    events: ['user.login', 'mfa.enabled'],
    enabled: false,
    createdAt: '2025-12-01T14:00:00Z',
  },
];

export const mockAuditEvents: AuditEvent[] = [
  {
    id: 'evt_1',
    event: 'user.login',
    actor: {
      userId: 'usr_1',
      email: 'alice@example.com',
      ip: '192.168.1.100',
    },
    metadata: { mfaUsed: true },
    timestamp: '2026-01-06T09:30:00Z',
  },
  {
    id: 'evt_2',
    event: 'session.revoked',
    actor: {
      userId: 'usr_1',
      email: 'alice@example.com',
      ip: '192.168.1.100',
    },
    metadata: { sessionId: 'sess_3', device: 'Chrome on Windows' },
    timestamp: '2026-01-06T08:15:00Z',
  },
  {
    id: 'evt_3',
    event: 'mfa.enabled',
    actor: {
      userId: 'usr_2',
      email: 'bob@company.com',
      ip: '10.0.0.20',
    },
    metadata: { method: 'totp' },
    timestamp: '2026-01-05T16:45:00Z',
  },
  {
    id: 'evt_4',
    event: 'user.created',
    actor: {
      email: 'charlie@startup.io',
      ip: '172.16.0.10',
    },
    timestamp: '2025-11-10T09:00:00Z',
  },
];

// Dashboard stats
export const mockStats = {
  mau: 1247,
  mauChange: '+12.3%',
  activeSessions: 89,
  activeSessionsChange: '+5.1%',
  apiCalls: 45623,
  apiCallsChange: '+23.4%',
  mfaAdoption: 67.8,
  mfaAdoptionChange: '+8.2%',
};

export const mockSessionChartData = [
  { date: '2025-12-07', count: 45 },
  { date: '2025-12-14', count: 52 },
  { date: '2025-12-21', count: 61 },
  { date: '2025-12-28', count: 58 },
  { date: '2026-01-04', count: 73 },
];
