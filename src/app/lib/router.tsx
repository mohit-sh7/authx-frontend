import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface RouterContextType {
  currentPath: string;
  navigate: (path: string) => void;
  params: Record<string, string>;
}

const RouterContext = createContext<RouterContextType | null>(null);

export function Router({ children }: { children: ReactNode }) {
  const [currentPath, setCurrentPath] = useState(window.location.pathname);
  const [params, setParams] = useState<Record<string, string>>({});

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = (path: string) => {
    window.history.pushState({}, '', path);
    setCurrentPath(path);
  };

  return (
    <RouterContext.Provider value={{ currentPath, navigate, params }}>
      {children}
    </RouterContext.Provider>
  );
}

export function useRouter() {
  const context = useContext(RouterContext);
  if (!context) {
    throw new Error('useRouter must be used within a Router');
  }
  return context;
}

interface RouteProps {
  path: string;
  component: React.ComponentType<any>;
}

export function Route({ path, component: Component }: RouteProps) {
  const { currentPath } = useRouter();

  // Simple pattern matching for dynamic routes
  const pathPattern = path.replace(/:[^/]+/g, '([^/]+)');
  const regex = new RegExp(`^${pathPattern}$`);
  const match = currentPath.match(regex);

  if (!match) return null;

  // Extract params
  const paramNames = (path.match(/:[^/]+/g) || []).map(p => p.slice(1));
  const params = paramNames.reduce((acc, name, i) => {
    acc[name] = match[i + 1];
    return acc;
  }, {} as Record<string, string>);

  return <Component params={params} />;
}

export function Routes({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

interface LinkProps extends Omit<React.ComponentPropsWithoutRef<'a'>, 'href'> {
  to: string;
  children: ReactNode;
  className?: string;
}

export function Link({ to, children, onClick, ...props }: LinkProps) {
  const { navigate } = useRouter();

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || (props.target && props.target !== '_self')) return;
    onClick?.(e);
    if (e.defaultPrevented) return;
    e.preventDefault();
    navigate(to);
  };

  return (
    <a {...props} href={to} onClick={handleClick}>
      {children}
    </a>
  );
}
