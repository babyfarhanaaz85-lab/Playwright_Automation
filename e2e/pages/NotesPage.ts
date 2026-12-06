import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class NotesPage extends BasePage {
  readonly addNoteButton: Locator;
  readonly titleInput: Locator;
  readonly bodyInput: Locator;
  readonly saveButton: Locator;
  readonly notesList: Locator;

  constructor(page: Page) {
    super(page);
    this.addNoteButton = page.getByTestId('add-note-button');
    this.titleInput = page.getByLabel('Title');
    this.bodyInput = page.getByLabel('Note');
    this.saveButton = page.getByRole('button', { name: 'Save' });
    this.notesList = page.getByTestId('notes-list');
  }

  async open() {
    await this.goto('/notes');
  }

  noteByTitle(title: string): Locator {
    return this.notesList.getByRole('listitem').filter({ hasText: title });
  }

  async createNote(title: string, body: string) {
    await this.addNoteButton.click();
    await this.titleInput.fill(title);
    await this.bodyInput.fill(body);
    await this.saveButton.click();
    await expect(this.noteByTitle(title)).toBeVisible();
  }
}
