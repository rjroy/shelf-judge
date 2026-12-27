import { expect, test } from "@playwright/test";
import type { PersonalAxis } from "@shelf-judge/shared";

test("+ New Axis reveals the creation form from a scrolled axis list", async ({ page }) => {
  const axes: PersonalAxis[] = Array.from({ length: 20 }, (_, index) => ({
    id: `axis-${index}`,
    source: "personal",
    enabled: true,
    name: `Personal axis ${index + 1}`,
    description: null,
    weight: 10,
    createdAt: "2026-01-01T00:00:00Z",
    updatedAt: "2026-01-01T00:00:00Z",
  }));
  await page.route("**/api/daemon/axes", (route) => route.fulfill({ json: axes }));
  await page.route("**/api/daemon/games", (route) => route.fulfill({ json: [] }));
  await page.route("**/api/daemon/axes/derived-fields", (route) =>
    route.fulfill({ json: { version: 1, fields: [] } }),
  );

  await page.goto("/axes");

  const newAxis = page.getByRole("button", { name: "+ New Axis" });
  const name = page.getByPlaceholder("Axis name");
  await newAxis.click();
  await expect(name).toBeInViewport();
  await page.getByRole("button", { name: "Cancel", exact: true }).click();
  await expect(name).toBeHidden();

  const lastAxis = page.getByText("Personal axis 20", { exact: true });
  await lastAxis.scrollIntoViewIfNeeded();
  await expect(lastAxis).toBeInViewport();
  await newAxis.click();

  await expect(name).toBeInViewport();
});
