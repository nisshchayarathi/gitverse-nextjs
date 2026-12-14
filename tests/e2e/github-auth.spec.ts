import { expect, test } from "@playwright/test";

const email = process.env.MOCKATOO_TEST_EMAIL;
const password = process.env.MOCKATOO_TEST_PASSWORD;

test("GitHub sign-in reaches Mockatoo without credentials", async ({
  page,
}) => {
  await page.goto("/login");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: "Sign in with GitHub" }).click();
  await page.waitForURL(/app\.mockatoo\.globalunderdog\.com/, {
    timeout: 30000,
  });
  await expect(page.locator("#email")).toBeVisible();
});

test("GitHub sign-in completes with Mockatoo credentials", async ({ page }) => {
  test.skip(
    !email || !password,
    "MOCKATOO_TEST_EMAIL and MOCKATOO_TEST_PASSWORD are not set",
  );

  page.on("response", (response) => {
    if (
      response.request().method() === "POST" &&
      response.url().includes("mockatoo")
    ) {
      console.log(`Mockatoo POST ${response.status()} ${response.url()}`);
    }
  });
  await page.goto("/login");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: "Sign in with GitHub" }).click();
  await page.waitForURL(/app\.mockatoo\.globalunderdog\.com/);
  await page.locator("#email").fill(email as string);
  await page.locator("#password").fill(password as string);
  await page.getByRole("button", { name: "Log in with password" }).click();
  const authorize = page.getByRole("button", { name: "Authorize" });
  try {
    await authorize.waitFor({ state: "visible", timeout: 5000 });
    await authorize.click();
  } catch {
    // Mockatoo skips consent for an already-authorized OAuth app.
  }
  await page.waitForURL(/\/dashboard/, { timeout: 30000 });
});
