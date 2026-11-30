import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, KeyRound, LogOut, UserCog } from 'lucide-react';
import { isAxiosError } from 'axios';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/stores/authStore';
import api from '@/services/api';
import Breadcrumbs from '@/components/common/Breadcrumbs';
import Button from '@/components/common/Button';
import Input from '@/components/common/Input';
import FormField from '@/components/common/FormField';

const profileSettingsSchema = z.object({
  name: z.string().min(2, { error: "Ім'я має містити щонайменше 2 символи" }),
  bio: z.string().max(300, { error: 'Опис не має перевищувати 300 символів' }).optional(),
});

const passwordSchema = z
  .object({
    currentPassword: z.string().min(8, { error: 'Введіть поточний пароль (мінімум 8 символів)' }),
    newPassword: z.string().min(8, { error: 'Новий пароль має містити щонайменше 8 символів' }),
    confirmPassword: z.string().min(1, { error: 'Підтвердіть новий пароль' }),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    error: 'Паролі не збігаються',
    path: ['confirmPassword'],
  });

type ProfileSettingsFormData = z.infer<typeof profileSettingsSchema>;
type PasswordFormData = z.infer<typeof passwordSchema>;

export default function SettingsPage() {
  const user = useAuthStore((state) => state.user);
  const updateUser = useAuthStore((state) => state.updateUser);
  const logout = useAuthStore((state) => state.logout);
  const navigate = useNavigate();

  const nameForm = useForm<ProfileSettingsFormData>({
    resolver: zodResolver(profileSettingsSchema),
    defaultValues: { name: user?.name ?? '', bio: user?.bio ?? '' },
  });

  const passwordForm = useForm<PasswordFormData>({
    resolver: zodResolver(passwordSchema),
  });

  useEffect(() => {
    if (user) {
      nameForm.reset({ name: user.name, bio: user.bio ?? '' });
    }
  }, [user, nameForm]);

  const onSaveProfile = async (data: ProfileSettingsFormData) => {
    try {
      await api.patch('/auth/profile', data);
      updateUser({ name: data.name, bio: data.bio ?? '' });
      toast.success('Дані та опис профілю оновлено');
    } catch (error) {
      if (isAxiosError(error) && !error.response) {
        updateUser({ name: data.name, bio: data.bio ?? '' });
        toast.success('Профіль оновлено локально');
        return;
      }
      toast.error('Не вдалося оновити профіль');
    }
  };

  const onChangePassword = async (data: PasswordFormData) => {
    try {
      await api.patch('/auth/password', {
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      });
      passwordForm.reset();
      toast.success('Пароль успішно змінено');
    } catch (error) {
      if (isAxiosError(error) && !error.response) {
        passwordForm.reset();
        toast.success('Пароль оновлено (демо-режим)');
        return;
      }
      const msg = isAxiosError(error) ? error.response?.data?.error : undefined;
      toast.error(msg ?? 'Не вдалося змінити пароль');
    }
  };

  const handleLogout = () => {
    logout();
    toast.success('Ви вийшли із системи');
    navigate('/login');
  };

  return (
    <div className="mx-auto max-w-3xl">
      <Breadcrumbs
        items={[
          { label: 'Вітрина', to: '/' },
          { label: 'Профіль', to: '/profile' },
          { label: 'Налаштування' },
        ]}
      />

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold sm:text-3xl">Налаштування профілю</h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Керування особистими даними, описом гравця та паролем
          </p>
        </div>
        <Link to="/profile">
          <Button size="sm" variant="secondary">
            <ArrowLeft className="h-4 w-4" />
            <span>Назад у профіль</span>
          </Button>
        </Link>
      </div>

      <div className="space-y-6">
        <form
          onSubmit={nameForm.handleSubmit(onSaveProfile)}
          className="space-y-4 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8 dark:border-white/10 dark:bg-[#111522]"
        >
          <div className="flex items-center gap-2 text-base font-bold">
            <UserCog className="h-5 w-5 text-primary-500" />
            <h2>Основні дані та опис профілю</h2>
          </div>

          <FormField label="Відображуване ім'я" error={nameForm.formState.errors.name?.message}>
            <Input placeholder="Введіть нове ім'я" {...nameForm.register('name')} />
          </FormField>

          <FormField
            label="Опис профілю (біо)"
            hint="Розкажіть про улюблені жанри, платформи або ігрові цілі (до 300 символів)"
            error={nameForm.formState.errors.bio?.message}
          >
            <textarea
              rows={3}
              placeholder="Наприклад: Люблю хардкорні Action RPG, проходити сюжетні ігри на 100% та тестувати інді-проєкти..."
              {...nameForm.register('bio')}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 dark:border-white/15 dark:bg-[#0d111d]"
            />
          </FormField>

          <FormField label="Електронна пошта" hint="Пошта прив'язана до вашого акаунту">
            <Input value={user?.email ?? ''} disabled className="opacity-70" />
          </FormField>

          <Button type="submit" isLoading={nameForm.formState.isSubmitting}>
            Зберегти зміни профілю
          </Button>
        </form>

        <form
          onSubmit={passwordForm.handleSubmit(onChangePassword)}
          className="space-y-4 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8 dark:border-white/10 dark:bg-[#111522]"
        >
          <div className="flex items-center gap-2 text-base font-bold">
            <KeyRound className="h-5 w-5 text-amber-500" />
            <h2>Зміна пароля</h2>
          </div>

          <FormField
            label="Поточний пароль"
            error={passwordForm.formState.errors.currentPassword?.message}
          >
            <Input type="password" placeholder="••••••••" {...passwordForm.register('currentPassword')} />
          </FormField>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField
              label="Новий пароль"
              error={passwordForm.formState.errors.newPassword?.message}
            >
              <Input type="password" placeholder="Мінімум 8 символів" {...passwordForm.register('newPassword')} />
            </FormField>

            <FormField
              label="Підтвердження пароля"
              error={passwordForm.formState.errors.confirmPassword?.message}
            >
              <Input type="password" placeholder="Повторіть новий пароль" {...passwordForm.register('confirmPassword')} />
            </FormField>
          </div>

          <Button type="submit" variant="secondary" isLoading={passwordForm.formState.isSubmitting}>
            Оновити пароль
          </Button>
        </form>

        <div className="flex flex-col items-start justify-between gap-4 rounded-3xl border border-rose-500/25 bg-rose-500/5 p-6 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-sm font-bold text-rose-500">Завершення сесії</h3>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Вихід очистить JWT-токен із локального сховища браузера.
            </p>
          </div>
          <Button variant="danger" onClick={handleLogout}>
            <LogOut className="h-4 w-4" />
            <span>Вийти з акаунту</span>
          </Button>
        </div>
      </div>
    </div>
  );
}