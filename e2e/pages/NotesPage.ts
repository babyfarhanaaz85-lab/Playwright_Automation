import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class NotesPage extends BasePage {
  readonly heading: Locator;
  readonly userEmail: Locator;
  readonly signOutButton: Locator;
  readonly searchInput: Locator;
  readonly addNoteButton: Locator;
  readonly titleInput: Locator;
  readonly bodyInput: Locator;
  readonly saveButton: Locator;
  readonly cancelButton: Locator;
  readonly formError: Locator;
  readonly notesList: Locator;
  readonly noteItems: Locator;
  readonly notesCount: Locator;
  readonly emptyState: Locator;
  readonly errorAlert: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'My Notes' });
    this.userEmail = page.getByTestId('user-email');
    this.signOutButton = page.getByRole('button', { name: 'Sign out' });
    this.searchInput = page.getByLabel('Search notes');
    this.addNoteButton = page.getByTestId('add-note-button');
    this.titleInput = page.getByLabel('Title', { exact: true });
    this.bodyInput = page.getByLabel('Note', { exact: true });
    this.saveButton = page.getByRole('button', { name: 'Save' });
    this.cancelButton = page.getByRole('button', { name: 'Cancel' });
    this.formError = page.getByTestId('form-error');
    this.notesList = page.getByTestId('notes-list');
    this.noteItems = page.getByTestId('note-item');
    this.notesCount = page.getByTestId('notes-count');
    this.emptyState = page.getByTestId('empty-state');
    this.errorAlert = page.getByRole('alert');
  }

  /** Opens the page and waits until notes have finished loading. */
  async open() {
    await this.goto('/notes');
    await expect(this.heading).toBeVisible();
    await expect(this.page.getByTestId('loading')).toBeHidden();
  }

  noteByTitle(title: string): Locator {
    return this.noteItems.filter({ has: this.page.getByRole('heading', { name: title, exact: true }) });
  }

  async createNote(title: string, body: string) {
    await this.addNoteButton.click();
    await this.titleInput.fill(title);
    await this.bodyInput.fill(body);
    await this.saveButton.click();
    await expect(this.noteByTitle(title)).toBeVisible();
  }

  async editNote(currentTitle: string, newTitle: string, newBody: string) {
    await this.page.getByRole('button', { name: `Edit ${currentTitle}`, exact: true }).click();
    await this.titleInput.fill(newTitle);
    await this.bodyInput.fill(newBody);
    await this.saveButton.click();
    await expect(this.noteByTitle(newTitle)).toBeVisible();
  }

  async deleteNote(title: string) {
    await this.page.getByRole('button', { name: `Delete ${title}`, exact: true }).click();
    await expect(this.noteByTitle(title)).toHaveCount(0);
  }

  async search(text: string) {
    await this.searchInput.fill(text);
  }
}
