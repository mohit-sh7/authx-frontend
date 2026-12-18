export type BillingInterval = 'monthly' | 'yearly';

export type TenantId = 'acme' | 'globex';

export type ModalKind =
  | 'sign-in'
  | 'book-demo'
  | 'talk-to-sales'
  | 'api-reference'
  | 'status'
  | 'company-info'
  | null;

export interface AuditLogEntry {
  id: string;
  time: string;
  event: string;
  actor: string;
  hash: string;
  tone: 'success' | 'warning' | 'danger';
}

export interface SignedInSession {
  email: string;
  tenant: TenantId;
  role: string;
  method: 'passkey' | 'mfa';
  tokenPreview: string;
}
