import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { KeyRound, LogOut, ShieldCheck, UserCog } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/stores/authStore';
import api from '@/services/api';
import Breadcrumbs from '@/components/common/Breadcrumbs';
import Button from '@/components/common/Button';
import AvatarCropModal from '@/components/AvatarCropModal';

export default function SettingsPage() {
  const user = useAuthStore((state) => state.user);
  const updateUser = useAuthStore((state) => state.updateUser);
  const logout = useAuthStore((state) => state.logout);
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name ?? '');
  const [bio, setBio] = useState(user?.bio ?? '');
  const [savingProfile, setSavingProfile] = useState(false);

  const [cropSrc, setCropSrc] = useState<string | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(() =>
    localStorage.getItem('questlog-avatar')
  );

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Введіть відображуване ім’я');
      return;
    }
    setSavingProfile(true);
    try {
      const updated = (await api.patch('/auth/profile', { name: name.trim(), bio: bio.trim() })).data;
      updateUser(updated);
      toast.success('Дані героя оновлено');
    } catch {
      updateUser({ name: name.trim(), bio: bio.trim() });
      toast.success('Дані героя збережено локально');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      toast.error('Новий пароль має містити мінімум 8 символів');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('Паролі не співпадають');
      return;
    }
    setSavingPassword(true);
    try {
      await api.post('/auth/change-password', { currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      toast.success('Пароль успішно змінено');
    } catch {
      toast.error('Невірний поточний пароль');
    } finally {
      setSavingPassword(false);
    }
  };

  const handleLogout = () => {
    logout();
    toast.success('Ви вийшли з облікового запису');
    navigate('/login');
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Breadcrumbs
        items={[
          { label: 'Дошка квестів', to: '/' },
          { label: 'Герой', to: '/profile' },
          { label: 'Налаштування' },
        ]}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-medieval text-3xl font-bold sm:text-4xl">Налаштування профілю</h1>
          <p className="mt-1 text-xs text-amber-900/75 dark:text-amber-200/70">
            Керування особистими даними, гербом героя та паролем
          </p>
        </div>
        <Link to="/profile">
          <Button variant="secondary" size="sm">
            ← Назад у профіль
          </Button>
        </Link>
      </div>

      {/* Герб та обрізання аватарки */}
      <div className="parchment-card flex flex-col items-start gap-4 rounded-2xl p-6 sm:flex-row sm:items-center">
        <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-amber-500 bg-[#160f0a] text-xl font-bold text-amber-200 shadow-md">
          {avatarPreview ? (
            <img src={avatarPreview} alt="Герб героя" className="h-full w-full object-cover" />
          ) : (
            (user?.name ?? 'QL').slice(0, 2).toUpperCase()
          )}
        </div>
        <div className="flex-1">
          <h2 className="font-medieval text-xl font-bold">Герб та портрет героя</h2>
          <p className="mt-0.5 text-xs text-amber-900/75 dark:text-amber-200/75">
            Завантажте зображення та обріжте його під круглу гільдійську печатку
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <label className="inline-flex cursor-pointer items-center rounded-xl bg-amber-700 px-3.5 py-2 text-xs font-bold text-amber-50 transition hover:bg-amber-600">
              Обрати зображення
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) setCropSrc(URL.createObjectURL(file));
                }}
              />
            </label>
            {avatarPreview && (
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  setAvatarPreview(null);
                  localStorage.removeItem('questlog-avatar');
                }}
              >
                Скинути герб
              </Button>
            )}
          </div>
        </div>
      </div>

      <AvatarCropModal
        imageSrc={cropSrc}
        onClose={() => setCropSrc(null)}
        onSave={(url) => {
          setAvatarPreview(url);
          localStorage.setItem('questlog-avatar', url);
          toast.success('Герб героя оновлено');
        }}
      />

      {/* Основні дані */}
      <form onSubmit={handleProfileSubmit} className="parchment-card space-y-4 rounded-2xl p-6">
        <h2 className="font-medieval flex items-center gap-2 text-xl font-bold">
          <UserCog className="h-5 w-5 text-amber-600 dark:text-amber-400" />
          <span>Основні дані та опис профілю</span>
        </h2>

        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-amber-950/80 dark:text-amber-200/80">
            Відображуване ім’я
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="h-10 w-full rounded-xl border border-amber-900/25 bg-[#fdf8ee] px-3.5 text-sm text-[#2b1d12] outline-none focus:border-amber-600 dark:border-amber-500/25 dark:bg-[#160f0a] dark:text-amber-50"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-amber-950/80 dark:text-amber-200/80">
            Опис профілю (біо)
          </label>
          <textarea
            rows={3}
            maxLength={300}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Розкажіть про улюблені жанри, платформи або ігрові цілі (до 300 символів)"
            className="w-full rounded-xl border border-amber-900/25 bg-[#fdf8ee] p-3.5 text-sm text-[#2b1d12] outline-none focus:border-amber-600 dark:border-amber-500/25 dark:bg-[#160f0a] dark:text-amber-50"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-amber-950/80 dark:text-amber-200/80">
            Електронна пошта
          </label>
          <input
            type="email"
            disabled
            value={user?.email ?? ''}
            className="h-10 w-full rounded-xl border border-amber-900/20 bg-amber-900/10 px-3.5 text-sm text-amber-950/75 dark:border-amber-500/20 dark:bg-black/30 dark:text-amber-200/70"
          />
        </div>

        <Button type="submit" isLoading={savingProfile}>
          Зберегти зміни профілю
        </Button>
      </form>

      {/* Зміна пароля */}
      <form onSubmit={handlePasswordSubmit} className="parchment-card space-y-4 rounded-2xl p-6">
        <h2 className="font-medieval flex items-center gap-2 text-xl font-bold">
          <KeyRound className="h-5 w-5 text-amber-600 dark:text-amber-400" />
          <span>Зміна пароля</span>
        </h2>

        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-amber-950/80 dark:text-amber-200/80">
            Поточний пароль
          </label>
          <input
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="h-10 w-full rounded-xl border border-amber-900/25 bg-[#fdf8ee] px-3.5 text-sm text-[#2b1d12] outline-none focus:border-amber-600 dark:border-amber-500/25 dark:bg-[#160f0a] dark:text-amber-50"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-amber-950/80 dark:text-amber-200/80">
              Новий пароль
            </label>
            <input
              type="password"
              placeholder="Мінімум 8 символів"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="h-10 w-full rounded-xl border border-amber-900/25 bg-[#fdf8ee] px-3.5 text-sm text-[#2b1d12] outline-none focus:border-amber-600 dark:border-amber-500/25 dark:bg-[#160f0a] dark:text-amber-50"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-amber-950/80 dark:text-amber-200/80">
              Підтвердження пароля
            </label>
            <input
              type="password"
              placeholder="Повторіть новий пароль"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="h-10 w-full rounded-xl border border-amber-900/25 bg-[#fdf8ee] px-3.5 text-sm text-[#2b1d12] outline-none focus:border-amber-600 dark:border-amber-500/25 dark:bg-[#160f0a] dark:text-amber-50"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <Button type="submit" isLoading={savingPassword}>
            <ShieldCheck className="h-4 w-4" />
            <span>Оновити пароль</span>
          </Button>

          <Button type="button" variant="danger" onClick={handleLogout}>
            <LogOut className="h-4 w-4" />
            <span>Вийти з акаунту</span>
          </Button>
        </div>
      </form>
    </div>
  );
}