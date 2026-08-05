import { zodResolver } from '@hookform/resolvers/zod';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { authApi } from '@/features/businesses/services/businessesApi';
import { useAuthStore } from '@/store/authStore';

const loginSchema = z.object({
  username: z.string().trim().min(2, 'Username is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type LoginForm = z.infer<typeof loginSchema>;

export const LoginScreen = () => {
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({ resolver: zodResolver(loginSchema) });

  const onSubmit = handleSubmit(async (values) => {
    try {
      const data = await authApi.login(values.username, values.password);
      setAuth(data.user, data.session);
      toast.success('Welcome back');
      navigate('/businesses');
    } catch (error: unknown) {
      const message =
        (error as { response?: { data?: { message?: string }; status?: number } })?.response?.data
          ?.message ?? 'Login failed';
      if ((error as { response?: { status?: number } })?.response?.status === 429) {
        toast.error('Too many login attempts. Try again later.');
        return;
      }
      toast.error(message);
    }
  });

  return (
    <div className="grid min-h-full lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-[#071B46] via-[#1E3A8A] to-[#1E40AF] lg:flex lg:flex-col lg:justify-between p-10 text-white">
        <div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 text-lg font-bold">UR</div>
          <motion.h1
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32 }}
            className="mt-10 max-w-md text-4xl font-bold leading-tight"
          >
            UrbanRento Admin
          </motion.h1>
          <p className="mt-4 max-w-md text-white/80">
            Manage businesses, subscriptions, and manual discounts from one secure console.
          </p>
        </div>
        <p className="text-sm text-white/60">Internal operations portal</p>
      </div>

      <div className="flex items-center justify-center px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24 }}
          className="w-full max-w-md"
        >
          <div className="mb-8 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-sm font-bold text-white">UR</div>
            <h1 className="mt-4 text-2xl font-bold">Sign in</h1>
          </div>
          <div className="hidden lg:block mb-8">
            <h2 className="text-2xl font-bold">Sign in</h2>
            <p className="mt-1 text-sm text-muted">Use your admin credentials</p>
          </div>

          <form onSubmit={onSubmit} className="space-y-5 rounded-2xl border border-border bg-white p-6 shadow-sm">
            <div className="space-y-2">
              <Label htmlFor="username">Username</Label>
              <Input id="username" autoComplete="username" {...register('username')} aria-invalid={!!errors.username} />
              {errors.username ? (
                <p className="text-sm text-error" aria-live="polite">
                  {errors.username.message}
                </p>
              ) : null}
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" autoComplete="current-password" {...register('password')} aria-invalid={!!errors.password} />
              {errors.password ? (
                <p className="text-sm text-error" aria-live="polite">
                  {errors.password.message}
                </p>
              ) : null}
            </div>
            <Button type="submit" className="w-full" loading={isSubmitting}>
              Sign in
            </Button>
          </form>
        </motion.div>
      </div>
    </div>
  );
};
