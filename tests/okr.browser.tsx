// Isolated fixture for Mục tiêu KG (cycles + KF deadlines) and daily 3K "Sắp đến hạn". Supabase calls are fulfilled by tests/okrMobile.browser.mjs.
import { createRoot } from 'react-dom/client';
import { createRootRoute, createRoute, createRouter, RouterProvider } from '@tanstack/react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { OkrPage } from '../src/components/okr/OkrPage';
import { K3Daily } from '../src/components/k3d/K3Daily';
import { useAuth } from '../src/lib/auth';
import '../src/styles.css';

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
useAuth.setState({ loaded: true, currentUserId: 'fixture-user', users: [
  { id: 'fixture-user', username: 'lan', fullName: 'Nguyễn Thị Lan', status: 'Đang hoạt động', roleId: 'role-super-admin', system: true },
  { id: 'fixture-staff', username: 'minh', fullName: 'Trần Văn Minh', status: 'Đang hoạt động', roleId: 'role-staff' },
], roles: [] } as never);
try { localStorage.setItem('k3d-guide-seen:fixture-user', '1'); } catch { /* ignore */ }

const rootRoute = createRootRoute({ component: () => {
  const view = new URLSearchParams(location.search).get('view');
  return <main className="min-w-0 p-4">{view === '3k' ? <K3Daily /> : <OkrPage />}</main>;
} });
const home = createRoute({ getParentRoute: () => rootRoute, path: '/' });
const router = createRouter({ routeTree: rootRoute.addChildren([home]) });
const root = document.getElementById('root');
if (root) createRoot(root).render(<QueryClientProvider client={queryClient}><RouterProvider router={router} /></QueryClientProvider>);
