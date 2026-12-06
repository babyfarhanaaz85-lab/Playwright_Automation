import AxeBuilder from '@axe-core/playwright';
import { test, expect } from '../../fixtures';
import { env } from '../../utils/env';

test.describe('Accessibility', () => {
  test.skip(!env.appReady, 'Notes app not deployed yet (set APP_READY=true)');

  test('notes page has no serious accessibility issues', async ({ page, notesPage }) => {
    await notesPage.open();
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
    const serious = results.violations.filter((v) => ['serious', 'critical'].includes(v.impact ?? ''));
    expect(serious).toEqual([]);
  });
});
