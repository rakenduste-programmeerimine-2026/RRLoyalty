// The Gustavi teekond page from the client's final prototype (#101): choosing a
// prize stop on the rail and taking the 5 € gift card in the stop panel.
//
// The flows share one demo member, and prize.e2e.ts has already chosen at 100
// and 200 by now, so this one takes the next prize stop the member hasn't reached.

import { expect, test } from "@playwright/test";
import { buyUpTo, lapPoints } from "./demo";

const PRIZE_STOPS = [100, 200, 300, 400];

test("on Gustavi teekond the member picks a prize stop on the rail and takes the gift card", async ({ page }) => {
  const points = await lapPoints(page);
  const stop = PRIZE_STOPS.find((at) => at > points);
  if (!stop) throw new Error(`No prize stop is left above ${points} points on this lap.`);
  await buyUpTo(page, stop);

  await page.goto("/konto/gustavi-rada");
  await expect(page.getByRole("heading", { name: "Sinu teekond" })).toBeVisible();

  // The stops are buttons named like "300 p Kinkekaart või annetus ✓ Avatud".
  await page.getByRole("button", { name: new RegExp(`^${stop} p\\b`) }).click();
  const panel = page.locator(".stop-detail");
  await expect(panel.getByRole("heading", { name: "5 € kinkekaart või 5 € annetus" })).toBeVisible();
  await expect(panel.getByText("Avatud", { exact: true })).toBeVisible();

  await panel.getByLabel(/5 € kinkekaart/).check();
  await panel.getByRole("button", { name: "Kinnita valik" }).click();

  await expect(page).toHaveURL(/\/konto\/kinkekaardid\/\d+$/);
  await expect(page.getByRole("heading", { name: "5 € kinkekaart on sinu!" })).toBeVisible();
});
