import { z } from 'zod';

export const loginSchema = z.object({
  email: z.email({ error: 'Введіть коректну адресу електронної пошти' }),
  password: z.string().min(8, { error: 'Пароль має містити щонайменше 8 символів' }),
});

export const registerSchema = z
  .object({
    name: z.string().min(2, { error: "Ім'я має містити щонайменше 2 символи" }),
    email: z.email({ error: 'Введіть коректну адресу електронної пошти' }),
    password: z.string().min(8, { error: 'Пароль має містити щонайменше 8 символів' }),
    confirmPassword: z.string().min(1, { error: 'Підтвердіть пароль' }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    error: 'Паролі не збігаються',
    path: ['confirmPassword'],
  });

export type LoginFormData = z.infer<typeof loginSchema>;
export type RegisterFormData = z.infer<typeof registerSchema>;
