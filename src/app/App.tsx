import { QueryClient, QueryClientProvider, useIsFetching } from '@tanstack/react-query';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'sonner';
import { LoginScreen } from '@/features/auth/screens/Login/LoginScreen';
import { AdminUsersScreen } from '@/features/adminUsers/screens/AdminUsers/AdminUsersScreen';
import { BillingPlanEditScreen } from '@/features/billingPlans/screens/BillingPlanEdit/BillingPlanEditScreen';
import { BillingPlanListScreen } from '@/features/billingPlans/screens/BillingPlanList/BillingPlanListScreen';
import { BusinessEditScreen } from '@/features/businesses/screens/BusinessEdit/BusinessEditScreen';
import { BusinessListScreen } from '@/features/businesses/screens/BusinessList/BusinessListScreen';
import { DashboardScreen } from '@/features/dashboard/screens/Dashboard/DashboardScreen';
import { DiscountAuditScreen } from '@/features/discounts/screens/DiscountAudit/DiscountAuditScreen';
import { MasterDiscountEditScreen } from '@/features/discounts/screens/MasterDiscountEdit/MasterDiscountEditScreen';
import { MasterDiscountListScreen } from '@/features/discounts/screens/MasterDiscountList/MasterDiscountListScreen';
import { UserDetailScreen } from '@/features/users/screens/UserDetail/UserDetailScreen';
import { UsersListScreen } from '@/features/users/screens/UsersList/UsersListScreen';
import { AdminLayout } from '@/layout/AdminLayout';
import { ProtectedRoute, PublicRoute } from '@/navigation/ProtectedRoute';
import { AppTopProgressBar } from '@/components/app';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

const GlobalFetchBar = () => {
  const isFetching = useIsFetching();
  return <AppTopProgressBar visible={isFetching > 0} />;
};

export const AppProviders = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={queryClient}>
    <GlobalFetchBar />
    {children}
    <Toaster richColors position="top-right" />
  </QueryClientProvider>
);

export const AppRouter = () => (
  <BrowserRouter>
    <Routes>
      <Route element={<PublicRoute />}>
        <Route path="/login" element={<LoginScreen />} />
      </Route>
      <Route element={<ProtectedRoute />}>
        <Route element={<AdminLayout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<DashboardScreen />} />
          <Route path="/businesses" element={<BusinessListScreen />} />
          <Route path="/businesses/:id" element={<BusinessEditScreen />} />
          <Route path="/billing-plans" element={<BillingPlanListScreen />} />
          <Route path="/billing-plans/new" element={<BillingPlanEditScreen />} />
          <Route path="/billing-plans/:id" element={<BillingPlanEditScreen />} />
          <Route path="/discounts" element={<MasterDiscountListScreen />} />
          <Route path="/discounts/audit" element={<DiscountAuditScreen />} />
          <Route path="/discounts/new" element={<MasterDiscountEditScreen />} />
          <Route path="/discounts/:id" element={<MasterDiscountEditScreen />} />
          <Route path="/users" element={<UsersListScreen />} />
          <Route path="/users/:id" element={<UserDetailScreen />} />
          <Route path="/admin-users" element={<AdminUsersScreen />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  </BrowserRouter>
);

export const App = () => (
  <AppProviders>
    <AppRouter />
  </AppProviders>
);
