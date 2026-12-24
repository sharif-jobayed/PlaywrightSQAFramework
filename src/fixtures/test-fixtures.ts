import { test as base } from '@playwright/test';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { InventoryPage } from '../pages/InventoryPage';
import { LoginPage } from '../pages/LoginPage';
import { Menu } from '../pages/Menu';
import { expect } from '../matchers/expect';

/**
 * Fixtures replace beforeEach boilerplate.
 * `loggedInInventory` relies on the `setup` project: the authenticated session
 * saved to .auth/user.json is already in the context, so the test only navigates.
 */
type Fixtures = {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
  menu: Menu;
  loggedInInventory: InventoryPage;
};

export const test = base.extend<Fixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },

  inventoryPage: async ({ page }, use) => {
    await use(new InventoryPage(page));
  },

  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },

  checkoutPage: async ({ page }, use) => {
    await use(new CheckoutPage(page));
  },

  menu: async ({ page }, use) => {
    await use(new Menu(page));
  },

  loggedInInventory: async ({ page }, use) => {
    // The setup project (tests/auth.setup.ts) signed in once and saved
    // storageState; browser projects reuse it, so no UI login happens here.
    const inventory = new InventoryPage(page);
    await inventory.openDirectly();
    await inventory.expectLoaded();
    await use(inventory);
  },
});

export { expect };
