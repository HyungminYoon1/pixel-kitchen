// Run each check from the app root in a fresh Playwright browser context.
import assert from "node:assert/strict";

export const checks = {
  async N12(page) {
    await page.locator("#sample").click();
    await page.locator("#run").click();
    await page.waitForFunction(() => !document.getElementById("export").disabled);
    await page.locator("#result").focus();
    const current = () => page.locator("#coordinate").textContent();
    const original = await current();
    await page.evaluate(() => {
      window.prevented = [];
      window.addEventListener("keydown", e => {
        if (e.key === "ArrowLeft") window.prevented.push(e.defaultPrevented);
      });
    });
    for (const key of ["Alt","Control","Meta"]) await page.keyboard.press(key + "+ArrowLeft");
    assert.equal(await current(), original);
    await page.keyboard.press("ArrowLeft");
    assert.notEqual(await current(), original);
    assert.deepEqual(await page.evaluate(() => window.prevented), [false,false,false,true]);
  },
  async N16(page) {
    await page.locator("#sample").click();
    await page.locator("#run").click();
    await page.waitForFunction(() => !document.getElementById("export").disabled);
    await page.locator("#reset-pipeline").click();
    await page.getByRole("button",{name:"박스 평균",exact:true}).first().click();
    await page.locator("#preset-save").click();
    await page.locator("#reset-pipeline").click();
    await page.locator("#add-kind").selectOption("threshold");
    await page.locator("#add").click();
    await page.locator("#preset-save").click();
    assert.equal(await page.locator("#saved-presets option").count(), 2);
    assert.match(await page.locator("#saved-presets option:checked").innerText(), /문턱값/);
    await page.locator("#preset-load").click();
    assert.match(await page.locator("#status").textContent(), /적용/);
  },
};
