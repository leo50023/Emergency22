import AppLayout from '@/components/layout/app-layout';
import AdminAuthGuard from '@/components/admin/admin-auth-guard';
import AnalyticsDashboard from '@/components/admin/analytics-dashboard';

export default function AdminPage() {
  return (
    <AppLayout>
      <AdminAuthGuard>
        <div className="p-4 md:p-6">
          <h1 className="text-2xl font-semibold mb-4">Admin Dashboard</h1>
          <AnalyticsDashboard />
        </div>
      </AdminAuthGuard>
    </AppLayout>
  );
}
