import { test, expect } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  readonly #usernameInput: Locator;
  readonly #passwordInput: Locator;
  readonly #loginButton: Locator;
  readonly #errorMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.#usernameInput = page.getByRole('textbox', { name: 'Username' });
    this.#passwordInput = page.getByRole('textbox', { name: 'Password' });
    this.#loginButton = page.getByRole('button', { name: 'Login' });
    this.#errorMessage = page.getByText(/^Epic sadface:/);
  }

  async goto(): Promise<void> {
    await this.open('/');
  }

  async login(username: string, password: string): Promise<void> {
    // Boxed step: reports show one "Sign in" action instead of POM internals.
    await test.step(
      'Sign in',
      async () => {
        await this.#usernameInput.fill(username);
        await this.#passwordInput.fill(password);
        await this.#loginButton.click();
      },
      { box: true },
    );
  }

  async expectError(message: string | RegExp): Promise<void> {
    await expect(this.#errorMessage).toBeVisible();
    await expect(this.#errorMessage).toContainText(message);
  }

  async expectVisible(): Promise<void> {
    await expect(this.#loginButton).toBeVisible();
  }

  async expectAtLogin(): Promise<void> {
    await this.expectUrl(/saucedemo\.com\/?$/);
  }
}
