import { test, expect } from '@playwright/test';
import { BookStorePage } from '../page-object/book-store-page';

const keywords = ["Design", "design"];
 
test('Scenario 1: Search book with multiple results', async ({ page }) => {
  for (const keyword of keywords) {
    console.log('Search for: ' + keyword);
    const bookStorePage = new BookStorePage(page);
    await bookStorePage.goto();
    await bookStorePage.searchBook(keyword);
    const searchResults = await bookStorePage.verifyResult(keyword);
    console.log('Search result:', searchResults);
  }
})