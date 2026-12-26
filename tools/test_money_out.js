/* Plays the "money going out" lesson in a real browser and checks that it behaves.

   Usage: node --test tools/test_money_out.js
   To run some of them: ONLY="question|phone" node --test tools/test_money_out.js
   Needs Node and Playwright with Chromium. The tests run side by side and take about a minute and a half.
   The player itself is the same code as the other lessons (tools/check.py makes sure of that) and is tested in test_lesson.js.
   They cannot check Safari on an iPad: try that by hand. */
const { test } = require("node:test");
const assert = require("node:assert");
const { open, heard, saved, waitHeard, press, amount, decide, reason, written, inOrder, LINES, PROGRESS, DECK, devices } = require("./play_lesson.js")("flk2-money-going-out");

const CHARITY = "Give it to a charity", KEEP = "Keep it until she asks for it", BACK = "Send it back to her";
const SRA = "Ask the SRA first", FIRM = "Move it to the business account", TRY = "Try the phone and the email", CHARITY90 = "Give the £90 to a charity";
const GYM = "Keep £180, and pay her gym", HERS = "Send £180 back to her", ALL = "Pay the £180 to her gym today";
const phone = { ...devices["iPhone 13"], defaultBrowserType: undefined };
const ipad = { ...devices["iPad (gen 7) landscape"], defaultBrowserType: undefined };
const DAY = 864e5;
/* The next task has been set out and is waiting for an answer. */
const asked = (page, words) => page.waitForFunction((w) => {
  const p = document.querySelector("#qpanel");
  return !p.hidden && p.textContent.includes(w) && p.querySelector(".chipb:enabled, .amt input:enabled");
}, words, { timeout: 45000 });
const DONE = { g: 0, far: 9999, started: true, solved: [true, true, true, true, true], first: [true, true, true, true], tries: [1, 1, 1, 1], mid: [true, true, true, true], task: 0, misses: {}, captions: false, narration: true };

