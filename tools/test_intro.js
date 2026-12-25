/* Plays the introduction in a real browser and checks that it behaves.

   Usage: node --test tools/test_intro.js
   Needs Node and Playwright with Chromium. The tests run side by side and take about a minute.
   They cannot check Safari on an iPad: try that by hand. */
const { test, before, after } = require("node:test");
const assert = require("node:assert");
const path = require("node:path");
function find(name) {
  try { return require(name); } catch (e) {
    return require(path.join(require("node:child_process").execSync("npm root -g").toString().trim(), name));
  }
}
const { chromium, devices } = find("playwright");
const PAGE = "file://" + path.join(__dirname, "..", "prototype", "intro.html");
let browser;
before(async () => { browser = await chromium.launch(); });
after(async () => { await browser.close(); });

/* Open the film. heard lists each recording as it starts to play. */
async function open(o = {}) {
  const page = await (await browser.newContext(o.device || { viewport: { width: 1180, height: 820 } })).newPage();
  page.errors = [];
  page.on("pageerror", (e) => page.errors.push(e.message));
  await page.addInitScript((block) => {
    window.heard = [];
    const Real = window.Audio;
    window.Audio = function () {
      const a = new Real(), go = a.play.bind(a);
      a.play = () => window.block ? Promise.reject(new DOMException("blocked", "NotAllowedError")) : go();
      a.addEventListener("playing", () => {
        const n = a.src.split("/").pop().replace(".mp3", "");
        if (window.heard[window.heard.length - 1] !== n) window.heard.push(n);
      });
      return a;
    };
    window.block = block;
  }, !!o.block);
  await page.goto(PAGE, { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => window.__vid);
  return page;
}
const at = (page) => page.evaluate(() => __vid.at());
const starts = (page) => page.evaluate(() => __vid.starts);

test("introduction", { concurrency: true }, async (t) => {
  const jobs = [], add = (name, f) => jobs.push(t.test(name, f));

  [0, 1, 2].forEach((i) => add(`part ${i + 1} plays through, with every line spoken in order`, async () => {
    const page = await open();
    const lines = await page.evaluate((i) => __vid.caps[i].length, i);
    await page.selectOption("#p-speed", "2");
    await page.click(`#chapters li:nth-child(${i + 1}) button`);
    if (i < 2) await page.waitForFunction((i) => __vid.at() > __vid.starts[i + 1], i, { timeout: 90000 });
    else await page.waitForSelector("#end:not([hidden])", { timeout: 90000 });
    const heard = (await page.evaluate(() => heard)).filter((n) => n.startsWith(`c${i + 1}-`));
    assert.deepStrictEqual(heard, Array.from({ length: lines }, (_, k) => `c${i + 1}-${k + 1}`));
    assert.deepStrictEqual(page.errors, []);
  }));

  add("any part can be skipped, and so can the whole film", async () => {
    const page = await open(), s = await starts(page);
    await page.click("#p-play");
    await page.waitForFunction(() => heard.includes("c1-1"));
    await page.click("#p-skip");
    assert.ok(await at(page) >= s[1]);
    await page.waitForFunction(() => heard.includes("c2-1"));
    await page.click("#p-skip");
    assert.ok(await at(page) >= s[2]);
    assert.strictEqual(await page.innerText("#p-skip"), "Skip to the end");
    await page.click("#p-skip");
    assert.ok(await page.isVisible("#end"));
    assert.ok(await page.isHidden("#p-skip"), "nothing left to skip");
    const t0 = await at(page);
    await page.waitForTimeout(400);
    assert.strictEqual(await at(page), t0, "it stops at the end");
    for (const id of ["#p-out", "#p-go"]) assert.strictEqual(await page.getAttribute(id, "href"), "flk2-client-account.html");
    await page.click("#p-again");
    assert.ok(await page.isHidden("#end"));
    await page.waitForFunction(() => __vid.at() > 0.5 && __vid.at() < 5);
    assert.deepStrictEqual(page.errors, []);
  });

  add("the bar moves the film, and the voice moves with it", async () => {
    const page = await open(), box = await page.locator("#p-bar").boundingBox();
    await page.click("#p-play");
    await page.waitForFunction(() => heard.length > 0);
    await page.mouse.click(box.x + box.width * 0.5, box.y + box.height / 2);
    await page.waitForTimeout(1200);
    const r = await page.evaluate(() => {
      const g = __vid.at(), i = __vid.starts.filter((s) => s <= g).length - 1, lt = g - __vid.starts[i];
      return { share: g / __vid.total, want: `c${i + 1}-${__vid.caps[i].findIndex((c) => lt >= c[0] && lt <= c[1]) + 1}`, last: heard[heard.length - 1] };
    });
    assert.ok(Math.abs(r.share - 0.5) < 0.06, `halfway, not ${r.share}`);
    assert.strictEqual(r.last, r.want);
  });

  add("there is time to remember the code before it is shown", async () => {
    const page = await open();
    const gap = await page.evaluate(() => __vid.caps[2][5][0] - __vid.caps[2][4][1]);
    assert.ok(gap >= 4, `only ${gap} seconds`);
  });

  add("blocked sound is explained, and captions still work", async () => {
    const page = await open({ block: true });
    await page.click("#p-play");
    await page.waitForSelector("#p-sound:not([hidden])");
    assert.match(await page.innerText("#p-sound-t"), /blocked the sound/);
    const t0 = await at(page);
    await page.click("#p-quiet");
    await page.waitForFunction((t0) => __vid.at() > t0 + 1, t0);
    assert.strictEqual(await page.innerText("#p-full"), "Captions on");
  });

  add("the transcript has every line", async () => {
    const page = await open();
    await page.click("#p-script");
    const [shown, all] = await page.evaluate(() => [[...document.querySelectorAll("#script button span")].map((e) => e.textContent), __vid.caps.flat().map((c) => c[2])]);
    assert.deepStrictEqual(shown, all);
  });

  add("nothing spills off a phone or an iPad", async () => {
    for (const d of ["iPhone 13", "iPad Pro 11"]) {
      const { defaultBrowserType, ...device } = devices[d];
      const page = await open({ device });
      await page.evaluate(() => { document.getElementById("script").hidden = false; document.getElementById("end").hidden = false; });
      const wide = await page.evaluate(() => {
        const s = document.getElementById("screen").getBoundingClientRect(), e = document.getElementById("end").getBoundingClientRect();
        return { page: document.documentElement.scrollWidth - innerWidth, end: e.top < s.top || e.bottom > s.bottom || e.left < s.left || e.right > s.right };
      });
      assert.ok(wide.page <= 0, `${d}: ${wide.page} too wide`);
      assert.ok(!wide.end, `${d}: the end panel does not fit in the picture`);
    }
  });

  add("every line has a finished picture behind it", async () => {
    const page = await open();
    const bare = await page.evaluate(async () => {
      await document.fonts.ready;
      const out = [], cv = document.createElement("canvas"), cx = cv.getContext("2d");
      cv.width = 64; cv.height = 36;
      for (let i = 0; i < __vid.caps.length; i++) for (let k = 0; k < __vid.caps[i].length; k++) for (const f of [0.02, 0.5, 0.98]) {
        const c = __vid.caps[i][k], im = new Image();
        im.src = __vid.frame(__vid.starts[i] + c[0] + (c[1] - c[0]) * f, false);
        await im.decode();
        cx.clearRect(0, 0, 64, 36); cx.drawImage(im, 0, 0, 64, 36);
        const d = cx.getImageData(0, 0, 64, 30).data;
        let holes = 0;
        for (let p = 3; p < d.length; p += 4) if (d[p] < 250) holes++;
        if (holes) out.push(`c${i + 1}-${k + 1}: ${holes} empty spots`);
      }
      return out;
    });
    assert.deepStrictEqual(bare, []);
    assert.deepStrictEqual(page.errors, []);
  });

  await Promise.all(jobs);
});
