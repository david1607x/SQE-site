/* Plays the ledger lesson in a real browser and checks that it behaves.

   Usage: node --test tools/test_ledger.js
   To run some of them: ONLY="drag|phone" node --test tools/test_ledger.js
   Needs Node and Playwright with Chromium. The tests run side by side and take about a minute and a half.
   The player itself is the same code as lesson one (tools/check.py makes sure of that) and is tested in test_lesson.js.
   They cannot check Safari on an iPad: try that by hand. */
const { test } = require("node:test");
const assert = require("node:assert");
const { open, heard, saved, waitHeard, press, amount, reason, inOrder, LINES, PROGRESS, DECK, devices } = require("./play_lesson.js")("flk2-ledger");

const OMAR = ["Debit the cash book, credit Omar's page", "Debit Omar's page, credit the cash book"];
const GRACE = ["Debit the cash book, credit Grace's page", "Debit Grace's page, credit the cash book"];
const phone = { ...devices["iPhone 13"], defaultBrowserType: undefined };
const ipad = { ...devices["iPad (gen 7) landscape"], defaultBrowserType: undefined };
/* The next task has been set out and is waiting for an answer. */
const asked = (page, words) => page.waitForFunction((w) => {
  const p = document.querySelector("#qpanel");
  return !p.hidden && p.textContent.includes(w) && p.querySelector(".chipb, .amt");
}, words, { timeout: 45000 });
/* Drag on the picture, from one place on the 1280 by 720 canvas to another. */
const drag = async (page, from, to) => {
  const b = await page.locator("#vc").boundingBox(), at = ([x, y]) => [b.x + x / 1280 * b.width, b.y + y / 720 * b.height];
  await page.mouse.move(...at(from));
  await page.mouse.down();
  await page.mouse.move(...at([(from[0] + to[0]) / 2, (from[1] + to[1]) / 2]), { steps: 4 });
  await page.mouse.move(...at(to), { steps: 4 });
  await page.mouse.up();
};

