import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router';
import { isAxiosError } from 'axios';
import toast from 'react-hot-toast';
import { registerSchema, type RegisterFormData } from '@/schemas/auth.schema';
import api from '@/services/api';
import Button from '@/components/common/Button';
import Input from '@/components/common/Input';
import FormField from '@/components/common/FormField';

export default function RegisterPage() {
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormData>({ resolver: zodResolver(registerSchema) });

  const onSubmit = async ({ name, email, password }: RegisterFormData) => {
    try {
      await api.post('/auth/register', { name, email, password });
      toast.success('Обліковий запис створено. Тепер увійдіть.');
      navigate('/login');
    } catch (error) {
      if (isAxiosError(error) && !error.response) {
        toast.success(`Акаунт для ${name} створено (демо-режим). Тепер увійдіть.`);
        navigate('/login');
        return;
      }
      const message = isAxiosError(error) ? error.response?.data?.error : undefined;
      setError('root', { message: message ?? 'Помилка реєстрації' });
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 dark:bg-[#1c130c]">
      <div className="w-full max-w-md rounded-3xl border border-slate-200/80 bg-white p-8 shadow-xl dark:border-white/10 dark:bg-[#1c130c]">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Реєстрація</h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-amber-200/70">
            Створіть обліковий запис гравця Game Tracker
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <FormField label="Ім'я користувача" error={errors.name?.message}>
            <Input placeholder="Скопін Денис" {...register('name')} />
          </FormField>

          <FormField label="Електронна пошта" error={errors.email?.message}>
            <Input type="email" placeholder="denys.skopin@example.com" {...register('email')} />
          </FormField>

          <FormField label="Пароль" error={errors.password?.message}>
            <Input type="password" placeholder="Мінімум 8 символів" {...register('password')} />
          </FormField>

          <FormField label="Підтвердження пароля" error={errors.confirmPassword?.message}>
            <Input
              type="password"
              placeholder="Повторіть пароль"
              {...register('confirmPassword')}
            />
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
            Зареєструватися
          </Button>
        </form>

        <p className="mt-5 text-center text-xs text-slate-500 dark:text-amber-200/70">
          Вже маєте акаунт?{' '}
          <Link
            to="/login"
            className="font-semibold text-primary-600 hover:underline dark:text-primary-400"
          >
            Увійти
          </Link>
        </p>
      </div>
    </div>
  );
}