test("the money going out lesson", { concurrency: 4 }, async (t) => {
  const jobs = [];
  const only = process.env.ONLY && new RegExp(process.env.ONLY);
  const add = (name, fn) => { if (!only || only.test(name)) jobs.push(t.test(name, { timeout: 170000 }, fn)); };

  add("the whole lesson plays in order, and all answers right makes a short deck", async () => {
    const page = await open({ rate: 14 });
    await page.click("#p-play");
    await decide(page, "stop");
    await reason(page, 2);
    await press(page, "No");
    await asked(page, "It's now Friday");
    await press(page, "Yes");
    await decide(page, "stop");
    await reason(page, 1);
    await amount(page, "£2,500");
    await decide(page, "stop");
    await reason(page, 0);
    await press(page, BACK);
    await press(page, SRA);
    await decide(page, "go");
    await reason(page, 1);
    await press(page, "Yes");
    await asked(page, "take £120");
    await press(page, "No");
    await amount(page, "120");
    await press(page, HERS);
    await page.waitForSelector("#cd-go:visible", { timeout: 45000 });
    inOrder(await heard(page), await LINES(page));
    inOrder(await heard(page), ["c1-6", "recap-43", "recap-44", "recap-45", "c1-7", "recap-1", "recap-3", "recap-4", "c2-1", "c2-3", "recap-49", "recap-50", "recap-51", "c2-4", "c2-10", "recap-9", "c3-1", "c3-3", "recap-55", "recap-56", "recap-57", "c3-4", "c3-7", "recap-18",
      "recap-21", "recap-22", "c4-1", "c4-5", "recap-61", "recap-62", "recap-63", "c4-6", "c4-9", "recap-29", "recap-31", "recap-32", "recap-34", "recap-35", "recap-39", "recap-40", "c5-1", "c5-7"]);
    assert.match(await page.innerText("#cd-lede"), /every question right first time/);
    assert.equal(await page.innerText("#cd-go"), "Study 13 cards");
    assert.deepEqual((await saved(page)).misses, {});
    assert.deepEqual(page.errors, []);
  });

  add("question 1: both parts are explained, then tested on a new example, on a phone", async () => {
    const page = await open({ rate: 4, device: phone });
    await page.evaluate(() => window.__vid.jump(0));
    await press(page, "Yes");
    await written(page, 2);
    await press(page, "No");
    await asked(page, "It's now Friday");
    await press(page, "No");
    await written(page, 5);
    await press(page, "Yes");
    await asked(page, "The buyer wants");
    await press(page, "Yes");
    await written(page, 8);
    await press(page, "No");
    await waitHeard(page, "c2-1");
    inOrder(await heard(page), ["recap-2", "recap-1", "recap-3", "recap-5", "recap-4", "recap-6", "recap-8", "recap-7", "c2-1"]);
    assert.deepEqual((await saved(page)).misses, { q1: true });
    assert.deepEqual(page.errors, []);
  });

  add("question 2: each kind of wrong amount has its own explanation, then new figures", async () => {
    await Promise.all([[["£3,000", 10], ["500", 11]], [["9,000", 12], ["77", 13]]].map(async (wrongs, n) => {
      const page = await open({ rate: 4, device: phone });
      await page.evaluate(() => window.__vid.jump(1));
      for (const typo of ["lots", "2,50"]) {
        await amount(page, typo);
        assert.match(await page.innerText(".amt .hint"), /Type a number.*full stop for pence/, typo);
      }
      assert.deepEqual((await saved(page)).misses, {}, "that was a slip, not a wrong answer");
      for (const [typed, why] of wrongs) { await amount(page, typed); await written(page, why); }
      await amount(page, "2500.00");
      await waitHeard(page, "recap-9");
      await asked(page, "£1,100");
      await amount(page, n ? "1600" : "5");
      await written(page, n ? 16 : 17);
      await amount(page, "1,100");
      await waitHeard(page, "c3-1");
      inOrder(await heard(page), [...wrongs.map((w) => "recap-" + w[1]), "recap-9", "recap-14", n ? "recap-16" : "recap-17", "recap-15", "c3-1"]);
      assert.deepEqual((await saved(page)).misses, { q2: true });
      assert.deepEqual(page.errors, []);
    }));
  });

  add("question 3: every wrong answer is explained, and Alice works it through once they've all been tried", async () => {
    const page = await open({ rate: 4, device: ipad });
    await page.evaluate(() => window.__vid.jump(2));
    await press(page, CHARITY); await written(page, 19);
    await press(page, KEEP); await written(page, 20);
    await waitHeard(page, "recap-79");
    await asked(page, "£620");
    await press(page, CHARITY); await written(page, 23);
    await press(page, FIRM); await written(page, 24);
    await waitHeard(page, "recap-80");
    await asked(page, "£90");
    await press(page, CHARITY90); await written(page, 27);
    await press(page, FIRM); await written(page, 28);
    await waitHeard(page, "recap-81");
    await waitHeard(page, "c4-1");
    inOrder(await heard(page), ["recap-19", "recap-20", "recap-79", "recap-21", "recap-23", "recap-24", "recap-80", "recap-25", "recap-27", "recap-28", "recap-81", "c4-1"]);
    assert.deepEqual((await saved(page)).misses, { q3: true });
    assert.deepEqual(page.errors, []);
  });

  add("the last question: every wrong answer in all four steps is explained", async () => {
    await Promise.all([
      { q4: true, f2: true, f3: [["300", 36], ["£180", 37]], f4: [[GYM, 41]] },
      { f3: [["7", 38]], f4: [[ALL, 42], [GYM, 41]], work: 85 },
    ].map(async (plan) => {
      const page = await open({ rate: 4, device: ipad });
      await page.evaluate(() => window.__vid.jump(3));
      const missed = {};
      if (plan.q4) { await press(page, "No"); await written(page, 30); missed.q4 = true; }
      await press(page, "Yes");
      await asked(page, "take £120");
      assert.match(await page.innerText("#qpanel"), /The bill is still a draft/, "the student has to check the bill");
      if (plan.f2) { await press(page, "Yes"); await written(page, 33); missed.f2 = true; }
      await press(page, "No");
      await asked(page, "move to its business account?");
      for (const [typed, why] of plan.f3) { await amount(page, typed); await written(page, why); }
      await amount(page, "120");
      await asked(page, "pay her gym every month");
      for (const [words, why] of plan.f4) { await press(page, words); await written(page, why); }
      if (plan.work) await waitHeard(page, "recap-" + plan.work); else await press(page, HERS);
      await page.waitForSelector("#cd-go:visible", { timeout: 60000 });
      assert.deepEqual((await saved(page)).misses, { ...missed, f3: true, f4: true });
      assert.deepEqual(page.errors, []);
    }));
  });

  for (const [n, plan] of [
    { lead: 43, wrong: "go", ok: "stop", why: 48, ask: 44, bad: [[0, 46], [1, 47]], good: 2, right: 45, next: "c1-7" },
    { lead: 49, wrong: "go", ok: "stop", why: 54, ask: 50, bad: [[0, 52], [2, 53]], good: 1, right: 51, next: "c2-4" },
    { lead: 55, wrong: "go", ok: "stop", why: 60, ask: 56, bad: [[1, 58], [2, 59]], good: 0, right: 57, next: "c3-4" },
    { lead: 61, wrong: "stop", ok: "go", why: 66, ask: 62, bad: [[0, 64], [2, 65]], good: 1, right: 63, next: "c4-6" },
  ].entries()) add(`surprise question ${n + 1}: every wrong choice is explained, then asked again`, async () => {
    const page = await open({ rate: 4, device: phone });
    await page.evaluate((k) => window.__vid.toMid(k), n);
    await decide(page, plan.wrong);
    await written(page, plan.why);
    await decide(page, plan.ok);
    for (const [b, why] of plan.bad) { await reason(page, b); await written(page, why); }
    const cut = await page.$$eval(".why .chipb", (bs) => bs.some((b) => b.scrollWidth > b.clientWidth || b.scrollHeight > b.clientHeight));
    assert.equal(cut, false, "a reason does not fit on a phone");
    await reason(page, plan.good);
    await waitHeard(page, plan.next);
    inOrder(await heard(page), [`recap-${plan.lead}`, `recap-${plan.why}`, `recap-${plan.ask}`, ...plan.bad.map((b) => `recap-${b[1]}`), `recap-${plan.right}`, plan.next]);
    assert.deepEqual((await saved(page)).misses, { ["m" + n]: true });
    assert.deepEqual(page.errors, []);
  });

  /* Somebody who got a point wrong twice comes back to it from the deck page. They get different facts, in writing, so the old answer won't do. */
  for (const [key, row, bad, good, fact] of [
    ["m0", "Checking what the money is for", "No", "Yes", "This time, the court charges £60"],
    ["m1", "Spending no more", "No", "Yes", "She's sent another £700"],
    ["m2", "Giving back", "Yes", "No", "one last search fee"],
    ["m3", "isn't a bank", "No", "Yes", "agreed a settlement"],
    ["q4", "Spending no more", "Yes", "No", "only £1,500 is Grace's"],
    ["f2", "firm's fees", "No", "Yes", "The bill will follow next week"],
    ["f3", "firm's fees", 200, 90, "a bill for £90"],
    ["f4", "isn't a bank", "No", "Yes", "her case isn't over"],
  ]) add(`coming back to ${key} asks a new example, and only a right answer clears it`, async () => {
    const answer = async (page, a) => { if (typeof a === "number") await amount(page, String(a)); else await press(page, a); };
    for (const slip of [true, false]) {
      const page = await open({ rate: 16, init: ([p, d, prog]) => {
        if (sessionStorage.ready) return;
        sessionStorage.ready = 1;
        localStorage.setItem(p, JSON.stringify(prog)); localStorage.setItem(d, JSON.stringify({ q1: { state: "new", due: 1 } }));
      }, arg: [PROGRESS, DECK, { ...DONE, misses: { [key]: true }, hard: { [key]: 2 } }] });
      await page.click("#deck-open");
      const line = page.locator("#cd-sum li", { hasText: row });
      await line.locator("button").click();
      await asked(page, fact);
      assert.match(await page.innerText("#qpanel"), /^A new example/);
      if (slip) { await answer(page, bad); assert.equal(await page.locator(".verdict.bad").count(), 1, "the wrong answer is explained"); }
      await answer(page, good);
      assert.equal(await page.locator(".verdict.good").count(), 1);
      await page.waitForSelector("#cd-go:visible", { timeout: 45000 });
      assert.match(await line.innerText(), slip ? /Worth another look/ : /You've got this now/);
      const p = await saved(page);
      assert.deepEqual([p.solved, p.mid, p.hard], [DONE.solved, DONE.mid, { [key]: slip ? 2 : "got" }]);
      assert.deepEqual(page.errors, []);
    }
  });

  add("the hint is there at first, then only for somebody who needs it", async () => {
    const ready = (page) => page.waitForSelector("#qpanel .chipb:enabled, #qpanel .amt input:enabled", { timeout: 45000 });
    const page = await open({ rate: 4 });
    await page.evaluate(() => window.__vid.jump(0));
    await ready(page);
    assert.match(await page.innerText(".nudge"), /^Hint: /, "the first question has one");
    await page.evaluate(() => window.__vid.jump(1));
    await ready(page);
    assert.equal(await page.locator(".nudge").count(), 0, "no hint after a right answer");
    await amount(page, "3000");
    await written(page, 10);
    await ready(page);
    assert.match(await page.innerText(".nudge"), /^Hint: /, "a wrong answer brings the hint back");
    await amount(page, "2500");
    await asked(page, "£1,100");
    await amount(page, "1100");
    await waitHeard(page, "c3-1");
    await page.evaluate(() => window.__vid.jump(2));
    await ready(page);
    assert.deepEqual(page.errors, []);
  });

  add("the two new cases turn up a week after the lesson, and not before", async () => {
    const page = await open({ rate: 8, clock: true, init: ([p, prog]) => { if (!localStorage.getItem(p)) localStorage.setItem(p, JSON.stringify(prog)); }, arg: [PROGRESS, { ...DONE, g: 1e6, solved: [true, true, true, true, false] }] });
    await page.evaluate(() => window.__vid.jump(4));
    await page.waitForSelector("#cd-go:visible", { timeout: 45000 });
    const deck = await saved(page, DECK);
    assert.deepEqual(Object.keys(deck).filter((k) => /^case/.test(k)), ["case1", "case2"]);
    const now = await page.evaluate(() => Date.now());
    for (const k of ["case1", "case2"]) assert.ok(deck[k].due > now + 6.9 * DAY && deck[k].due < now + 7.1 * DAY, k + " waits a week");
    assert.match(await page.innerText("#st-cards"), /2 new cases turn up here about a week after the lesson/);
    const count = +/\d+/.exec(await page.innerText("#cd-go"))[0];
    assert.equal(count, Object.keys(deck).length - 2, "they aren't counted yet");
    await page.clock.setFixedTime(new Date(now + 7.2 * DAY));
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.click("#deck-open");
    assert.equal(+/\d+/.exec(await page.innerText("#cd-go"))[0], count + 2, "a week later they're due");
    assert.deepEqual(page.errors, []);
  });

  add("the voice says how to answer, and an answer cuts it short", async () => {
    const page = await open({ rate: 2 });
    await page.evaluate(() => window.__vid.toMid(0));
    await waitHeard(page, "recap-69");
    await decide(page, "stop");
    await waitHeard(page, "recap-70");
    const last = async (n) => { await waitHeard(page, n); const h = await heard(page); assert.equal(h[h.length - 1], n); };
    await page.evaluate(() => window.__vid.jump(0));
    await waitHeard(page, "recap-67");
    await press(page, "No");
    await last("recap-1");
    await page.evaluate(() => window.__vid.jump(1));
    await waitHeard(page, "recap-71");
    await amount(page, "2500");
    await last("recap-9");
    assert.deepEqual(page.errors, []);
  });

  add("closing the page part way through the last question comes back to the right step", async () => {
    const page = await open({ rate: 4 });
    const back = async () => {
      await page.reload({ waitUntil: "domcontentloaded" });
      assert.equal(await page.isVisible("#p-kept"), true, "the page says the place was kept");
      await page.evaluate(() => window.__vid.rate(4));
      await page.click("#p-play");
    };
    await page.evaluate(() => window.__vid.jump(3));
    await press(page, "Yes");
    await waitHeard(page, "recap-31");
    await back();
    await asked(page, "take £120");
    assert.equal((await heard(page)).includes("recap-29"), false, "the first step is not asked twice");
    await press(page, "No");
    await waitHeard(page, "recap-34");
    await back();
    await asked(page, "move to its business account?");
    await amount(page, "120");
    await waitHeard(page, "recap-39");
    await back();
    await press(page, HERS);
    await waitHeard(page, "recap-40");
    await page.reload({ waitUntil: "domcontentloaded" });
    assert.equal(await page.isVisible("#deck-open"), true, "the flashcards are ready");
    assert.deepEqual(page.errors, []);
  });

  for (const [name, fs] of [["", 28], [" at phone text size", 46]]) add(`every line of every clip has a finished picture behind it${name}`, async () => {
    const page = await open();
    const bare = await page.evaluate(async (size) => {
      await document.fonts.ready;
      const out = [], cv = document.createElement("canvas"), cx = cv.getContext("2d");
      cv.width = 64; cv.height = 36;
      for (let i = 0; i < __vid.caps.length; i++) for (let k = 0; k < __vid.caps[i].length; k++) for (const part of [0.05, 0.5, 0.97]) {
        const c = __vid.caps[i][k], im = new Image();
        im.src = __vid.frame(__vid.starts[i] + c[0] + (c[1] - c[0]) * part, false, size);
        await im.decode();
        cx.clearRect(0, 0, 64, 36); cx.drawImage(im, 0, 0, 64, 36);
        const d = cx.getImageData(0, 0, 64, 30).data;
        let holes = 0;
        for (let p = 3; p < d.length; p += 4) if (d[p] < 250) holes++;
        if (holes) out.push(`c${i + 1}-${k + 1}: ${holes} empty spots`);
      }
      return out;
    }, fs);
    assert.deepEqual(bare, []);
    assert.deepEqual(page.errors, []);
  });

  add("nobody can skip a question, and nothing breaks when everything is tapped at random", async () => {
    const page = await open({ rate: 2, device: ipad });
    await page.click("#p-play");
    const bad = await page.evaluate(async (KEY) => {
      const $ = (q) => document.querySelector(q), wait = (ms) => new Promise((r) => setTimeout(r, ms)), bad = [];
      let seed = 17;
      const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      const seen = (e) => e && !e.disabled && e.offsetParent !== null;
      $("#p-script").click();
      const bar = () => { const r = $("#p-bar").getBoundingClientRect(); $("#p-bar").dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: r.left + rnd() * r.width })); };
      const any = (q) => { const l = [...document.querySelectorAll(q)].filter(seen); if (l.length) l[Math.floor(rnd() * l.length)].click(); };
      const moves = [bar, () => any("#p-play"), () => $("#screen").click(), () => any("#p-replay"), () => any("#chapters button"), () => any("#script button"),
        () => any(".chipb"), () => any(".chipb"), () => any(".chipb"), () => any(".chipb"),
        () => window.__vid.jump(Math.max(0, JSON.parse(localStorage.getItem(KEY)).solved.indexOf(false)), 3),
        () => { const f = $(".amt"); if (f) { f.querySelector("input").value = ["2500", "1100", "120", "300", "5"][Math.floor(rnd() * 5)]; f.requestSubmit(); } }];
      for (let n = 0; n < 260; n++) {
        moves[Math.floor(rnd() * moves.length)]();
        await wait(40 + rnd() * 160);
        const far = window.__vid.far(), st = JSON.parse(localStorage.getItem(KEY));
        const u = st.solved.indexOf(false), end = u < 0 ? window.__vid.total : window.__vid.starts[u] + window.__vid.durs[u];
        if (far > end + 0.01) bad.push(`move ${n}: past an unanswered question`);
        if (!$("#qpanel").hidden && !($(".facts li") && $(".qtext").textContent)) bad.push(`move ${n}: a question without its words`);
      }
      return bad;
    }, PROGRESS);
    assert.deepEqual(bad, []);
    assert.deepEqual(page.errors, []);
  });

  await Promise.all(jobs);
});
