import { useEffect, useState } from 'react';
import { Router, Routes, Route } from './lib/router';
import { Layout } from './components/Layout';
import { DashboardPage } from './pages/Dashboard';
import { ProjectsPage } from './pages/Projects';
import { ProjectSettingsPage } from './pages/ProjectSettings';
import { UsersPage } from './pages/Users';
import { UserDetailPage } from './pages/UserDetail';
import { OrganizationsPage } from './pages/Organizations';
import { OrganizationDetailPage } from './pages/OrganizationDetail';
import { ApiKeysPage } from './pages/ApiKeys';
import { WebhooksPage } from './pages/Webhooks';
import { AuditLogsPage } from './pages/AuditLogs';
import { SessionsPage } from './pages/Sessions';
import { HostedAuthPage } from './pages/HostedAuth';
import { Toaster } from './components/ui/sonner';
import { ThemeProvider } from './lib/theme-provider';
import { SignInPage } from './pages/SignIn';
import { LandingPage } from './pages/Landing';
import { OrganizationProvider } from './lib/organization-state';
import { apiRequest, getAccessToken, setAccessToken } from './lib/api';

export default function App() {
  const [signedIn, setSignedIn] = useState(() => Boolean(getAccessToken()));
  const [showSignIn, setShowSignIn] = useState(
    () => window.location.pathname === '/signin' || window.location.pathname === '/login'
  );

  useEffect(() => {
    if (window.location.pathname === '/oauth/callback') {
      const token = new URLSearchParams(window.location.search).get('accessToken');
      if (token) {
        setAccessToken(token);
        setSignedIn(true);
        window.history.replaceState({}, '', '/dashboard');
      }
    }
  }, []);

  const hostedMatch = /^\/u\/([^/]+)\/login$/.exec(window.location.pathname);
  if (hostedMatch && hostedMatch[1]) {
    return (
      <ThemeProvider>
        <HostedAuthPage projectId={hostedMatch[1]} />
        <Toaster position="top-right" />
      </ThemeProvider>
    );
  }

  function updateSession(active: boolean) {
    if (!active) {
      setAccessToken(null);
      void apiRequest('/v1/platform/auth/logout', { method: 'POST', skipAuth: true }).catch(() => {});
    }
    setSignedIn(active);
  }

  if (!signedIn) {
    if (showSignIn) {
      return <ThemeProvider><SignInPage onSignIn={() => updateSession(true)} /></ThemeProvider>;
    }
    return (
      <ThemeProvider>
        <LandingPage
          onNavigateToSignIn={() => {
            window.history.pushState({}, '', '/signin');
            setShowSignIn(true);
          }}
        />
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider>
      <Router>
        <OrganizationProvider>
        <Layout onSignOut={() => updateSession(false)}>
          <Routes>
            <Route path="/dashboard" component={DashboardPage} />
            <Route path="/projects" component={ProjectsPage} />
            <Route path="/projects/:id/settings" component={ProjectSettingsPage} />
            <Route path="/users" component={UsersPage} />
            <Route path="/users/:id" component={UserDetailPage} />
            <Route path="/organizations" component={OrganizationsPage} />
            <Route path="/organizations/:id" component={OrganizationDetailPage} />
            <Route path="/sessions" component={SessionsPage} />
            <Route path="/api-keys" component={ApiKeysPage} />
            <Route path="/webhooks" component={WebhooksPage} />
            <Route path="/audit-logs" component={AuditLogsPage} />
            <Route path="/" component={DashboardPage} />
          </Routes>
        </Layout>
        </OrganizationProvider>
        <Toaster position="top-right" />
      </Router>
    </ThemeProvider>
  );
}
