import { render, screen, fireEvent } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import Home from './page';
vi.mock('@/components/LivePrices', () => ({ default: () => <div>Price panel fixture</div> }));
vi.mock('@/components/ExportPDF', () => ({ default: () => <button>PDF fixture</button> }));

test('provides named calculator tabs with selected state and labelled currency fields', () => {
  render(<Home />);
  const tab = screen.getByRole('tab', { name: 'زكاة المال' });
  expect(tab.getAttribute('aria-selected')).toBe('true');
  expect(screen.getByRole('combobox', { name: 'العملة' })).toBeTruthy();
  fireEvent.click(screen.getByRole('tab', { name: 'زكاة الفطر' }));
  expect(screen.getByRole('spinbutton', { name: 'عدد أفراد الأسرة (من تعولهم)' })).toBeTruthy();
  expect(screen.getByRole('tabpanel').getAttribute('aria-labelledby')).toBe('tab-fitr');
});
