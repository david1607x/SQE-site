/* What the lesson tests share: opening a lesson in a real browser, and answering its questions.

   const { open, heard, ... } = require("./play_lesson.js")("flk2-ledger"); */
const { before, after } = require("node:test");
const assert = require("node:assert");
const path = require("node:path");
function find(name) {
  try { return require(name); } catch (e) {
    return require(path.join(require("node:child_process").execSync("npm root -g").toString().trim(), name));
  }
}
const { chromium, devices } = find("playwright");

module.exports = (lesson) => {
const PAGE = "file://" + path.join(__dirname, "..", "prototype", lesson + ".html");
const PROGRESS = lesson + "-progress", DECK = lesson + "-deck";
let browser;
before(async () => { browser = await chromium.launch(); });
after(async () => { await browser.close(); });

/* Open the lesson. heard lists each recording as it starts to play. */
async function open(o = {}) {
  const page = await (await browser.newContext(o.device || { viewport: { width: 1280, height: 760 } })).newPage();
  page.errors = [];
  page.on("pageerror", (e) => page.errors.push(e.message));
  await page.addInitScript(() => {
    window.heard = [];
    const Real = window.Audio;
    window.Audio = function () {
      const a = new Real();
      a.addEventListener("playing", () => {
        const n = a.src.split("/").pop().replace(".mp3", "");
        if (window.heard[window.heard.length - 1] !== n) window.heard.push(n);
      });
      return a;
    };
  });
  if (o.clock) await page.clock.install({ time: new Date("2027-01-05T10:00:00Z") });
  if (o.init) await page.addInitScript(o.init, o.arg);
  if (o.stuck) await page.route(/fonts\.googleapis/, () => {});
  await page.goto(PAGE, { waitUntil: "domcontentloaded", timeout: 10000 });
  await page.waitForFunction(() => window.__vid);
  if (o.rate) await page.evaluate((r) => window.__vid.rate(r), o.rate);
  return page;
}
const heard = (page) => page.evaluate(() => window.heard.slice());
const saved = (page, key = PROGRESS) => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), key);
const waitHeard = (page, name) => page.waitForFunction((n) => window.heard.includes(n), name, { timeout: 45000 });
/* Click the button with these words, once Alice has finished telling the question. */
const press = async (page, words) => {
  await page.waitForSelector(".chipb:enabled", { timeout: 45000 });
  await page.waitForTimeout(100);
  assert.ok(await page.locator(".facts li:visible").count() >= 2, "the facts are on the screen while the student decides");
  assert.match(await page.innerText(".qtext"), /\?$/, "and so is the question");
  await page.click(`.chipb:enabled:text-is("${words}")`);
};
const amount = async (page, n) => {
  await page.waitForSelector(".amt input:enabled", { timeout: 45000 });
  await page.fill(".amt input", n);
  await page.keyboard.press("Enter");
};
/* The missing word at the end of clip 1. */
const word = async (page, w) => {
  await page.waitForSelector(".blank input:enabled", { timeout: 45000 });
  await page.fill(".blank input", w);
  await page.keyboard.press("Enter");
};
/* Theo's surprise questions: "stop" him or let him "go", then pick a reason. */
const decide = (page, what) => page.click(`.chipb.${what}:enabled`, { timeout: 45000 });
const reason = async (page, n) => {
  await page.waitForSelector(".why .chipb:enabled", { timeout: 45000 });
  await page.click(`.why .chipb >> nth=${n}`);
};
/* What Alice says about an answer is also on the page. */
const written = async (page, n) => {
  await waitHeard(page, "recap-" + n);
  assert.equal(await page.innerText(".verdict"), await page.evaluate((k) => window.__vid.recaps[k - 1], n));
};
function inOrder(all, wanted) {
  let at = 0;
  for (const n of all) if (n === wanted[at]) at++;
  assert.equal(at, wanted.length, `expected ${wanted[at]} next in: ${all.join(" ")}`);
}
/* One of Theo's moments, every way it can go wrong. plan has the recordings: lead tells it, why explains the wrong button, ask asks for the reason,
   and bad is [button, explanation] for each wrong reason. next is where the lesson carries on.
   There are only two buttons, so a wrong one is explained and the lesson moves on. A wrong reason leaves two, so it's asked once more, without a word. */
