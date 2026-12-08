import { act } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { hydrateRoot, type Root } from 'react-dom/client';
import { expect, test, vi } from 'vitest';
import ExportPDF from './ExportPDF';

test('hydrates consistently when server/client dates and saved session history differ', async () => {
  const locale = vi.spyOn(Date.prototype, 'toLocaleString').mockReturnValue('server timestamp');
  const component = <ExportPDF prices={null} selectedCurrency="USD" />;
  const container = document.createElement('div');
  container.innerHTML = renderToString(component);
  document.body.append(container);
  locale.mockReturnValue('client timestamp');
  sessionStorage.setItem('zakat_history', JSON.stringify([{ id: 'qa', type: 'QA calculation', zakat: 10, total: 400, currency: 'USD', date: 'QA saved date' }]));
  const recoverable = vi.fn();
  let root: Root | undefined;
  try {
    await act(async () => { root = hydrateRoot(container, component, { onRecoverableError: recoverable }); });
    expect(recoverable).not.toHaveBeenCalled();
  } finally {
    await act(async () => root?.unmount());
    container.remove();
  }
});
