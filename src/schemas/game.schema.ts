import { z } from 'zod';

export const gameSchema = z.object({
  title: z.string().min(2, { error: 'Назва гри має містити мінімум 2 символи' }),
  developer: z.string().min(2, { error: 'Вкажіть студію-розробника' }),
  genreId: z.preprocess(
    (v) => (v === '' ? undefined : v),
    z.coerce.number().int().positive({ error: 'Оберіть жанр гри' })
  ),
  releaseDate: z.string().min(1, { error: 'Вкажіть дату релізу' }),
  rating: z.preprocess(
    (v) => (v === '' ? undefined : v),
    z.coerce.number({ error: 'Рейтинг має бути числом' }).min(0).max(10)
  ),
  mainStoryHours: z.preprocess(
    (v) => (v === '' ? undefined : v),
    z.coerce.number({ error: 'Вкажіть кількість годин' }).min(1)
  ),
  completionistHours: z.preprocess(
    (v) => (v === '' ? undefined : v),
    z.coerce.number().min(1).optional()
  ),
  coverUrl: z.preprocess((v) => (v === '' ? undefined : v), z.string().min(1).optional()),
  description: z.string().min(10, { error: 'Опис має містити щонайменше 10 символів' }),
});

export type GameFormInput = z.input<typeof gameSchema>;
export type GameFormData = z.output<typeof gameSchema>;
