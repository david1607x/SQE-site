/* Take a picture of every question in a lesson, as it is told, asked and explained, to look at by eye.
   node tools/look.js flk2-ledger ipadl OUTDIR [which]   Devices: desk, ipadl, ipadp, phone, phonel. "which" is a pattern, such as q3 or m1.
   For the clips themselves, window.__vid.frame(seconds) in the page gives any single frame, and sheet(clip, count, columns) a contact sheet. */
const { chromium, devices } = require(require("child_process").execSync("npm root -g").toString().trim() + "/playwright");
const [, , lesson, dev = "ipadl", out = ".", which = ""] = process.argv;
const named = (n) => ({ ...devices[n], defaultBrowserType: undefined, deviceScaleFactor: 1 });
const D = { desk: { viewport: { width: 1366, height: 768 } }, ipadl: named("iPad (gen 7) landscape"), ipadp: named("iPad (gen 7)"), phone: named("iPhone 13"), phonel: named("iPhone 13 landscape") };
(async () => {
  const browser = await chromium.launch(), context = await browser.newContext(D[dev]), jobs = [];
  const run = async (name, fn) => {
    if (!new RegExp(which).test(name)) return;
    const page = await context.newPage();
    page.on("pageerror", (e) => console.log(name, "ERROR", e.message));
    try {
      await page.goto("file://" + require("path").join(__dirname, "..", "prototype", lesson + ".html"), { waitUntil: "domcontentloaded" });
      await page.waitForFunction(() => window.__vid);
      await page.evaluate(() => window.__vid.rate(4));
      await fn(page, (n) => page.screenshot({ path: `${out}/${dev}-${name}${n}.png` }));
    } catch (e) { console.log(name, "FAIL", e.message.split("\n")[0]); }
    await page.close();
  };
  const ready = ".chipb:enabled,.amt input:enabled";
  const play = async (page, shot) => {
    await page.waitForSelector("#qpanel:visible"); await page.waitForTimeout(700); await shot("-told");
    await page.waitForSelector(ready, { timeout: 25000 }); await page.waitForTimeout(700); await shot("-ask");
    if (await page.locator(".chipb:enabled").count()) await page.locator(".chipb:enabled").last().click();
    else { await page.fill(".amt input", "5"); await page.keyboard.press("Enter"); }
    await page.waitForTimeout(700); await shot("-answer");
  };
  for (let i = 0; i < 4; i++) jobs.push(run("q" + (i + 1), async (p, s) => { await p.evaluate((k) => window.__vid.jump(k), i); await play(p, s); }));
  for (let i = 0; i < 4; i++) jobs.push(run("m" + (i + 1), async (p, s) => { if (await p.evaluate((k) => k >= window.__vid.mids.length, i)) return; await p.evaluate((k) => window.__vid.toMid(k), i); await play(p, s); }));
  await Promise.all(jobs);
  await browser.close();
})();
