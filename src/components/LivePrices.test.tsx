import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import LivePrices from './LivePrices';

test('labels refresh and applies the existing price conversion to calculator fields', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => ({ gold_gram_usd: 100, silver_gram_usd: 1, gold_oz_usd: 3110, silver_oz_usd: 31, source: 'QA fixture', updated: '2026-01-01' }) }));
  const gold = vi.fn(), silver = vi.fn();
  render(<LivePrices currency="JOD" exchangeRates={{ JOD: 0.709 }} onUseGoldPrice={gold} onUseSilverPrice={silver} />);
  expect(screen.getByRole('button', { name: 'تحديث الأسعار' })).toBeTruthy();
  fireEvent.click(await screen.findByRole('button', { name: 'تطبيق الأسعار على الحاسبة' }));
  await waitFor(() => expect(gold).toHaveBeenCalledWith(Number((100 * 0.709).toFixed(2))));
  expect(silver).toHaveBeenCalledWith(Number((1 * 0.709).toFixed(3)));
  expect(screen.getByText(/سعر صرف مرجعي ثابت/)).toBeTruthy();
});
