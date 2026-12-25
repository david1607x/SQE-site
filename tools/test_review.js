/* Plays every change in the owner's review copy, answering as it goes. Each one has to stop by itself and be ticked as seen.
   PAGE=ledger node --test tools/test_review.js (ONLY="the last question" plays just the ones that match). */
const assert = require("node:assert/strict"), fs = require("node:fs"), os = require("node:os"), path = require("node:path"), test = require("node:test");
const { execFileSync, execSync } = require("node:child_process");
const { chromium } = require(execSync("npm root -g").toString().trim() + "/playwright");
const NAME = process.env.PAGE || "lesson", only = new RegExp(process.env.ONLY || "");
const list = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "plan", "changes", NAME + ".json"))).groups.flatMap((g) => g.items);

test("the review copy: " + NAME, { concurrency: 4 }, async (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "review-")), file = path.join(dir, "index.html");
  execFileSync("python3", ["-B", path.join(__dirname, "bundle.py"), file, "--review"], { env: { ...process.env, PAGE: NAME } });
  const browser = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
  t.after(async () => { await browser.close(); fs.rmSync(file); fs.rmdirSync(dir); });
  const open = async () => {
    const page = await browser.newPage({ viewport: { width: 1180, height: 820 } });
    page.errors = [];
    page.on("pageerror", (e) => page.errors.push(e.message));
    await page.goto("file://" + file, { waitUntil: "domcontentloaded" });
    await page.evaluate(() => window.__vid.rate(4));
    return page;
  };
  /* press whatever can be answered, trying each choice in turn, until the change has been played */
  const answer = (page, no) => page.evaluate((no) => new Promise((ok, bad) => {
    const from = Date.now(), tried = {}, amounts = [2200, 600, 1500, 1200, 500, 900, 350, 550, 3300, 1000, 650, 450, 250, 300, 600, 400, 700, 800];
    const timer = setInterval(() => {
      if (window.__review.seen()[no]) { clearInterval(timer); ok(); return; }
      if (Date.now() - from > 100000) { clearInterval(timer); bad(new Error("never finished: " + document.querySelector("#qpanel").innerText)); return; }
      const ask = document.querySelector("#qpanel .qtext")?.textContent, inp = document.querySelector("#qpanel input:enabled");
      const left = [...document.querySelectorAll("#qpanel .chipb:enabled")].filter((b) => !(tried[ask] || []).includes(b.textContent));
      if (inp) { const n = (tried[ask] = tried[ask] || []).length; tried[ask].push(n); inp.value = amounts[n % amounts.length]; inp.form.requestSubmit(); }
      else if (left.length) { (tried[ask] = tried[ask] || []).push(left[0].textContent); left[0].click(); }
    }, 60);
  }), no);
  const add = (name, fn) => only.test(name) && jobs.push(t.test(name, fn)), jobs = [];
  list.forEach((x, no) => add(x.title, async () => {
    const page = await open();
    await page.locator("#rv-list li button").nth(no).click();
    await answer(page, no);
    assert.match(await page.locator("#rvb span").innerText(), new RegExp("^Change " + (no + 1) + " of "));
    assert.match(await page.locator("#rv-list li").nth(no).innerText(), /Seen/);
    await page.waitForTimeout(400);
    assert.equal(await page.evaluate(() => window.__vid.playing()), false, "it stops at the end of the change");
    assert.deepEqual(page.errors, []);
    await page.close();
  }));
  add("a whole clip can be played without its questions, and the student's page has none of this", async () => {
    const page = await open();
    await page.click(".rvw label");
    await page.locator(".rvclips button").nth(2).click();
    await page.waitForFunction(() => /Clip 3/.test(document.querySelector("#rvb").innerText) && !window.__vid.playing(), null, { timeout: 90000 });
    assert.equal(await page.isVisible("#qpanel"), false);
    await page.click("#rvb button");
    assert.equal(await page.isVisible("#rvb"), false);
    const lesson = fs.readFileSync(execFileSync("python3", ["-Bc", "from which import PAGE; print(PAGE, end='')"], { cwd: __dirname }).toString(), "utf8");
    assert.doesNotMatch(lesson, /rvw|__review/);
    assert.deepEqual(page.errors, []);
  });
  await Promise.all(jobs);
});
