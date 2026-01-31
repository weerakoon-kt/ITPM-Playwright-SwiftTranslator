import { test, expect } from "@playwright/test";
import fs from "fs";

const cases = JSON.parse(fs.readFileSync("data/testcases.json", "utf-8"));

test.describe("SwiftTranslator Singlish->Sinhala", () => {
  for (const tc of cases) {
    test(`${tc.id} - ${tc.name}`, async ({ page }) => {
      await page.goto("https://www.swifttranslator.com/", { waitUntil: "domcontentloaded" });

      // Use placeholder to reliably find input textbox
      const input = page.getByPlaceholder("Input Your Singlish Text Here.");
      // Output is a text element following the "Sinhala" label
      const output = page.locator('xpath=(//*[normalize-space()="Sinhala"])[last()]/following-sibling::*[1]');

      await input.fill("");
      await input.fill(tc.input);

      // Wait until output text becomes non-empty
      await expect(output).toHaveText(/[\S]/, { timeout: 15000 });

      const actual = (await output.textContent()) || "";

      console.log(tc.id, "Actual Output:", actual);

      if (tc.type === "positive") {
        expect(actual).toContain(tc.expectedContains);
      } else {
        // negative: should not generate Sinhala letters
        expect(actual).not.toMatch(/[\u0D80-\u0DFF]/);
      }
    });
  }
});
