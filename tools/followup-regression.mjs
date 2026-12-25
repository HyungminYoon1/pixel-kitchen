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
  async F09(page) {
    const click = s => page.locator(s).click();
    await click("#sample");
    await click("#preset-save");
    await click("#add");
    await click("#preset-save");
    const options = page.locator("#saved-presets option");
    await click("#preset-delete");
    assert.equal(await options.count(),2, "wait for confirmation");
    const dialog = page.getByRole("dialog");
    assert.match(await dialog.innerText(), /프리셋 2/);
    await dialog.getByText("취소").click();
    assert.equal(await options.count(),2);
    await click("#preset-delete");
    const other = await page.context().newPage();
    await other.goto(page.url());
    await other.locator("#sample").click();
    await other.locator("#preset-save").click();
    await dialog.getByText("선택 삭제").click();
    assert.equal(await options.count(),3,"stop if another tab changed the list");
    await page.locator("#saved-presets").selectOption("2");
    await click("#preset-delete");
    await dialog.getByText("선택 삭제").click();
    await page.reload();
    assert.deepEqual(await options.evaluateAll(xs=>xs.map(x=>x.value)),["1","3"]);
  },
  async F10(page) {
    await page.locator("#sample").click();
    const names=["항등","샤프닝","박스 평균","가우시안 3×3"];
    for (const name of names){
      await page.getByRole("button",{name,exact:true}).click();
      await page.locator("#preset-save").click();
    }
    await page.locator("#bias").fill("7");
    await page.locator("#preset-save").click();
    await page.reload();
    await page.locator("#sample").click();
    const labels=await page.locator("#saved-presets option").allTextContents();
    for (const [i,name] of [...names,"직접 커널"].entries()){
      assert.ok(labels[i].endsWith(name),labels[i]);
      await page.locator("#saved-presets").selectOption(String(i+1));
      await page.locator("#preset-load").click();
      assert.ok((await page.locator("#editor-title").innerText()).endsWith(name));
    }
    assert.equal(await page.locator("#bias").inputValue(),"7");
  },
  async G07(page) {
    const bias = page.locator("#bias"), stages = page.locator("#stage-list button");
    await page.locator("#sample").click();
    await page.locator("#reset-pipeline").click();
    await bias.fill("37");
    await stages.first().click();
    assert.equal(await bias.inputValue(), "37");
    await page.locator("#add-kind").selectOption("kernel");
    await page.locator("#add").click();
    await stages.first().click();
    await bias.fill("82");
    await stages.nth(1).click();
    await stages.first().click();
    assert.equal(await bias.inputValue(), "82");
    await bias.fill("");
    await stages.nth(1).click();
    assert.equal(await stages.first().getAttribute("aria-pressed"), "true");
    assert.equal(await bias.inputValue(), "");
    assert.ok(await bias.evaluate(el=>el===document.activeElement));
  },
};
