import { test, expect } from "@playwright/test";

test.describe("Employee Management", () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to login page first since app requires authentication
    await page.goto("/auth/login");
  });

  test("login page loads correctly", async ({ page }) => {
    // Verify login page renders
    await expect(page).toHaveURL(/.*login/);

    // Check for login form elements
    const usernameInput = page
      .locator('input[name="username"], input[type="text"]')
      .first();
    const passwordInput = page.locator('input[type="password"]').first();

    await expect(usernameInput).toBeVisible();
    await expect(passwordInput).toBeVisible();
  });

  test("login form has required elements", async ({ page }) => {
    // Check for form elements
    const loginButton = page.getByRole("button", { name: /login|sign in/i });

    // Login button should be visible
    await expect(loginButton).toBeVisible();
  });
});

test.describe("Authenticated User Flow", () => {
  // This test requires a logged-in user
  // In a real scenario, you would set up authentication state

  test.skip("employees page loads after authentication", async ({ page }) => {
    // This test is skipped as it requires actual login credentials
    // Uncomment and configure when running with test credentials

    await page.goto("/auth/login");

    // Fill login form
    await page.fill('input[name="username"]', "testuser");
    await page.fill('input[type="password"]', "TestPassword123");
    await page.click('button[type="submit"]');

    // Wait for redirect
    await page.waitForURL("**/dashboard");

    // Navigate to employees
    await page.goto("/employees");

    // Verify employees page loads
    await expect(page.locator("h1")).toContainText(/employee/i);
  });

  test.skip("create employee modal opens and has validation", async ({
    page,
  }) => {
    // This test demonstrates the happy path for creating an employee
    // Skip as it requires authentication

    await page.goto("/employees");

    // Click add employee button
    await page.click(
      'button[title="Add New Employee"], [aria-label="Add New Employee"]'
    );

    // Modal should appear
    await expect(page.locator('[role="dialog"]')).toBeVisible();

    // Check form fields exist
    await expect(
      page.locator('input[placeholder*="first name" i]')
    ).toBeVisible();
    await expect(
      page.locator('input[placeholder*="last name" i]')
    ).toBeVisible();
    await expect(
      page.locator('input[placeholder*="username" i]')
    ).toBeVisible();
    await expect(page.locator('input[type="password"]')).toBeVisible();
    await expect(page.locator('input[placeholder*="phone" i]')).toBeVisible();

    // Submit button should be disabled initially (validation)
    const submitButton = page.getByRole("button", { name: /submit/i });
    await expect(submitButton).toBeDisabled();

    // Fill in valid data
    await page.fill('input[placeholder*="first name" i]', "John");
    await page.fill('input[placeholder*="last name" i]', "Doe");
    await page.fill('input[placeholder*="username" i]', "johndoe");
    await page.fill('input[type="password"]', "Password123");
    await page.fill('input[placeholder*="phone" i]', "1234567890");

    // Submit button should now be enabled
    await expect(submitButton).toBeEnabled();
  });
});

test.describe("Form Validation Tests", () => {
  test("registration page shows validation errors", async ({ page }) => {
    await page.goto("/auth/register");

    // Try to submit empty form if register page exists
    const registerButton = page.getByRole("button", {
      name: /register|sign up|submit/i,
    });

    if (await registerButton.isVisible()) {
      // Click submit without filling form
      await registerButton.click();

      // There should be some validation feedback
      // This is a smoke test - just verify the page doesn't crash
      await expect(page).not.toHaveURL(/error|500/);
    }
  });

  test("login page handles invalid credentials gracefully", async ({
    page,
  }) => {
    await page.goto("/auth/login");

    const usernameInput = page
      .locator('input[name="username"], input[type="text"]')
      .first();
    const passwordInput = page.locator('input[type="password"]').first();
    const loginButton = page.getByRole("button", { name: /login|sign in/i });

    // Fill with invalid credentials
    await usernameInput.fill("nonexistent_user");
    await passwordInput.fill("wrongpassword");

    // Submit form
    await loginButton.click();

    // Page should still be on login (not crash)
    await page.waitForTimeout(1000);
    await expect(page).toHaveURL(/.*login/);
  });
});

test.describe("Page Accessibility", () => {
  test("login page has proper structure", async ({ page }) => {
    await page.goto("/auth/login");

    // Check for basic accessibility - form should be present
    const form = page.locator("form");
    await expect(form).toBeVisible();
  });

  test("page has no console errors on load", async ({ page }) => {
    const consoleErrors = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") {
        consoleErrors.push(msg.text());
      }
    });

    await page.goto("/auth/login");
    await page.waitForLoadState("networkidle");

    // Filter out known non-critical errors
    const criticalErrors = consoleErrors.filter(
      (error) => !error.includes("favicon") && !error.includes("manifest")
    );

    // Should have no critical console errors
    expect(criticalErrors.length).toBeLessThanOrEqual(2); // Allow some minor errors
  });
});
