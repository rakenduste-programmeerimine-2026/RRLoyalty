// The 100-point flow (#18) with both prize choices: reaching 100 and choosing
// the 5 € gift card, then reaching 200 and choosing the donation.

import { expect, test } from "@playwright/test";
import { buyUpTo } from "./demo";

test.describe.serial("prize stops", () => {
  test("at 100 points the member chooses the gift card and gets a QR code", async ({ page }) => {
    await buyUpTo(page, 100);

    await page.goto("/konto/gustavi-rada/tasu");
    await expect(page.getByRole("heading", { name: "Vali oma 100 punkti tasu" })).toBeVisible();
    await page.getByLabel(/5 € kinkekaart/).check();
    await page.getByRole("button", { name: "Kinnita valik" }).click();

    await expect(page).toHaveURL(/\/konto\/kinkekaardid\/\d+$/);
    await expect(page.getByRole("heading", { name: "5 € kinkekaart on sinu!" })).toBeVisible();
    await expect(page.getByRole("img", { name: /QR-kood: GUSTAV-/ })).toBeVisible();

    // "Lisa walletisse" is simulated, but the card then shows in Wallet-kaart.
    await page.getByRole("button", { name: "Lisa walletisse" }).click();
    await expect(page.getByRole("link", { name: "Vaata walletis" })).toBeVisible();
    await page.goto("/konto/wallet-kaart");
    await expect(page.getByRole("heading", { name: "Kinkekaardid walletis" })).toBeVisible();
    await expect(page.getByRole("img", { name: /QR-kood: GUSTAV-/ }).first()).toBeVisible();

    // The prize is used up: choosing again isn't offered.
    await page.goto("/konto/gustavi-rada/tasu");
    await expect(page.getByRole("heading", { name: "Praegu pole tasu valida" })).toBeVisible();
  });

  test("at 200 points the member donates to the place they pick", async ({ page }) => {
    await buyUpTo(page, 200);

    await page.goto("/konto/gustavi-rada/tasu");
    await expect(page.getByRole("heading", { name: "Vali oma 200 punkti tasu" })).toBeVisible();
    await page.getByLabel(/Anneta 5 €/).check();
    // The 3 places appear once the donation is picked; the first is selected.
    await page.getByLabel(/\[ANNETUSKOHT 2\]/).check();
    await page.getByRole("button", { name: "Kinnita valik" }).click();

    await expect(page).toHaveURL(/\/konto\/gustavi-rada\/annetus\?koht=2$/);
    await expect(page.getByRole("heading", { name: "Aitäh!" })).toBeVisible();
    await expect(page.getByText("Sinu 5 € läheb: [ANNETUSKOHT 2].").filter({ visible: true })).toBeVisible();

    await page.goto("/konto/annetused");
    await expect(page.getByText("Kokku annetatud").filter({ visible: true })).toBeVisible();
    await expect(page.getByText("[ANNETUSKOHT 2]").filter({ visible: true }).first()).toBeVisible();
  });

  test("an unused gift card from a prize stop can still be donated", async ({ page }) => {
    await buyUpTo(page, 300);

    await page.goto("/konto/gustavi-rada/tasu");
    await page.getByLabel(/5 € kinkekaart/).check();
    await page.getByRole("button", { name: "Kinnita valik" }).click();
    await expect(page).toHaveURL(/\/konto\/kinkekaardid\/\d+$/);

    await page.getByRole("button", { name: "Anneta 5 €" }).click();
    await page.getByLabel(/\[ANNETUSKOHT 3\]/).check();
    await page.getByRole("button", { name: "Kinnita annetus" }).click();

    await expect(page).toHaveURL(/\/konto\/gustavi-rada\/annetus\?koht=3$/);
    await expect(page.getByRole("heading", { name: "Aitäh!" })).toBeVisible();
  });
});
