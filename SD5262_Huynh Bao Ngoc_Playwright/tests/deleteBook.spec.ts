import { test, expect } from '@playwright/test';
import { LoginPage } from '../page-object/login-page';
import { userData } from '../test-data/user-data';
import { BookStorePage } from '../page-object/book-store-page';
import { Post_Book_API_URL } from '../constants/url';
import { Profile } from '../page-object/profile-page';

const bookTitle = "Learning JavaScript Design Patterns";

test('Scenario 2: Delete book successfully', async ({ page, request }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(userData.username, userData.password);
    const { token, userId } = await loginPage.getTokenFromUI();
    console.log('Token from UI:', token);
    console.log('UserId from UI:', userId);

    const bookStorePage = new BookStorePage(page);
    await bookStorePage.goto();
    await bookStorePage.searchBook(bookTitle);

    const isbn = await bookStorePage.getIsbnFromFirstResult();
    expect(isbn).toBeTruthy();

    const addResp = await request.post(Post_Book_API_URL, {
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
        },
        data: {
            userId,
            collectionOfIsbns: [{ isbn }]
        }
    });
    console.log('Status:', addResp.status());
    console.log('Body:', await addResp.text());
    expect(addResp.ok()).toBeTruthy();

    const profilePage = new Profile(page);
    await profilePage.gotoProfilePage();
    await profilePage.verifyBookDisplayed(bookTitle, true);

    await profilePage.deleteTheBook(bookTitle);
    await profilePage.triggerAlertAndAccept("Book deleted.");
    await profilePage.verifyBookDisplayed(bookTitle, false);
});