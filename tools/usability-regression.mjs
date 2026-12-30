// Run each check on a freshly loaded app in an isolated Playwright context.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

export const checks = {
  async U07(page) {
    await page.click("#sample");
    const center = page.locator("#kernel input").nth(4);
    const identity = page.getByRole("button", {name:"항등",exact:true});
    await center.fill("7.4");
    await page.fill("#bias","23");
    page.once("dialog", d => d.dismiss());
    await identity.click();
    assert.equal(await center.inputValue(),"7.4");
    assert.equal(await page.inputValue("#bias"),"23");
    page.once("dialog", d => d.accept());
    await identity.click();
    assert.equal(await center.inputValue(),"1");
    assert.equal(await page.inputValue("#bias"),"0");
  },
  async U05(page) {
    const other = await page.context().newPage();
    try {
      await other.goto(page.url());
      const tabs = [page, other];
      for (const tab of tabs) await tab.click("#sample");
      await other.selectOption("#add-kind", "threshold");
      await other.click("#add");
      for (const tab of tabs) await tab.focus("#preset-save");
      await Promise.all(tabs.map(tab => tab.keyboard.press("Enter")));
      await page.locator("#saved-presets option").nth(1).waitFor({state:"attached",timeout:3500});
      await page.reload();
      await page.click("#sample");
      const labels = await page.locator("#saved-presets option").allTextContents();
      assert.equal(labels.length, 2);
      assert.equal(labels.filter(text => text.includes("문턱값")).length, 1);
    } finally { await other.close(); }
  },
  async R09(page) {
    await page.click("#sample");
    await page.click("#preset-save");
    await page.locator("#preset-delete:enabled").waitFor();
    const trigger = page.locator("#preset-delete");
    for (const escape of [true,false]) {
      // Touch activation on WebKit can leave focus on the previous control.
      await trigger.evaluate(el => { document.activeElement.blur(); el.click(); });
      const dialog = page.locator("dialog[open]");
      await dialog.waitFor();
      if (escape) await page.keyboard.press("Escape");
      else await dialog.getByRole("button",{name:"취소",exact:true}).click();
      await dialog.waitFor({state:"detached"});
      assert.equal(await trigger.evaluate(el => document.activeElement === el), true);
      assert.equal(await page.locator("#saved-presets option").count(),1);
    }
  },
  async R04(page) {
    await page.click("#sample");
    await page.click("#preset-save");
    const [file] = await Promise.all([page.waitForEvent("download"), page.click("#recipe-export")]);
    const buffer = await readFile(await file.path());
    const steps = () => page.innerText("#stage-list");
    const initial = await steps();
    const prompts = [];
    let accept = false;
    page.removeAllListeners("dialog");
    page.on("dialog", d => { prompts.push(d.message()); return accept ? d.accept() : d.dismiss(); });
    const chooseFile = async () => {
      await page.setInputFiles("#recipe-file", {name:"filters.json", mimeType:"application/json", buffer});
      await page.waitForFunction(() => !document.querySelector("#recipe-file").value);
    };
    for (const load of [() => page.click("#preset-load"), chooseFile]) {
      await page.selectOption("#add-kind", "threshold");
      await page.click("#add");
      const edited = await steps();
      assert.notEqual(edited, initial);
      accept = false;
      await load();
      assert.equal(await steps(), edited);
      accept = true;
      await load();
      assert.equal(await steps(), initial);
      await load();
    }
    assert.equal(prompts.length, 4);
  },
  async K06(page) {
    await page.selectOption("#mode","lab");
    await page.click("#add");
    await page.fill("#bias","37");
    await page.click("#custom");
    const buffer = await page.screenshot();
    await page.setInputFiles("#image-file", {name:"test.png",mimeType:"image/png",buffer});
    await page.waitForFunction(() => !document.querySelector("#image-file").value);
    assert.equal(await page.inputValue("#bias"),"37");
    assert.ok(await page.isEnabled("#remove"));
    const prompts = [];
    page.removeAllListeners("dialog");
    page.on("dialog", d => { prompts.push(d.message()); return d.dismiss(); });
    await page.click("#sample");
    assert.equal(prompts.length,1);
    assert.equal(await page.inputValue("#bias"),"37");
    page.removeAllListeners("dialog");
    page.on("dialog", d => d.accept());
    await page.click("#sample");
    assert.ok(await page.isDisabled("#remove"));
  },
  async J08(page) {
    const prompts = [];
    page.removeAllListeners("dialog");
    page.on("dialog", d => { prompts.push(d.message()); return d.dismiss(); });
    await page.selectOption("#mode","lab");
    await page.click("#add");
    await page.fill("#bias","37");
    await page.click("#custom");
    await page.selectOption("#mode","challenge");
    assert.equal(prompts.length, 1);
    assert.equal(await page.inputValue("#mode"), "lab");
    assert.equal(await page.inputValue("#bias"), "37");
    assert.ok(await page.isEnabled("#remove"));
    page.removeAllListeners("dialog");
    page.on("dialog", d => d.accept());
    await page.selectOption("#mode","challenge");
    assert.equal(await page.inputValue("#mode"), "challenge");
    assert.ok(await page.isDisabled("#remove"));
  },
  async H05(page) {
    await page.selectOption("#mode", "challenge");
    await page.fill("#seed", "67");
    await page.click("#new-seed");
    for (const invalid of ["", "1000000", "7.5"]) {
      await page.fill("#seed", invalid);
      await page.selectOption("#mode", "lab");
      assert(await page.isHidden("#target"));
      await page.selectOption("#mode", "challenge");
      assert(await page.isVisible("#target"), "Challenge target is still hidden");
      assert(await page.isVisible("#seed"));
      assert.equal(await page.inputValue("#seed"), "67");
      assert(await page.isDisabled("#preset-save"));
    }
  },

  async H10(page) {
    // Sample the rendered control: native mobile backgrounds may override computed CSS.
    for (const id of ["#mode","#level"]) {
      const field = page.locator(id);
      const png = await field.screenshot({scale:"css", animations:"disabled"});
      const contrast = await field.evaluate(async (el, data) => {
        const img = new Image();
        img.src = "data:image/png;base64," + data;
        await img.decode();
        const ctx = document.createElement("canvas").getContext("2d");
        ctx.drawImage(img, 0, 0);
        // Use the most frequent interior color, excluding the arrow and border.
        const pixels = ctx.getImageData(6, 5, Math.min(256, img.width - 34), img.height - 10).data;
        const counts = new Map();
        for (let i = 0; i < pixels.length; i += 4) {
          const key = pixels.subarray(i,i+3).join(",");
          counts.set(key, (counts.get(key) || 0) + 1);
        }
        const bg = [...counts].sort((a,b) => b[1] - a[1])[0][0].split(",");
        const light = rgb => Array.from(rgb).slice(0,3).reduce((sum, n, i) => {
          const x = n / 255;
          return sum + (x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4) * [.2126,.7152,.0722][i];
        }, 0);
        const ink = light(getComputedStyle(el).color.match(/\d+/g));
        const paper = light(bg);
        return (Math.max(ink, paper) + .05) / (Math.min(ink, paper) + .05);
      }, png.toString("base64"));
      assert(contrast >= 4.5, id + " contrast " + contrast.toFixed(2));
    }
  },
  async I10(page) {
    await page.click("#sample");
    await page.click("#reset-pipeline");
    const field = page.locator("#kernel input").first();
    const downloads = [];
    page.on("download", d => downloads.push(d));
    await field.fill("51");
    await page.click("#recipe-export");
    assert.equal(await field.inputValue(), "51");
    assert.equal(await field.getAttribute("aria-invalid"), "true");
    assert(await field.evaluate(el => el === document.activeElement));
    const message = page.locator("#editor-error");
    assert.match(await message.innerText(), /1행 1열.*-16.*16/);
    assert.match(await page.innerText(".saved-recipes"), /1행 1열/);
    await field.fill("4");
    assert.equal(await message.isVisible(), false);
    assert.notEqual(await field.getAttribute("aria-invalid"), "true");
    assert.doesNotMatch(await page.innerText(".saved-recipes"), /1행 1열/);
    const [file] = await Promise.all([page.waitForEvent("download"), page.click("#recipe-export")]);
    const doc = JSON.parse(await readFile(await file.path(), "utf8"));
    assert.equal(doc.stages[0].kernel[0], 4);
    assert.equal(downloads.length, 1);
  },
};
