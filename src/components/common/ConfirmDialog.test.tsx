import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ConfirmDialog from './ConfirmDialog';

test('ConfirmDialog відображає повідомлення та викликає onConfirm і onCancel', async () => {
  const u = userEvent.setup();
  const onConfirm = vi.fn();
  const onCancel = vi.fn();

  render(
    <ConfirmDialog
      isOpen
      title="Видалення сувою"
      message="Видалити цей запис?"
      onConfirm={onConfirm}
      onCancel={onCancel}
    />
  );

  expect(screen.getByText('Видалити цей запис?')).toBeInTheDocument();
  await u.click(screen.getByRole('button', { name: 'Підтвердити' }));
  expect(onConfirm).toHaveBeenCalledTimes(1);

  await u.click(screen.getByRole('button', { name: 'Скасувати' }));
  expect(onCancel).toHaveBeenCalledTimes(1);
});