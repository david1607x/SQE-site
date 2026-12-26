/* Tests of the home page, and of the one deck it shares with every lesson. Run: node --test tools/test_home.js
   To run some of them: ONLY="limit|edit" node --test tools/test_home.js */
const test = require("node:test");
const assert = require("node:assert");
const path = require("node:path");
const { chromium, devices } = require("playwright");
const SITE = "file://" + path.join(__dirname, "..", "prototype") + "/";
const DAY = 864e5, NOW = Date.parse("2027-01-05T10:00:00Z");
const L1 = "flk2-client-account", L2 = "flk2-money-coming-in", L4 = "flk2-ledger", L5 = "flk2-bills-and-vat";

/* A finished lesson, and a deck of cards that are due. */
const finished = (more = {}) => ({ g: 1, far: 9999, started: true, solved: [true, true, true, true, true], first: [true, true, true, true], tries: [1, 1, 1, 1], mid: [true, true, true], misses: {}, hard: {}, wrong: {}, ...more });
const deck = (n, state = "review", late = 1) => Object.fromEntries(["q1", "q2", "q3", "q4", ...Array.from({ length: 9 }, (_, i) => "core" + (i + 1))].slice(0, n).map((id, i) => [id, { state, due: NOW - late * DAY + i, ivl: 3, ease: 2.5 }]));

