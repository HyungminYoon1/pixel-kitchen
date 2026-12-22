// Run each check with a fresh Playwright page at the app root.
import assert from "node:assert/strict";

export const checks = {
  async R05(page) {
    await page.locator("#sample").click();
    await page.locator("#preset-save").click();
    const erase = page.locator("#preset-erase");
    await erase.click();
    const dialog = page.locator("dialog[open]");
    assert.ok(await dialog.isVisible(), "전체 삭제 확인");
    assert.equal(await dialog.locator("button:focus").innerText(), "취소");
    await page.keyboard.press("Escape");
    await page.reload();
    await page.locator("#sample").click();
    assert.match(await page.locator("#preset-status").innerText(), /1 \/ 8/);
    await erase.click();
    await dialog.getByRole("button", { name: "전체 삭제" }).click();
    assert.ok(await erase.isDisabled(), "삭제할 항목이 남지 않음");
  },
  async R11(page) {
    await page.addInitScript(() => {
      Object.defineProperty(window, "localStorage", {
        get() { throw new DOMException("Storage disabled", "SecurityError"); }
      });
    });
    await page.reload();
    const note = page.locator("#preset-status");
    assert.ok(await note.isVisible());
    const message = await note.innerText();
    assert.match(message, /이 탭|이번 탭|저장.*(차단|불가|없습니다|못)/);
    assert.doesNotMatch(message, /전체 삭제/);
  },
  async R16(page) {
    const links = page.locator('a[href="https://hyungminyoon1.github.io/web-lab/"]');
    assert.ok(await links.count() > 0);
    for (const link of await links.all()) {
      assert.equal(await link.getAttribute("target"), "_blank");
      assert.match(await link.getAttribute("rel"), /noopener/);
      assert.match(await link.getAttribute("aria-label"), /새 탭/);
    }
    const popup = page.waitForEvent("popup");
    await links.first().click();
    const gallery = await popup;
    await gallery.waitForURL("https://hyungminyoon1.github.io/web-lab/");
    assert.ok(await gallery.locator("#catalog-search").isVisible());
    assert.equal(await gallery.evaluate(() => window.opener), null);
    await gallery.close();
  },
};
