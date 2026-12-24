import { test, expect } from '@playwright/test';
import type { APIRequestContext, APIResponse } from '@playwright/test';

/**
 * Thin wrapper over Playwright's APIRequestContext.
 * Centralises status assertions and report attachments so specs stay readable.
 */
export class ApiClient {
  readonly #request: APIRequestContext;

  constructor(request: APIRequestContext) {
    this.#request = request;
  }

  async get(path: string): Promise<APIResponse> {
    const response = await this.#request.get(path);
    await this.log(response, 'GET', path);
    return response;
  }

  async post(path: string, body: unknown): Promise<APIResponse> {
    const response = await this.#request.post(path, { data: body });
    await this.log(response, 'POST', path);
    return response;
  }

  async delete(path: string): Promise<APIResponse> {
    const response = await this.#request.delete(path);
    await this.log(response, 'DELETE', path);
    return response;
  }

  private async log(response: APIResponse, method: string, path: string): Promise<void> {
    // Soft assert so a 5xx is visible in the report without masking the real failure.
    await expect
      .soft(response.status(), `${method} ${path} should return a success status`)
      .toBeLessThan(500);

    // Attach the response payload to the test report (HTML/Allure) for debugging.
    const body = await response.text();
    await test.info().attach(`${method} ${path} → ${response.status()}`, {
      body,
      contentType: response.headers()['content-type'] ?? 'text/plain',
    });
  }
}