test("the home page", { concurrency: 4 }, async (t) => {
  const browser = await chromium.launch(), jobs = [], only = process.env.ONLY && new RegExp(process.env.ONLY);
  const add = (name, fn) => { if (!only || only.test(name)) jobs.push(t.test(name, { timeout: 60000 }, fn)); };
  async function open(saved = {}, o = {}) {
    const page = await (await browser.newContext(o.device || { viewport: { width: 1180, height: 820 } })).newPage();
    page.errors = [];
    page.on("pageerror", (e) => page.errors.push(e.message));
    await page.route(/fonts\./, (r) => r.abort());
    await page.clock.install({ time: new Date(o.now || NOW) });
    await page.addInitScript((s) => { if (localStorage.getItem("once")) return; localStorage.setItem("once", "1"); for (const k in s) localStorage.setItem(k, typeof s[k] === "string" ? s[k] : JSON.stringify(s[k])); }, saved);
    await page.goto(SITE + (o.page || "index.html"), { waitUntil: "domcontentloaded" });
    return page;
  }
  const read = (page, key) => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), key);
  const answer = async (page, g) => { while (await page.locator("#rv-show:visible").count()) await page.click("#rv-show"); await page.click(`#rv-grades button >> nth=${g}`); };
  const both = (n) => ({ [L1 + "-progress"]: finished(), [L1 + "-deck"]: deck(n), [L4 + "-progress"]: finished(), [L4 + "-deck"]: deck(n) });

  add("a new person is sent to the first lesson, and nothing about cards is in the way", async () => {
    const page = await open();
    assert.match(await page.innerText("#hm-head"), /short story/);
    assert.equal(await page.getAttribute("#hm-lesson", "href"), L1 + ".html");
    for (const id of ["#hm-go", "#hm-deck", "#hm-set", "#hm-again"]) assert.equal(await page.locator(id).isVisible(), false, id);
    assert.equal(await page.locator("#hm-lessons li").count(), 5);
    assert.deepEqual(page.errors, []);
  });

  add("a lesson that's been started is the one to carry on with", async () => {
    const page = await open({ [L2 + "-progress"]: finished({ solved: [true, false, false, false, false] }) });
    assert.equal(await page.innerText("#hm-lesson"), "Carry on with Money Coming In");
    assert.match(await page.innerText("#hm-lessons li.next"), /You've done 1 of 4 parts/);
  });

  add("one session mixes the lessons, keeps to the minutes chosen, and saves to each lesson's own deck", async () => {
    const page = await open({ ...both(13), "sqe-study": { minutes: 5, off: [], days: {} } });
    assert.equal(await page.innerText("#hm-head"), "About 5 minutes of cards");
    await page.click("#hm-go");
    const from = [];
    while (await page.locator("#st-review").isVisible()) { from.push((await page.innerText(".fc .tag")).match(/lesson (\d)/)[1]); await page.clock.runFor(3000); await answer(page, 3); }
    assert.equal(from.length, 15, "five minutes at 20 seconds a card, although 26 are due");
    assert.ok(from.every((x, i) => !i || x !== from[i - 1]), "two cards from one lesson never come together: " + from.join(""));
    const a = await read(page, L1 + "-deck"), b = await read(page, L4 + "-deck");
    assert.equal([a, b].flatMap(Object.values).filter((m) => m.state === "review" && m.due > NOW + DAY).length, 15);
    assert.equal(Object.keys(a).some((k) => k.includes("/")), false, "the names cards are saved under haven't changed");
    const day = (await read(page, "sqe-study")).days["2027-01-05"];
    assert.equal(day.cards, 15);
    assert.ok(day.seconds >= 45 && day.seconds < 75, "three seconds each, and a little for the test itself: " + day.seconds);
    assert.deepEqual(page.errors, []);
  });

  add("the daily limit: once it's used up the lesson comes first, and more cards are only offered", async () => {
    const page = await open({ ...both(13), "sqe-study": { minutes: 10, off: [], days: { "2027-01-05": { cards: 30, seconds: 590 } } } });
    assert.equal(await page.innerText("#hm-head"), "That's your cards for today");
    assert.equal(await page.innerText("#hm-go"), "Do 5 more minutes");
    assert.equal(await page.locator("#hm-lesson").isVisible(), true);
    await page.click("#hm-go");
    assert.equal(await page.locator("#st-review").isVisible(), true);
  });

  add("after a gap it welcomes them back, and doesn't say how many are waiting", async () => {
    const page = await open({ ...both(13), "sqe-study": { minutes: 10, off: [], days: { "2026-12-20": { cards: 30, seconds: 600 } } } });
    assert.equal(await page.innerText("#hm-head"), "Welcome back");
    assert.doesNotMatch(await page.innerText(".today"), /\b26\b|overdue|late/);
  });

  add("a day off is respected, and saved", async () => {
    const page = await open(both(13));
    assert.match(await page.innerText("#hm-head"), /minutes of cards/);
    await page.click('#hm-off button:text-is("Tue")');
    assert.equal(await page.innerText("#hm-head"), "It's your day off");
    assert.deepEqual((await read(page, "sqe-study")).off, [2]);
    await page.selectOption("#hm-min", "20");
    assert.equal((await read(page, "sqe-study")).minutes, 20);
  });

  add("a point they got wrong links to that part of its lesson, ready to try again", async () => {
    const page = await open({ [L1 + "-progress"]: finished({ first: [true, true, false, true], misses: { q3: 1 }, wrong: { "q3-0": ["client"] } }), [L1 + "-deck"]: deck(4) });
    assert.equal(await page.locator("#hm-points li").count(), 1);
    await page.click("#hm-points a");
    await page.waitForFunction(() => window.__vid);
    assert.match(page.url(), /flk2-client-account\.html#try-\d$/);
    assert.equal(await page.evaluate(() => chAt(V.g)), 2);
    assert.equal(await page.evaluate(() => !!REDO && !V.playing), true, "it waits for them to press play");
    await page.click("#home");
    await page.waitForSelector("#hm-head");
  });

  add("a question with five answers says why, and a wrong answer brings it back", async () => {
    const page = await open({ [L5 + "-progress"]: finished(), [L5 + "-deck"]: { ...Object.fromEntries(Object.keys(deck(13)).concat("core10", "case1", "case2", "exam2").map((id) => [id, { state: "review", due: NOW + 9 * DAY, ivl: 9 }])), exam1: { state: "new", due: 1 } } }, { device: { ...devices["iPhone 13"], defaultBrowserType: undefined } });
    const mine = async () => (await read(page, L5 + "-deck")).exam1;
    await page.click("#hm-go");
    assert.equal(await page.locator(".five button").count(), 5);
    assert.equal(await page.locator("#rv-show").isVisible(), false, "there's nothing to show until they choose");
    await page.keyboard.press("Space");
    assert.equal(await page.locator(".fwhy").count(), 0, "a stray key doesn't give the answer away");
    await page.keyboard.press("b");
    assert.equal(await page.innerText(".fwhy b"), "Not quite. It's C.");
    assert.match(await page.innerText(".fwhy"), /B: That's the new fee on its own.*\n+C: The fee is £1,200 now/);
    assert.deepEqual([await page.innerText(".five .wrong b"), await page.innerText(".five .right b"), await page.locator(".five button:enabled").count()], ["B", "C", 0]);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, "it fits a phone");
    await page.click('.fwhy button:text-is("Next card")');
    const wait = Math.round(((await mine()).due - NOW) / DAY);
    assert.equal(wait, 1, "it comes back tomorrow, when they can't just remember the letter");
    await page.clock.setFixedTime(new Date(NOW + 1.2 * DAY));
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.click("#hm-go");
    await page.click(".five button >> nth=2");
    assert.equal(await page.innerText(".fwhy b"), "That's right.");
    assert.equal(await page.locator(".fwhy p").count(), 1, "only the answer they gave is explained");
    await page.click('.fwhy button:text-is("Next card")');
    assert.equal(Math.round(((await mine()).due - NOW) / DAY), 8, "and then in a week");
    assert.deepEqual(page.errors, []);
  });

  add("a card can be found, reworded, deleted and put back", async () => {
    const page = await open(both(13));
    await page.fill("#hm-find", "executor");
    const n = await page.locator("#hm-cards .row").count();
    assert.ok(n > 0 && n < 6, "found " + n);
    await page.click("#hm-cards .row >> nth=0");
    await page.click('.open button:text-is("Edit")');
    await page.fill("#rv-back", "The executor, in my own words.");
    await page.click("#rv-save");
    assert.equal(await page.innerText(".open p"), "The executor, in my own words.");
    assert.ok(Object.values(await read(page, L1 + "-deck")).some((m) => m.back === "The executor, in my own words."));
    await page.click('.open button:text-is("Delete")');
    assert.equal(await page.locator("#hm-cards .row").count(), n - 1);
    await page.click("#cd-binned");
    await page.click("#cd-old button");
    assert.equal(await page.locator("#hm-cards .row").count(), n);
  });

  add("editing a card and cancelling leaves the next session working", async () => {
    const page = await open(both(4));
    await page.click("#hm-cards summary >> nth=0");
    await page.click("#hm-cards .row >> nth=0");
    await page.click('.open button:text-is("Edit")');
    await page.click("#rv-cancel");
    await page.click("#hm-go");
    await answer(page, 2);
    assert.equal(await page.locator("#rv-foot").isVisible(), true);
    assert.deepEqual(page.errors, []);
  });

  add("cards done on another page aren't undone here", async () => {
    const page = await open(both(4));
    await page.evaluate(([k, due]) => { const d = JSON.parse(localStorage.getItem(k)); d.q2 = { state: "review", due, ivl: 9, ease: 2.5 }; d.core7 = { state: "new", due: 1 }; localStorage.setItem(k, JSON.stringify(d)); }, [L1 + "-deck", NOW + 9 * DAY]);
    await page.click("#hm-go");
    await answer(page, 3);
    const d = await read(page, L1 + "-deck");
    assert.equal(d.q2.ivl, 9);
    assert.ok(d.core7);
  });

  add("a finished lesson's new cards join the deck, and the cards from before keep their dates", async () => {
    const page = await open({ [L1 + "-progress"]: finished({ first: [false, true, true, true], misses: { q1: 1 } }), [L1 + "-deck"]: { q1: { state: "review", due: NOW + 5 * DAY, ivl: 5 } } });
    const d = await read(page, L1 + "-deck");
    assert.equal(d.q1.due, NOW + 5 * DAY);
    assert.ok(d.core1 && d.q4, "the rest have joined");
    assert.equal(Object.keys(d).some((k) => k.startsWith("extra")), true, "with an extra card for the point they got wrong");
    assert.equal((await page.innerText("#hm-lessons li >> nth=0")).includes("Finished"), true);
    assert.equal(await read(page, L4 + "-deck"), null, "a lesson nobody has finished adds nothing");
  });

  add("damaged cards are mended, and a page that can't save says so", async () => {
    const page = await open({ [L1 + "-progress"]: finished(), [L1 + "-deck"]: '{"q1":7,"q2":{"state":"review","due":1,"ivl":3}}', [L4 + "-deck"]: "{broken" });
    assert.equal(await page.locator("#p-lost").isVisible(), true);
    assert.equal((await read(page, L1 + "-deck")).q1.state, "new");
    assert.equal(await page.evaluate((k) => localStorage.getItem(k), L4 + "-deck-damaged"), "{broken");
    await page.evaluate(() => { Storage.prototype.setItem = () => { throw new Error("full"); }; });
    await page.click('#hm-off button:text-is("Mon")');
    assert.equal(await page.locator("#p-unsaved").isVisible(), true);
  });

  add("it fits a phone and a tablet, and every button is big enough to press", async () => {
    for (const name of ["iPhone 13", "iPad (gen 7)", "iPad (gen 7) landscape"]) {
      const page = await open({ ...both(13), [L1 + "-progress"]: finished({ misses: { q3: 1 } }) }, { device: { ...devices[name], defaultBrowserType: undefined } });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, name);
      const small = await page.evaluate(() => [...document.querySelectorAll("button,a.btn,a.psmall")].filter((b) => b.offsetParent && b.getBoundingClientRect().height < 36).map((b) => b.textContent));
      assert.deepEqual(small, [], name);
    }
  });

  await Promise.all(jobs);
  await browser.close();
});
