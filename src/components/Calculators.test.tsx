import { fireEvent, render, screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import ZakatMal from './ZakatMal';
import ZakatTijara from './ZakatTijara';
import ZakatZuroo from './ZakatZuroo';
import ZakatFitr from './ZakatFitr';
import { getHistory } from '@/lib/history';
const props = { onResult: vi.fn(), currency: 'USD', onCurrencyChange: vi.fn() };
const fill = (name: string | RegExp, value: string) => fireEvent.change(screen.getByRole('spinbutton', { name }), { target: { value } });

test('wealth calculator preserves the existing formula and price application', () => {
  const { rerender } = render(<ZakatMal {...props} liveGoldPrice={100} liveSilverPrice={1} />);
  fill('النقد والمدخرات', '10000');
  fireEvent.click(screen.getByRole('button', { name: 'احسب الزكاة' }));
  expect(getHistory()[0].zakat).toBe(10000 * 0.025);
  rerender(<ZakatMal {...props} liveGoldPrice={110} liveSilverPrice={2} />);
  expect((screen.getByRole('spinbutton', { name: /سعر الذهب/ }) as HTMLInputElement).value).toBe('110.00');
  fill(/سعر الذهب/, '120');
  rerender(<ZakatMal {...props} liveGoldPrice={110} liveSilverPrice={2} />);
  expect((screen.getByRole('spinbutton', { name: /سعر الذهب/ }) as HTMLInputElement).value).toBe('120');
  fireEvent.click(screen.getByRole('button', { name: 'إعادة تعيين' }));
  expect((screen.getByRole('spinbutton', { name: /سعر الذهب/ }) as HTMLInputElement).value).toBe('');
});
test('business calculator preserves its existing formula', () => {
  render(<ZakatTijara {...props} liveGoldPrice={100} />);
  fill('قيمة البضائع بسعر البيع الحالي', '12000');
  fill('الالتزامات المستحقة عليك', '1000');
  fireEvent.click(screen.getByRole('button', { name: 'احسب الزكاة' }));
  expect(getHistory()[0].zakat).toBe((12000 - 1000) * 0.025);
});
test('harvest calculator preserves both irrigation branches', () => {
  render(<ZakatZuroo {...props} />);
  fill('كمية المحصول (كيلوجرام)', '1000');
  fireEvent.click(screen.getByRole('button', { name: 'احسب الزكاة' }));
  expect(getHistory()[0].zakat).toBe(1000 * 0.1);
  fireEvent.click(screen.getByRole('radio', { name: /آلات/ }));
  fireEvent.click(screen.getByRole('button', { name: 'احسب الزكاة' }));
  expect(getHistory()[0].zakat).toBe(1000 * 0.05);
});
test('fitr calculator preserves cash and food branches', () => {
  render(<ZakatFitr {...props} />);
  fill('عدد أفراد الأسرة (من تعولهم)', '4');
  fill('قيمة الفطرة للفرد الواحد', '5');
  fireEvent.click(screen.getByRole('button', { name: 'احسب الزكاة' }));
  expect(getHistory()[0].zakat).toBe(4 * 5);
  fireEvent.click(screen.getByRole('radio', { name: /طعاماً/ }));
  fill('سعر الكيلوجرام من الطعام', '2');
  fireEvent.click(screen.getByRole('button', { name: 'احسب الزكاة' }));
  expect(getHistory()[0].zakat).toBe(4 * 2.5 * 2);
});
