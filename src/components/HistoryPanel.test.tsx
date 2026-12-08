import { act, fireEvent, render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import HistoryPanel from './HistoryPanel';
import { addToHistory } from '@/lib/history';

test('updates mounted session history after a calculation and clears it', () => {
  render(<HistoryPanel />);
  expect(screen.getByText('لا يوجد سجل حسابات بعد')).toBeTruthy();
  act(() => addToHistory({ type: 'QA calculation', zakat: 10, total: 400, currency: 'USD', date: 'QA date' }));
  expect(screen.getByText('QA calculation')).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'مسح السجل' }));
  expect(screen.getByText('لا يوجد سجل حسابات بعد')).toBeTruthy();
});
