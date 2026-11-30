import { z } from 'zod';

export const GAME_STATUSES = ['PLAYING', 'COMPLETED', 'BACKLOG', 'DROPPED', 'WISHLIST'] as const;

export const gameLogSchema = z.object({
  gameId: z.preprocess(
    (v) => (v === '' ? undefined : v),
    z.coerce.number().int().positive({ error: 'Оберіть гру зі списку' })
  ),
  status: z.enum(GAME_STATUSES, { error: 'Оберіть статус проходження' }),
  hoursPlayed: z.preprocess(
    (v) => (v === '' ? 0 : v),
    z.coerce.number().min(0, { error: 'Години не можуть бути від’ємними' })
  ),
  rating: z.preprocess(
    (v) => (v === '' ? undefined : v),
    z.coerce.number().min(0).max(10).optional()
  ),
  platform: z.string().min(2, { error: 'Вкажіть платформу (PC, PS5, Steam Deck...)' }),
  notes: z.preprocess(
    (v) => (v === '' ? undefined : v),
    z.string().max(500, { error: 'Максимум 500 символів' }).optional()
  ),
});

export type GameLogFormInput = z.input<typeof gameLogSchema>;
export type GameLogFormData = z.output<typeof gameLogSchema>;
