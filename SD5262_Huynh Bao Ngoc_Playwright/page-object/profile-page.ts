import { expect, type Locator, type Page } from '@playwright/test';
import { Profile_URL } from '../constants/url.ts';

export class Profile {
  private readonly page: Page;
  private readonly usernameValue: Locator;
  private readonly profileButton: Locator;
  private readonly searchBox: Locator;
  private readonly deleteIcon: Locator;
  private readonly alertButton: Locator;


  constructor(page: Page) {
    this.page = page;
    this.usernameValue = page.locator("#userName-value");
    this.profileButton = page.locator('xpath=//span[text()="Profile"]');
    this.searchBox = page.locator("#searchBox");
    this.deleteIcon = page.locator('xpath=//span[@title="Delete"]');
    this.alertButton = page.locator('xpath=//button[text()="OK"]');
  }
  async validateLoginSuccess(usernameLogin: string) {
    await expect(this.usernameValue).toHaveText(usernameLogin);
  }

  async gotoProfilePage() {
    await this.profileButton.click();
    await expect(this.page).toHaveURL(Profile_URL);
  }

  async deleteTheBook(bookTitle: string) {
    await this.searchBox.fill(bookTitle);
    await this.deleteIcon.click();
  }

  async triggerAlertAndAccept(expectedMessage: string): Promise<void> {
    this.page.on('dialog', async dialog => {
      expect(dialog.message()).toBe(expectedMessage);
      await dialog.accept();
    });
    await this.alertButton.click();
  }

  async verifyBookDisplayed(bookTitle: string, shouldExist: boolean) {
    const bookLink = this.page.getByRole('link', { name: bookTitle });
    const noRowsText = this.page.getByText('No rows found');

    if (shouldExist) {
      console.log(`Book "${bookTitle}" is displayed`);
      await expect(bookLink).toBeVisible();
      await expect(noRowsText).not.toBeVisible();
    } else {
      console.log(`Book "${bookTitle}" is deleted`);
      await expect(bookLink).toHaveCount(0);
      await expect(noRowsText).toBeVisible();
    }
  }
}