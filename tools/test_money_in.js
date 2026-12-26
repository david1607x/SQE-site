/* Plays the "money coming in" lesson in a real browser and checks that it behaves.

   Usage: node --test tools/test_money_in.js
   To run some of them: ONLY="question|phone" node --test tools/test_money_in.js
   Needs Node and Playwright with Chromium. The tests run side by side and take about a minute and a half.
   The player itself is the same code as lesson one (tools/check.py makes sure of that) and is tested in test_lesson.js.
   They cannot check Safari on an iPad: try that by hand. */
const { test } = require("node:test");
const assert = require("node:assert");
const { open, heard, saved, waitHeard, press, amount, decide, reason, written, inOrder, LINES, PROGRESS, DECK, devices } = require("./play_lesson.js")("flk2-money-coming-in");

const MOVE = "Move it to the client account immediately", NOTE = "Leave it there, and write down whose it is";
const NEXT = "Lock it away, and pay it in on Tuesday morning", FRIDAY = "Lock it away, and pay it in on Friday with everything else";
const FEES = "The £2,000 for fees", AID = "The Legal Aid Agency's payment", DEPOSIT = "The buyer's deposit";
const SPLIT = "No, it has to be split", ALL = "Yes, it's all client money";
const phone = { ...devices["iPhone 13"], defaultBrowserType: undefined };
const ipad = { ...devices["iPad (gen 7) landscape"], defaultBrowserType: undefined };
/* The next task has been set out and is waiting for an answer. */
const asked = (page, words) => page.waitForFunction((w) => {
  const p = document.querySelector("#qpanel");
  return !p.hidden && p.textContent.includes(w) && p.querySelector(".chipb:enabled, .amt input:enabled");
}, words, { timeout: 45000 });
/* Click a place on the 1280 by 720 picture. */
const tap = async (page, x, y) => {
  const b = await page.locator("#vc").boundingBox();
  await page.mouse.click(b.x + x / 1280 * b.width, b.y + y / 720 * b.height);
};