test("the ledger lesson", { concurrency: 4 }, async (t) => {
  const jobs = [];
  const only = process.env.ONLY && new RegExp(process.env.ONLY);
  const add = (name, fn) => { if (!only || only.test(name)) jobs.push(t.test(name, { timeout: 170000 }, fn)); };

  add("the whole lesson plays in order, and all answers right makes a short deck", async () => {
    const page = await open({ rate: 8 });
    await page.click("#p-play");
    await amount(page, "600");
    await page.click(".gap.mid .stop", { timeout: 45000 });
    await reason(page, 1);
    await press(page, "Debit");
    await page.click(".gap.mid .go", { timeout: 45000 });
    await press(page, OMAR[0]);
    await page.click(".gap.mid .stop", { timeout: 45000 });
    await reason(page, 2);
    await press(page, "Client side, credit");
    await asked(page, "£200");
    await press(page, "Client side, debit");
    await amount(page, "600");
    await page.waitForSelector("#cd-go:visible", { timeout: 45000 });
    inOrder(await heard(page), await LINES(page));
    inOrder(await heard(page), ["recap-1", "recap-34", "recap-9", "recap-38", "recap-14", "recap-41", "recap-19", "recap-22", "recap-23", "recap-26", "recap-27", "recap-53"]);
    assert.match(await page.innerText("#cd-lede"), /every question right first time/);
    assert.equal(await page.innerText("#cd-go"), "Study 13 cards");
    assert.deepEqual((await saved(page)).misses, {});
    assert.deepEqual(page.errors, []);
  });

  add("question 1: each kind of wrong amount has its own explanation, then new figures", async () => {
    const page = await open({ rate: 4, device: phone });
    await page.evaluate(() => window.__vid.jump(0));
    await amount(page, "lots");
    assert.match(await page.innerText(".amt .hint"), /Type a number/);
    assert.deepEqual((await saved(page)).misses, {}, "that was a slip, not a wrong answer");
    for (const [typed, why] of [["£2,000", 2], ["1400", 3], ["3,400.00", 4], ["77", 5]]) {
      await amount(page, typed);
      await waitHeard(page, `recap-${why}`);
      await page.waitForSelector(".amt", { state: "detached" });
    }
    await amount(page, "600");
    await waitHeard(page, "recap-1");
    await asked(page, "£3,000");
    await amount(page, "3800");
    await waitHeard(page, "recap-8");
    await page.waitForSelector(".amt", { state: "detached" });
    await amount(page, "2200");
    await waitHeard(page, "c2-1");
    inOrder(await heard(page), ["recap-2", "recap-3", "recap-4", "recap-5", "recap-1", "recap-6", "recap-8", "recap-7", "c2-1"]);
    assert.deepEqual((await saved(page)).misses, { q1: true });
    assert.deepEqual(page.errors, []);
  });

  for (const [i, q] of [
    null,
    { a: "Debit", b: "Credit", why: 10, right: 9, say: 11, alt: "£900", altA: "Credit", altB: "Debit", altWhy: 13, altRight: 12, next: "c3-1" },
    { a: OMAR[0], b: OMAR[1], why: 15, right: 14, say: 16, alt: "£400", altA: GRACE[1], altB: GRACE[0], altWhy: 18, altRight: 17, next: "c4-1" },
  ].entries()) if (q) add(`question ${i + 1}: a wrong answer is explained, then tested on a new example`, async () => {
    const page = await open({ rate: 4 });
    await page.evaluate((k) => window.__vid.jump(k), i);
    await press(page, q.b);
    await waitHeard(page, `recap-${q.why}`);
    await press(page, q.a);
    await asked(page, q.alt);
    await press(page, q.altB);
    await waitHeard(page, `recap-${q.altWhy}`);
    await press(page, q.altA);
    await waitHeard(page, q.next);
    inOrder(await heard(page), [`recap-${q.why}`, `recap-${q.right}`, `recap-${q.say}`, `recap-${q.altWhy}`, `recap-${q.altRight}`, q.next]);
    assert.deepEqual((await saved(page)).misses, { ["q" + (i + 1)]: true });
    assert.deepEqual(page.errors, []);
  });

  add("the last question: every wrong place and wrong amount is explained, on a phone", async () => {
    const page = await open({ rate: 4, device: phone });
    await page.evaluate(() => window.__vid.jump(3));
    const wrong = async (words, why) => {
      await press(page, words);
      await page.waitForSelector(".chipb", { state: "detached" });
      await page.waitForFunction((n) => window.heard[window.heard.length - 1] === n, why, { timeout: 45000 });
    };
    await wrong("Business side, debit", "recap-20");
    await wrong("Business side, credit", "recap-20");
    await wrong("Client side, debit", "recap-21");
    await press(page, "Client side, credit");
    await asked(page, "£200");
    await wrong("Business side, debit", "recap-24");
    await wrong("Business side, credit", "recap-24");
    await wrong("Client side, credit", "recap-25");
    await press(page, "Client side, debit");
    for (const [typed, why] of [["1,000", 28], ["800", 29], ["£200", 30], ["5", 31]]) {
      await amount(page, typed);
      await waitHeard(page, `recap-${why}`);
      await page.waitForSelector(".amt", { state: "detached" });
    }
    await amount(page, "600");
    await page.waitForSelector("#cd-go:visible", { timeout: 45000 });
    assert.deepEqual((await saved(page)).misses, { q4: true, f2: true, f3: true });
    const deck = await saved(page, DECK);
    assert.ok(deck.extra8 && deck.extra9 && deck.extra10, "extra cards on what they missed");
    assert.ok(!deck.extra1, "and none on what they got right");
    assert.deepEqual(page.errors, []);
  });

  for (const [n, plan] of [
    { wrong: ".go", ok: ".stop", why: 37, ask: 33, bad: [[0, 35], [2, 36]], good: 1, right: 34, next: "c2-6" },
    { wrong: ".stop", ok: ".go", why: 39, right: 38, next: "c3-12" },
    { wrong: ".go", ok: ".stop", why: 44, ask: 40, bad: [[0, 42], [1, 43]], good: 2, right: 41, next: "c4-9" },
  ].entries()) add(`surprise question ${n + 1}: every wrong choice is explained, then asked again`, async () => {
    const page = await open({ rate: 4, device: phone });
    await page.evaluate((k) => window.__vid.toMid(k), n);
    await page.click(`.gap.mid ${plan.wrong}`, { timeout: 45000 });
    await page.click(`.gap.mid ${plan.ok}`, { timeout: 45000 });
    for (const [b] of plan.bad || []) await reason(page, b);
    if (plan.bad) {
      const cut = await page.$$eval(".gap.why button", (bs) => bs.some((b) => b.scrollWidth > b.clientWidth || b.scrollHeight > b.clientHeight));
      assert.equal(cut, false, "a reason does not fit on a phone");
      await reason(page, plan.good);
    }
    await waitHeard(page, plan.next);
    inOrder(await heard(page), ["recap-32", `recap-${plan.why}`, ...(plan.bad ? [`recap-${plan.ask}`, ...plan.bad.map((b) => `recap-${b[1]}`)] : []), `recap-${plan.right}`, plan.next]);
    assert.deepEqual((await saved(page)).misses, { ["m" + n]: true });
    assert.deepEqual(page.errors, []);
  });

  add("the money can be dragged, dropped outside, or placed by tapping a column", async () => {
    const page = await open({ rate: 4, device: { viewport: { width: 1280, height: 900 } } });
    const none = async (why) => { await page.waitForTimeout(600); assert.equal(await page.locator(".chipb").count() > 0, true, why); };
    await page.evaluate(() => window.__vid.jump(1));
    await asked(page, "£150");
    await page.waitForTimeout(700);
    await drag(page, [640, 500], [900, 560]);
    await none("dropped on the floor, so nothing was answered");
    await drag(page, [640, 500], [920, 200]);
    await waitHeard(page, "recap-10");
    await asked(page, "£150");
    await page.waitForTimeout(700);
    await drag(page, [640, 500], [722, 300]);
    await waitHeard(page, "recap-9");
    await asked(page, "£900");
    await page.waitForTimeout(700);
    const b = await page.locator("#vc").boundingBox();
    await page.mouse.click(b.x + 922 / 1280 * b.width, b.y + 250 / 720 * b.height);
    await waitHeard(page, "recap-12");
    /* two amounts: the credit on Omar's page means the debit goes in the cash book */
    await page.evaluate(() => window.__vid.jump(2));
    await asked(page, "£900");
    await page.waitForTimeout(700);
    await page.mouse.click(b.x + 330 / 1280 * b.width, b.y + 250 / 720 * b.height);
    await none("a tap on a record is not an answer, because there are two amounts");
    await drag(page, [790, 484], [950, 220]);
    await waitHeard(page, "recap-14");
    await waitHeard(page, "c4-1");
    assert.deepEqual((await saved(page)).misses, { q2: true });
    assert.deepEqual(page.errors, []);
  });

  add("dragging works by touch on a phone, and the page stays still", async () => {
    const page = await open({ rate: 4, device: { ...devices["iPhone 13 landscape"], defaultBrowserType: undefined } });
    await page.evaluate(() => window.__vid.jump(3));
    await asked(page, "£800");
    await page.waitForTimeout(900);
    const cdp = await page.context().newCDPSession(page), b = await page.locator("#vc").boundingBox(), y0 = await page.evaluate(() => window.scrollY);
    const at = (x, y) => [{ x: b.x + x / 1280 * b.width, y: b.y + y / 720 * b.height }];
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: at(640, 500) });
    for (let k = 1; k <= 8; k++) await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: at(640 - 17 * k, 500 - 32 * k) });
    assert.equal(await page.evaluate(() => window.scrollY), y0, "the page moved under the finger");
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await waitHeard(page, "recap-19");
    assert.deepEqual(page.errors, []);
  });

  add("the voice says how to answer, and an answer cuts it short", async () => {
    const page = await open({ rate: 2 });
    await page.evaluate(() => window.__vid.jump(0));
    await waitHeard(page, "recap-52");
    await page.evaluate(() => window.__vid.toMid(0));
    await waitHeard(page, "recap-50");
    await page.click(".gap.mid .stop");
    await waitHeard(page, "recap-51");
    for (const [i, tip, answer, right] of [[1, "recap-45", "Debit", "recap-9"], [2, "recap-46", OMAR[0], "recap-14"], [3, "recap-47", "Client side, credit", "recap-19"]]) {
      await page.evaluate((k) => window.__vid.jump(k), i);
      await waitHeard(page, tip);
      await press(page, answer);
      await waitHeard(page, right);
      const h = await heard(page);
      assert.equal(h[h.length - 1], right);
    }
    assert.match(await page.evaluate(() => window.__vid.recaps[44]), /^Drag the money .* click one of the buttons/);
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
    await press(page, "Client side, credit");
    await waitHeard(page, "recap-19");
    await back();
    await asked(page, "£200");
    assert.equal((await heard(page)).includes("recap-19"), false, "the first step is not asked twice");
    await press(page, "Client side, debit");
    await waitHeard(page, "recap-23");
    await back();
    await amount(page, "600");
    await waitHeard(page, "recap-27");
    await page.reload({ waitUntil: "domcontentloaded" });
    assert.equal(await page.isVisible("#p-fin"), true, "the lesson counts as finished");
    assert.equal(await page.isVisible("#deck-open"), true, "and the flashcards are ready");
    assert.deepEqual(page.errors, []);
  });

  add("a new example is still to come after a reload", async () => {
    const page = await open({ rate: 4 });
    await page.evaluate(() => window.__vid.jump(1));
    await press(page, "Credit");
    await waitHeard(page, "recap-10");
    await press(page, "Debit");
    await waitHeard(page, "recap-9");
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.evaluate(() => window.__vid.rate(4));
    await page.click("#p-play");
    await waitHeard(page, "recap-11");
    await press(page, "Credit");
    await waitHeard(page, "c3-1");
    assert.deepEqual(page.errors, []);
  });

  for (const [name, big, fs] of [["", 1, 28], [" at phone text size", 1.35, 46]]) add(`every line of every clip has a finished picture behind it${name}`, async () => {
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
      let seed = 11;
      const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      const seen = (e) => e && !e.disabled && e.offsetParent !== null;
      $("#p-script").click();
      const bar = () => { const r = $("#p-bar").getBoundingClientRect(); $("#p-bar").dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: r.left + rnd() * r.width })); };
      const any = (q) => { const l = [...document.querySelectorAll(q)].filter(seen); if (l.length) l[Math.floor(rnd() * l.length)].click(); };
      const moves = [bar, () => any("#p-play"), () => $("#screen").click(), () => any("#p-replay"), () => any("#chapters button"), () => any("#script button"),
        () => any(".chipb"), () => any(".chipb"), () => any(".gap button"), () => any(".gap button"),
        () => window.__vid.jump(Math.max(0, JSON.parse(localStorage.getItem(KEY)).solved.indexOf(false)), 3),
        () => { const f = $(".amt"); if (f) { f.querySelector("input").value = ["600", "2200", "5"][Math.floor(rnd() * 3)]; f.requestSubmit(); } }];
      for (let n = 0; n < 260; n++) {
        moves[Math.floor(rnd() * moves.length)]();
        await wait(40 + rnd() * 160);
        const far = window.__vid.far(), st = JSON.parse(localStorage.getItem(KEY));
        const u = st.solved.indexOf(false), end = u < 0 ? window.__vid.total : window.__vid.starts[u] + window.__vid.durs[u];
        if (far > end + 0.01) bad.push(`move ${n}: past an unanswered question`);
        if (!$("#qpanel").hidden && !$("#gap").hidden) bad.push(`move ${n}: two questions at once`);
      }
      return bad;
    }, PROGRESS);
    assert.deepEqual(bad, []);
    assert.deepEqual(page.errors, []);
  });

  add("this lesson keeps its own place and its own deck", async () => {
    const page = await open({ rate: 4, init: () => {
      localStorage.setItem("flk2-client-account-progress", JSON.stringify({ g: 380, started: true, solved: [true, true, true, true], first: [true, true, true, true], tries: [1, 1, 1, 1], mid: [true, true, true], misses: {} }));
      localStorage.setItem("flk2-client-account-deck", JSON.stringify({ q1: { state: "new", due: 1 } }));
    } });
    assert.equal(await page.isVisible("#p-fin"), false);
    assert.equal(await page.isVisible("#deck-open"), false);
    await page.click("#p-play");
    await waitHeard(page, "c1-1");
    assert.equal((await saved(page, "flk2-client-account-progress")).g, 380, "lesson one is untouched");
    assert.deepEqual(page.errors, []);
  });

  await Promise.all(jobs);
});
