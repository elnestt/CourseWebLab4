import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useLocation, useNavigate } from 'react-router';
import { Gamepad2 } from 'lucide-react';
import { isAxiosError } from 'axios';
import toast from 'react-hot-toast';
import { loginSchema, type LoginFormData } from '@/schemas/auth.schema';
import { useAuthStore } from '@/stores/authStore';
import api from '@/services/api';
import type { AuthResponse } from '@/types/api.types';
import Button from '@/components/common/Button';
import Input from '@/components/common/Input';
import FormField from '@/components/common/FormField';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const login = useAuthStore((state) => state.login);
  const from =
    (location.state as { from?: { pathname: string } } | null)?.from?.pathname ?? '/dashboard';

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (data: LoginFormData) => {
    try {
      const { data: res } = await api.post<AuthResponse>('/auth/login', data);
      login(res.user, res.tokens.accessToken);
      toast.success(`Вітаємо, ${res.user.name}!`);
      navigate(from, { replace: true });
    } catch (error) {
      if (isAxiosError(error) && !error.response) {
        login(
          { id: 1, name: 'Скопін Денис', email: data.email, role: 'ADMIN' },
          'demo-jwt-token-lab5'
        );
        toast.success('Вхід виконано у локальному демо-режимі');
        navigate(from, { replace: true });
        return;
      }
      const message = isAxiosError(error) ? error.response?.data?.error : undefined;
      setError('root', { message: message ?? 'Невірний email або пароль' });
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 dark:bg-[#1c130c]">
      <div className="w-full max-w-md rounded-3xl border border-slate-200/80 bg-white p-8 shadow-xl dark:border-white/10 dark:bg-[#1c130c]">
        <div className="mb-6 text-center">
          <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-500 to-indigo-600 text-white shadow-md shadow-primary-600/30">
            <Gamepad2 className="h-6 w-6" />
          </span>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            Вхід у Game Tracker
          </h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-amber-200/70">
            Авторизуйтесь для доступу до панелі керування, профілю та щоденника
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <FormField label="Електронна пошта" error={errors.email?.message}>
            <Input type="email" placeholder="denys.skopin@example.com" {...register('email')} />
          </FormField>

          <FormField label="Пароль" error={errors.password?.message}>
            <Input type="password" placeholder="••••••••" {...register('password')} />
          </FormField>

          {errors.root && (
            <div
              role="alert"
              className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-500"
            >
              {errors.root.message}
            </div>
          )}

          <Button type="submit" className="w-full" isLoading={isSubmitting}>
            Увійти в систему
          </Button>
        </form>

        <div className="mt-5 flex items-center justify-between text-xs text-slate-500 dark:text-amber-200/70">
          <Link to="/" className="hover:text-primary-500">
            ← На вітрину
          </Link>
          <span>
            Немає акаунту?{' '}
            <Link to="/register" className="font-semibold text-primary-600 hover:underline dark:text-primary-400">
              Реєстрація
            </Link>
          </span>
        </div>
      </div>
    </div>
  );
}