async function surprise(n, plan, device) {
  const start = async () => { const page = await open({ rate: 4, device }); await page.evaluate((k) => window.__vid.toMid(k), n); return page; };
  const end = async (page, wanted, hard, misses = true) => {
    await waitHeard(page, plan.next);
    const all = await heard(page), p = await saved(page), lines = await page.evaluate(() => window.__vid.recaps);
    inOrder(all, [`recap-${plan.lead}`, ...wanted.map((w) => `recap-${w}`), plan.next]);
    for (const old of ["Have another go.", "Let's work through this one together."]) assert.equal(all.includes("recap-" + (lines.indexOf(old) + 1)), false, "nobody says: " + old);
    assert.deepEqual([p.misses, p.hard, p.mid[n]], [misses ? { ["m" + n]: true } : {}, hard ? { ["m" + n]: 2 } : {}, true]);
    assert.deepEqual(page.errors, []);
  };
  const later = await (async () => { const page = await start(), k = await page.evaluate(() => window.__vid.recaps.indexOf("We'll come back to this one at the end.") + 1); await page.close(); return k; })();
  await Promise.all([
    (async () => {
      const page = await start();
      await decide(page, plan.wrong);
      await written(page, plan.why);
      assert.equal(await page.locator(".chipb:enabled").count(), 0, "it isn't asked again with one button left");
      await end(page, [plan.why, later], true);
    })(),
    plan.bad && (async () => {
      const page = await start(), [[b, why]] = plan.bad;
      await decide(page, plan.ok);
      await reason(page, b);
      const cut = await page.$$eval(".why .chipb", (bs) => bs.some((x) => x.scrollWidth > x.clientWidth || x.scrollHeight > x.clientHeight));
      assert.equal(cut, false, "a reason does not fit on a phone");
      await written(page, why);
      await page.waitForSelector(".why .chipb:enabled", { timeout: 45000 });
      assert.deepEqual(await page.$$eval(".why .chipb", (bs) => bs.map((x) => x.disabled)), [0, 1, 2].map((x) => x === b), "only the one they tried is crossed out");
      await page.waitForTimeout(500);
      const all = await heard(page);
      assert.equal(all[all.length - 1], "recap-" + why, "it opens again without a word");
      await reason(page, plan.good);
      await end(page, [plan.ask, why, plan.right], false);
    })(),
    plan.bad && (async () => {
      const page = await start();
      await decide(page, plan.ok);
      for (const [b, why] of [...plan.bad].reverse()) { await reason(page, b); await written(page, why); }
      await written(page, plan.why);
      assert.equal(await page.locator(".chipb.yes").count(), 1, "the right reason is marked");
      await end(page, [plan.ask, plan.bad[1][1], plan.bad[0][1], plan.why, later], true);
    })(),
    !plan.bad && (async () => { const page = await start(); await decide(page, plan.ok); await end(page, [plan.right], false, false); })(),
  ]);
}
const blockSound = () => {
  const real = HTMLMediaElement.prototype.play;
  window.blocked = true;
  HTMLMediaElement.prototype.play = function () {
    return window.blocked ? Promise.reject(new DOMException("blocked", "NotAllowedError")) : real.call(this);
  };
};
/* Alice's lines and Theo's for every clip, in order. */
const LINES = (page) => page.evaluate(() => window.__vid.caps.flatMap((c, i) => c.map((_, k) => `c${i + 1}-${k + 1}`)));

return { open, heard, saved, waitHeard, press, amount, word, decide, reason, written, surprise, inOrder, blockSound, LINES, PROGRESS, DECK, devices };
};
