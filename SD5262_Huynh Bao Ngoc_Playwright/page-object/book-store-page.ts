import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './base-page';
import { BookStore_URL } from '../constants/url.ts';

export class BookStorePage extends BasePage {
  private readonly searchInput: Locator;
  private readonly bookTitleLinks: Locator;
  private readonly noDataText: Locator;

  constructor(page: Page) {
    super(page);
    this.searchInput = page.locator('#searchBox');
    this.noDataText = page.getByText('No rows found');
    this.bookTitleLinks = page.locator('.rt-tr-group .action-buttons a');
  }

  async goto() {
    await super.goto(BookStore_URL);
  }

  async searchBook(bookTitle: string) {
    await this.searchInput.fill(bookTitle);
  }


  async verifyResult(keyword: string): Promise<string[]> {
    const results = this.bookTitleLinks;
    const count = await results.count();
    const titles = await results.allInnerTexts();

    if (count === 0) {
      // Case: No result
      await expect(this.noDataText)
        .toHaveText('No rows found');
      return ['No rows found'];
    } else {
      // Case: Has result
      titles.forEach(title => {
        expect(title.toLowerCase()).toContain(keyword.toLowerCase());
      });
      return titles;
    }
  }
  
  async getIsbnFromFirstResult(): Promise<string> {
    const firstLink = this.bookTitleLinks.first();
    const href = await firstLink.getAttribute('href');
    if (!href) return '';
    const match = href.match(/(\d{10,13})/);
    return match ? match[1] : '';
  }
}
