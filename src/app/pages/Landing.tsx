import { useCallback, useRef, useState } from 'react';
import { ArchitectureSection } from '../landing/components/ArchitectureSection';
import { AuthXModals } from '../landing/components/AuthXModals';
import { CtaSection } from '../landing/components/CtaSection';
import { FaqSection } from '../landing/components/FaqSection';
import { FeatureHighlights } from '../landing/components/FeatureHighlights';
import { Footer } from '../landing/components/Footer';
import { HeroSection } from '../landing/components/HeroSection';
import { LogoStrip } from '../landing/components/LogoStrip';
import { Navbar } from '../landing/components/Navbar';
import { PricingSection } from '../landing/components/PricingSection';
import type { AuditLogEntry, ModalKind, SignedInSession, TenantId } from '../landing/types/authx';

const INITIAL_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: 'log-1',
    time: '14:32:01',
    event: 'signin.success',
    actor: 'alex@acme.co',
    hash: '#8f3a2b1c',
    tone: 'success',
  },
  {
    id: 'log-2',
    time: '14:30:15',
    event: 'mfa.challenged',
    actor: 'sarah@globex.io',
    hash: '#4e9c1d85',
    tone: 'warning',
  },
  {
    id: 'log-3',
    time: '14:28:40',
    event: 'key.revoked',
    actor: 'system',
    hash: '#1a2b3c4d',
    tone: 'danger',
  },
];

function formatCurrentTime(): string {
  const now = new Date();
  return now.toTimeString().slice(0, 8);
}

function randomHash(): string {
  return '#' + Math.floor(0x10000000 + Math.random() * 0xefffffff).toString(16);
}

export function LandingPage({ onNavigateToSignIn }: { onNavigateToSignIn: () => void }) {
  const [activeTenant, setActiveTenant] = useState<TenantId>('acme');
  const [modal, setModal] = useState<ModalKind>(null);
  const [session, setSession] = useState<SignedInSession | null>(null);
  const [latencyMs, setLatencyMs] = useState('7.4');
  const [tokenExpiry, setTokenExpiry] = useState('14:32');
  const [tokenMinutesLeft, setTokenMinutesLeft] = useState(14);
  const [keyRevoked, setKeyRevoked] = useState(true);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(INITIAL_AUDIT_LOGS);
  const [selectedPlanLabel, setSelectedPlanLabel] = useState<string | null>(null);

  const ctaEmailRef = useRef<HTMLInputElement | null>(null);

  const appendAuditLog = useCallback(
    (event: string, actor: string, tone: 'success' | 'warning' | 'danger') => {
      setAuditLogs((prev) => [
        {
          id: `log-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
          time: formatCurrentTime(),
          event,
          actor,
          hash: randomHash(),
          tone,
        },
        ...prev,
      ]);
    },
    [],
  );

  const handleOpenModal = (kind: ModalKind) => {
    if (kind === 'sign-in') {
      onNavigateToSignIn();
      return;
    }
    setModal(kind);
  };

  const handleStartTrial = () => {
    onNavigateToSignIn();
  };

  const handleSimulateHandshake = () => {
    const nextLatency = (6.4 + Math.random() * 1.9).toFixed(1);
    setLatencyMs(nextLatency);
    appendAuditLog(
      'passkey.verified',
      activeTenant === 'acme' ? 'alex@acme.co' : 'sarah@globex.io',
      'success',
    );
  };

  const handleSelectTenant = (tenant: TenantId) => {
    setActiveTenant(tenant);
    appendAuditLog(
      'tenant.switched',
      tenant === 'acme' ? 'alex@acme.co' : 'sarah@globex.io',
      'success',
    );
  };

  const handleRotateToken = () => {
    const nextMin = tokenMinutesLeft === 14 ? 15 : 14;
    const expDate = new Date(Date.now() + nextMin * 60 * 1000);
    const expStr = expDate.toTimeString().slice(0, 5);
    setTokenMinutesLeft(nextMin);
    setTokenExpiry(expStr);
    appendAuditLog(
      'jwt.rotated',
      activeTenant === 'acme' ? 'acme:approver' : 'globex:admin',
      'success',
    );
  };

  const handleToggleKeyRevocation = () => {
    const next = !keyRevoked;
    setKeyRevoked(next);
    appendAuditLog(next ? 'key.revoked' : 'key.restored', 'sk_live_4f2a', next ? 'danger' : 'success');
  };

  const handleVerifyMfaCode = () => {
    appendAuditLog(
      'mfa.verified',
      activeTenant === 'acme' ? 'alex@acme.co' : 'sarah@globex.io',
      'success',
    );
  };

  const handleSelectPlan = (plan: 'Developer' | 'Scale' | 'Enterprise') => {
    if (plan === 'Enterprise') {
      setModal('talk-to-sales');
      return;
    }
    setSelectedPlanLabel(plan);
    onNavigateToSignIn();
  };

  const handleSignInSuccess = (newSession: SignedInSession) => {
    setSession(newSession);
    setActiveTenant(newSession.tenant);
    appendAuditLog(
      newSession.method === 'passkey' ? 'signin.passkey' : 'signin.mfa',
      newSession.email,
      'success',
    );
  };

  const handleSignOut = () => {
    if (session) {
      appendAuditLog('session.revoked', session.email, 'warning');
    }
    setSession(null);
  };

  return (
    <div className="authx-landing relative min-h-screen flex flex-col overflow-x-hidden bg-background text-ink font-body antialiased selection:bg-primary selection:text-on-primary">
      <Navbar
        onOpenModal={handleOpenModal}
        onStartTrial={handleStartTrial}
        session={session}
        onSignOut={handleSignOut}
      />

      <main id="top" className="flex-1">
        <HeroSection
          activeTenant={activeTenant}
          auditLogs={auditLogs}
          latencyMs={latencyMs}
          tokenExpiry={tokenExpiry}
          onStartTrial={handleStartTrial}
          onBookDemo={() => setModal('book-demo')}
          onSimulateHandshake={handleSimulateHandshake}
        />

        <LogoStrip />

        <FeatureHighlights
          activeTenant={activeTenant}
          onSelectTenant={handleSelectTenant}
          tokenExpiry={tokenExpiry}
          tokenMinutesLeft={tokenMinutesLeft}
          onRotateToken={handleRotateToken}
          keyRevoked={keyRevoked}
          onToggleKeyRevocation={handleToggleKeyRevocation}
          auditLogs={auditLogs}
          onTriggerPasskeyTest={handleSimulateHandshake}
          onVerifyMfaCode={handleVerifyMfaCode}
        />

        <ArchitectureSection />

        <PricingSection onSelectPlan={handleSelectPlan} />

        <FaqSection />

        <CtaSection
          emailInputRef={ctaEmailRef}
          selectedPlanLabel={selectedPlanLabel}
          onContactSales={() => setModal('talk-to-sales')}
          onProvisionWorkspace={(email) => appendAuditLog('tenant.created', email, 'success')}
        />
      </main>

      <Footer onOpenModal={handleOpenModal} />

      <AuthXModals
        modal={modal}
        activeTenant={activeTenant}
        onClose={() => setModal(null)}
        onSignInSuccess={handleSignInSuccess}
        onLogEvent={appendAuditLog}
      />
    </div>
  );
}
