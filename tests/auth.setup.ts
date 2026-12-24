import { test as setup } from '@playwright/test';
import { LoginPage } from '../src/pages/LoginPage';
import { InventoryPage } from '../src/pages/InventoryPage';
import { users } from '../src/data/users';

/**
 * Runs once per `setup` project before chromium/firefox suites.
 * Signs in through the real UI, then saves the session (cookie + storage)
 * so every downstream test starts authenticated instead of re-logging in.
 * See https://playwright.dev/docs/auth
 */
const STORAGE_STATE = '.auth/user.json';

setup('authenticate', async ({ page }) => {
  const loginPage = new LoginPage(page);

  await loginPage.goto();
  await loginPage.login(users.standard.username, users.standard.password);

  await new InventoryPage(page).expectLoaded();
  await page.context().storageState({ path: STORAGE_STATE });
});
