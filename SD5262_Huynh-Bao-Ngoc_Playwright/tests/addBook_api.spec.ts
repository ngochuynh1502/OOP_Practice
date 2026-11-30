import { test, expect } from '../fixtures';
import { userData } from '../test-data/UserData';
import { bookTitle } from '../test-data/BookData';

test('Scenario 1: Add book successfully', async ({bookStorePage, profilePage, authApi, bookApi,}) => {
    // Get userId 
    const { userId: authenticatedUserId } = await authApi.login(userData.username, userData.password);
    expect(authenticatedUserId).toBe(userData.userId);

    // Gen token
    const { token } = await authApi.generateToken( userData.username, userData.password );

    //search book and get isbn
    await bookStorePage.goto();
    await bookStorePage.searchBook(bookTitle); 
    const isbn = await bookStorePage.getIsbnFromFirstResult();
    console.log("ISBN:", isbn);
    expect(isbn).toBeTruthy();

    // The book may not exist yet, but surface cleanup failures for other reasons.
    const cleanupResponse = await bookApi.deleteBook(userData.userId, token!, isbn!);
    if (!cleanupResponse.ok()) {
        const responseBody = await cleanupResponse.text();
        const bookIsNotInCollection =
            cleanupResponse.status() === 400 &&
            responseBody.includes("ISBN supplied is not available in User's Collection");

        if (!bookIsNotInCollection) {
            throw new Error(
                `Book cleanup failed with HTTP ${cleanupResponse.status()}: ${responseBody}`
            );
        }
    }

    //add book by API
    const addResp = await bookApi.addBook(userData.userId, token!, isbn!);
    console.log('Status:', addResp.status());
    console.log('Body:', await addResp.text());

    expect(addResp.ok()).toBeTruthy();

    await profilePage.verifyBookDisplayed( bookTitle, true );
});
