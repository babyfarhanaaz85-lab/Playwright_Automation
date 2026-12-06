import AxeBuilder from '@axe-core/playwright';
import { Page } from '@playwright/test';
import { test, expect } from '../../fixtures';
import { sampleNotes } from '../../test-data/notes';

async function seriousViolations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
  return results.violations
    .filter((v) => v.impact === 'serious' || v.impact === 'critical')
    .map((v) => `${v.id}: ${v.help}`);
}

test.describe('Accessibility', () => {
  test('notes page has no serious accessibility issues', async ({ page, notesPage, mockNotesApi }) => {
    await mockNotesApi({ status: 200, body: sampleNotes });
    await notesPage.open();
    expect(await seriousViolations(page)).toEqual([]);
  });

  test.describe('logged out', () => {
    test.use({ storageState: { cookies: [], origins: [] } });

    test('login page has no serious accessibility issues', async ({ page, loginPage }) => {
      await loginPage.open();
      expect(await seriousViolations(page)).toEqual([]);
    });
  });
});