test("the money coming in lesson", { concurrency: 4 }, async (t) => {
  const jobs = [];
  const only = process.env.ONLY && new RegExp(process.env.ONLY);
  const add = (name, fn) => { if (!only || only.test(name)) jobs.push(t.test(name, { timeout: 170000 }, fn)); };

  add("the whole lesson plays in order, and all answers right makes a short deck", async () => {
    const page = await open({ rate: 14 });
    await page.click("#p-play");
    await decide(page, "stop");
    await reason(page, 2);
    await press(page, MOVE);
    await decide(page, "go");
    await reason(page, 0);
    await amount(page, "650");
    await decide(page, "stop");
    await reason(page, 1);
    await press(page, AID);
    await press(page, SPLIT);
    await amount(page, "500");
    await asked(page, "in the client account?");
    await amount(page, "£1,500");
    await page.waitForSelector("#cd-go:visible", { timeout: 45000 });
    inOrder(await heard(page), await LINES(page));
    inOrder(await heard(page), ["c1-3", "recap-32", "recap-33", "recap-34", "c1-4", "recap-1", "c2-1", "recap-38", "recap-39", "recap-40", "c2-10", "recap-6", "c3-1", "recap-44", "recap-45", "recap-46", "c3-10", "recap-14", "c4-1", "recap-20", "recap-22", "recap-23", "recap-27", "recap-28", "c5-1", "c5-6"]);
    assert.match(await page.innerText("#cd-lede"), /every question right first time/);
    assert.equal(await page.innerText("#cd-go"), "Study 14 cards");
    assert.deepEqual((await saved(page)).misses, {});
    assert.deepEqual(page.errors, []);
  });

  for (const [i, q] of [
    { a: MOVE, bad: [[NOTE, 2]], right: 1, say: 3, alt: "£200", altA: NEXT, altB: FRIDAY, altWhy: 5, altRight: 4, next: "c2-1" },
    null,
    { a: AID, bad: [[FEES, 15], [DEPOSIT, 16]], right: 14, work: 60, say: 17, alt: "£50,000", altA: "Yes", altB: "No", altWhy: 19, altRight: 18, next: "c4-1" },
  ].entries()) if (q) add(`question ${i + 1}: every wrong answer is explained, then tested on a new example, on a phone`, async () => {
    const page = await open({ rate: 4, device: phone });
    await page.evaluate((k) => window.__vid.jump(k), i);
    for (const [words, why] of q.bad) { await press(page, words); await written(page, why); }
    /* once every wrong answer has been tried, Alice works it through instead of asking again */
    if (q.work) await waitHeard(page, "recap-" + q.work); else await press(page, q.a);
    await asked(page, q.alt);
    await press(page, q.altB);
    await written(page, q.altWhy);
    await press(page, q.altA);
    await waitHeard(page, q.next);
    inOrder(await heard(page), [...q.bad.map((b) => `recap-${b[1]}`), `recap-${q.work || q.right}`, `recap-${q.say}`, `recap-${q.altWhy}`, `recap-${q.altRight}`, q.next]);
    assert.deepEqual((await saved(page)).misses, { ["q" + (i + 1)]: true });
    assert.deepEqual(page.errors, []);
  });

  add("question 2: each kind of wrong amount has its own explanation, then new figures", async () => {
    await Promise.all([[["£350", 7], ["1,000", 8]], [["1350.00", 9], ["77", 10]]].map(async (wrongs) => {
      const page = await open({ rate: 4, device: phone });
      await page.evaluate(() => window.__vid.jump(1));
      for (const typo of ["lots", "6,50", "6£50", "1,00,000", "12.345"]) {
        await amount(page, typo);
        assert.match(await page.innerText(".amt .hint"), /Type a number.*full stop for pence/, typo);
      }
      assert.deepEqual((await saved(page)).misses, {}, "that was a slip, not a wrong answer");
      for (const [typed, why] of wrongs) {
        await amount(page, typed);
        await written(page, why);
      }
      await amount(page, "650");
      await waitHeard(page, "recap-6");
      await asked(page, "£420");
      await amount(page, "420");
      await written(page, 13);
      await amount(page, "280");
      await waitHeard(page, "c3-1");
      inOrder(await heard(page), [...wrongs.map((w) => "recap-" + w[1]), "recap-6", "recap-11", "recap-13", "recap-12", "c3-1"]);
      assert.deepEqual((await saved(page)).misses, { q2: true });
      assert.deepEqual(page.errors, []);
    }));
  });

  add("the last question: every wrong answer in all three steps is explained", async () => {
    await Promise.all([
      { f2: [["2000", 24], ["800", 25]], f3: [["1800", 29], ["300", 30]] },
      { f2: [["1500", 24], ["300", 25]], f3: [["2300", 31], ["800", 68]] },
      { f2: [["1,800", 67], ["7", 26]], f3: [] },
    ].map(async (plan, n) => {
      const page = await open({ rate: 4, device: ipad });
      await page.evaluate(() => window.__vid.jump(3));
      const wrong = async (typed, why) => {
        await amount(page, typed);
        await page.waitForFunction((n) => window.heard[window.heard.length - 1] === n, "recap-" + why, { timeout: 45000 });
        await written(page, why);
      };
      await press(page, ALL);
      await written(page, 21);
      await press(page, SPLIT);
      await asked(page, "in the business account?");
      for (const [typed, why] of plan.f2) await wrong(typed, why);
      await amount(page, "500");
      await asked(page, "in the client account?");
      for (const [typed, why] of plan.f3) await wrong(typed, why);
      await amount(page, "1500");
      await page.waitForSelector("#cd-go:visible", { timeout: 45000 });
      assert.deepEqual((await saved(page)).misses, n < 2 ? { q4: true, f2: true, f3: true } : { q4: true, f2: true });
      const deck = await saved(page, DECK);
      assert.ok(deck.extra5 && deck.extra10, "extra cards on what they missed: " + Object.keys(deck));
      assert.ok(!deck.extra1 && !deck.extra7, "and none on what they got right");
      assert.deepEqual(page.errors, []);
    }));
  });

  for (const [n, plan] of [
    { lead: 32, wrong: "go", ok: "stop", why: 37, ask: 33, bad: [[0, 35], [1, 36]], good: 2, right: 34, next: "c1-4" },
    { lead: 38, wrong: "stop", ok: "go", why: 43, ask: 39, bad: [[1, 41], [2, 42]], good: 0, right: 40, next: "c2-10" },
    { lead: 44, wrong: "go", ok: "stop", why: 49, ask: 45, bad: [[0, 47], [2, 48]], good: 1, right: 46, next: "c3-10" },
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

  add("a payment can be chosen by clicking it in the picture, and nothing else in the picture is an answer", async () => {
    const page = await open({ rate: 4, device: { viewport: { width: 1280, height: 900 } } });
    /* question 1 is answered with the buttons alone */
    await page.evaluate(() => window.__vid.jump(0));
    await asked(page, "£10,000");
    for (const [x, y] of [[300, 300], [900, 300], [640, 120]]) await tap(page, x, y);
    await page.waitForTimeout(400);
    assert.equal(await page.locator(".chipb:enabled").count(), 2, "a click on the accounts is not an answer");
    await page.evaluate(() => window.__vid.jump(2));
    await asked(page, "£15,000");
    await page.waitForTimeout(700);
    await tap(page, 640, 580);
    await page.waitForTimeout(500);
    assert.equal(await page.locator(".chipb:enabled").count(), 3, "a click on the desk is not an answer");
    await tap(page, 240, 220);
    await waitHeard(page, "recap-15");
    await asked(page, "£15,000");
    await tap(page, 584, 220);
    await waitHeard(page, "recap-14");
    assert.deepEqual((await saved(page)).misses, { q3: true });
    assert.deepEqual(page.errors, []);
  });

  add("cards with a blank hide the answer until it is asked for", async () => {
    const page = await open({ init: (k) => localStorage.setItem(k, JSON.stringify({ core2: { state: "new", due: 1 }, q3: { state: "new", due: 2 } })), arg: DECK });
    await page.click("#deck-open");
    await page.click("#cd-go");
    const seen = [];
    for (let n = 0; n < 2; n++) {
      const front = await page.innerText("#rv-card");
      assert.match(front, /Solicitors' Accounts, lesson 2/, "the card says where it comes from");
      await page.click("#rv-show");
      seen.push([front, await page.innerText("#rv-card")]);
      await page.keyboard.press("4");
    }
    for (const words of [/mixed payment/, /Legal Aid Agency/]) {
      const card = seen.find((c) => words.test(c[1]));
      assert.ok(card, "a card is missing: " + words);
      assert.ok(card[0].includes("[...]") && !words.test(card[0]), "the blank is empty: " + card[0]);
    }
    assert.deepEqual(page.errors, []);
  });

  add("the voice says how to answer, and an answer cuts it short", async () => {
    const page = await open({ rate: 2 });
    await page.evaluate(() => window.__vid.toMid(0));
    await waitHeard(page, "recap-52");
    await decide(page, "stop");
    await waitHeard(page, "recap-53");
    const last = async (n) => { await waitHeard(page, n); const h = await heard(page); assert.equal(h[h.length - 1], n); };
    await page.evaluate(() => window.__vid.jump(0));
    await waitHeard(page, "recap-50");
    await press(page, MOVE);
    await last("recap-1");
    await page.evaluate(() => window.__vid.jump(1));
    await waitHeard(page, "recap-54");
    await amount(page, "650");
    await last("recap-6");
    await page.evaluate(() => window.__vid.jump(2));
    await waitHeard(page, "recap-55");
    await press(page, AID);
    await last("recap-14");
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
    await press(page, SPLIT);
    await waitHeard(page, "recap-20");
    await back();
    await asked(page, "in the business account?");
    assert.equal((await heard(page)).includes("recap-20"), false, "the first step is not asked twice");
    await amount(page, "500");
    await waitHeard(page, "recap-23");
    await back();
    await asked(page, "in the client account?");
    await amount(page, "1500");
    await waitHeard(page, "recap-28");
    await page.reload({ waitUntil: "domcontentloaded" });
    assert.equal(await page.isVisible("#deck-open"), true, "the flashcards are ready");
    await back();
    await waitHeard(page, "c5-1");
    await page.waitForSelector("#cd-go:visible", { timeout: 45000 });
    assert.deepEqual([(await heard(page))[0], (await heard(page)).some((n) => n.startsWith("recap"))], ["c5-1", false], "only the summary was left");
    await page.reload({ waitUntil: "domcontentloaded" });
    assert.equal(await page.isVisible("#p-fin"), true, "the lesson counts as finished after the summary");
    assert.deepEqual(page.errors, []);
  });

  add("a new example is still to come after a reload", async () => {
    const page = await open({ rate: 4 });
    await page.evaluate(() => window.__vid.jump(0));
    await press(page, NOTE);
    await waitHeard(page, "recap-2");
    await press(page, MOVE);
    await waitHeard(page, "recap-1");
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.evaluate(() => window.__vid.rate(4));
    await page.click("#p-play");
    await waitHeard(page, "recap-3");
    await press(page, NEXT);
    await waitHeard(page, "c2-1");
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
      let seed = 11;
      const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      const seen = (e) => e && !e.disabled && e.offsetParent !== null;
      $("#p-script").click();
      const bar = () => { const r = $("#p-bar").getBoundingClientRect(); $("#p-bar").dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: r.left + rnd() * r.width })); };
      const any = (q) => { const l = [...document.querySelectorAll(q)].filter(seen); if (l.length) l[Math.floor(rnd() * l.length)].click(); };
      const picture = () => {
        const c = $("#vc"), r = c.getBoundingClientRect(), at = { bubbles: true, clientX: r.left + rnd() * r.width, clientY: r.top + rnd() * r.height };
        for (const e of ["pointerdown", "pointermove", "pointerup"]) c.dispatchEvent(new PointerEvent(e, at));
      };
      const moves = [bar, picture, picture, () => any("#p-play"), () => $("#screen").click(), () => any("#p-replay"), () => any("#chapters button"), () => any("#script button"),
        () => any(".chipb"), () => any(".chipb"), () => any(".chipb"), () => any(".chipb"),
        () => window.__vid.jump(Math.max(0, JSON.parse(localStorage.getItem(KEY)).solved.indexOf(false)), 3),
        () => { const f = $(".amt"); if (f) { f.querySelector("input").value = ["650", "280", "500", "1500", "5"][Math.floor(rnd() * 5)]; f.requestSubmit(); } }];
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
