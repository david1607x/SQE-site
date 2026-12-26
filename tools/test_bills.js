/* Plays the "bills and VAT" lesson in a real browser and checks that it behaves.

   Usage: node --test tools/test_bills.js
   To run some of them: ONLY="question|phone" node --test tools/test_bills.js
   Needs Node and Playwright with Chromium. The tests run side by side and take about a minute and a half.
   The player itself is the same code as the other lessons (tools/check.py makes sure of that) and is tested in test_lesson.js.
   They cannot check Safari on an iPad: try that by hand. */
const { test } = require("node:test");
const assert = require("node:assert");
const { open, heard, saved, waitHeard, press, amount, decide, reason, written, surprise, inOrder, LINES, PROGRESS, DECK, devices } = require("./play_lesson.js")("flk2-bills-and-vat");

const CD = "Client side, debit", CC = "Client side, credit", BD = "Business side, debit", BC = "Business side, credit";
const PAY = "Debit the client side, credit the business side", TURNED = "Credit the client side, debit the business side";
const YES = "Approve it, because the bill says £1,200", CHANGE = "Change it to £960, then approve it", WAIT = "Wait until Grace sends more money";
const phone = { ...devices["iPhone 13"], defaultBrowserType: undefined };
const ipad = { ...devices["iPad (gen 7) landscape"], defaultBrowserType: undefined };
const DAY = 864e5;
/* The next task has been set out and is waiting for an answer. */
const asked = (page, words) => page.waitForFunction((w) => {
  const p = document.querySelector("#qpanel");
  return !p.hidden && p.textContent.includes(w) && p.querySelector(".chipb:enabled, .amt input:enabled");
}, words, { timeout: 45000 });
/* A wrong answer whose explanation may be one that has been given before. */
const wrong = async (page, words, why) => {
  await press(page, words);
  await page.waitForSelector(".verdict.bad");
  await page.waitForFunction((n) => window.heard[window.heard.length - 1] === "recap-" + n, why, { timeout: 45000 });
  await written(page, why);
};
/* Drag on the picture, from one place on the 1280 by 720 canvas to another. */
const drag = async (page, from, to) => {
  const b = await page.locator("#vc").boundingBox(), at = ([x, y]) => [b.x + x / 1280 * b.width, b.y + y / 720 * b.height];
  await page.mouse.move(...at(from));
  await page.mouse.down();
  await page.mouse.move(...at([(from[0] + to[0]) / 2, (from[1] + to[1]) / 2]), { steps: 4 });
  await page.mouse.move(...at(to), { steps: 4 });
  await page.mouse.up();
};
const click = async (page, [x, y]) => { const b = await page.locator("#vc").boundingBox(); await page.mouse.click(b.x + x / 1280 * b.width, b.y + y / 720 * b.height); };
const DONE = { g: 0, far: 9999, started: true, solved: [true, true, true, true, true], first: [true, true, true, true], tries: [1, 1, 1, 1], mid: [true, true, true], task: 0, misses: {}, captions: false, narration: true };

test("the bills and VAT lesson", { concurrency: 4 }, async (t) => {
  const jobs = [];
  const only = process.env.ONLY && new RegExp(process.env.ONLY);
  const add = (name, fn) => { if (!only || only.test(name)) jobs.push(t.test(name, { timeout: 170000 }, fn)); };

  add("the whole lesson plays in order, and all answers right makes a short deck", async () => {
    const page = await open({ rate: 14 });
    await page.click("#p-play");
    await amount(page, "£360");
    await decide(page, "go");
    await reason(page, 1);
    await press(page, BD);
    await decide(page, "stop");
    await reason(page, 2);
    await press(page, PAY);
    await decide(page, "go");
    await reason(page, 2);
    await amount(page, "960");
    await press(page, BC);
    await press(page, CHANGE);
    await amount(page, "1,040");
    await page.waitForSelector("#cd-go:visible", { timeout: 45000 });
    inOrder(await heard(page), await LINES(page));
    inOrder(await heard(page), ["c1-10", "recap-1", "c2-1", "c2-2", "recap-41", "recap-42", "recap-43", "c2-3", "c2-11", "recap-9", "c3-1", "c3-2", "recap-47", "recap-48", "recap-49", "c3-3", "c3-10", "recap-16",
      "c4-1", "c4-9", "recap-53", "recap-54", "recap-55", "c4-10", "recap-22", "recap-27", "recap-28", "recap-31", "recap-32", "recap-35", "recap-36", "c5-1", "c5-6"]);
    assert.match(await page.innerText("#cd-lede"), /every question right first time/);
    assert.equal(await page.innerText("#cd-go"), "Study 14 cards");
    assert.deepEqual((await saved(page)).misses, {});
    assert.deepEqual(page.errors, []);
  });

  add("question 1: each kind of wrong amount has its own explanation, then a new bill", async () => {
    await Promise.all([[["£300", 2], ["60", 3]], [["320.00", 4], ["77", 5]], [["60", 3]]].map(async (wrongs) => {
      const page = await open({ rate: 4, device: phone });
      await page.evaluate(() => window.__vid.jump(0));
      for (const typo of ["lots", "3,60"]) {
        await amount(page, typo);
        assert.match(await page.innerText(".amt .hint"), /Type a number.*full stop for pence/, typo);
      }
      assert.deepEqual((await saved(page)).misses, {}, "that was a slip, not a wrong answer");
      for (const [typed, why] of wrongs) { await amount(page, typed); await written(page, why); }
      const then = wrongs.length > 1 ? 67 : 1;
      if (then === 1) await amount(page, "360.00");
      await waitHeard(page, "recap-" + then);
      await asked(page, "£800");
      await amount(page, "820");
      await written(page, 8);
      await amount(page, "960");
      await waitHeard(page, "c2-1");
      inOrder(await heard(page), [...wrongs.map((w) => "recap-" + w[1]), "recap-" + then, "recap-6", "recap-8", "recap-7", "c2-1"]);
      assert.deepEqual((await saved(page)).misses, { q1: true });
      assert.deepEqual(page.errors, []);
    }));
  });

  add("question 2: every wrong place is explained, and Alice works it through after two", () => Promise.all([true, false].map(async (two) => {
    const page = await open({ rate: 4, device: ipad });
    await page.evaluate(() => window.__vid.jump(1));
    if (two) { await wrong(page, CD, 10); await wrong(page, BC, 11); await waitHeard(page, "recap-69"); }
    else { await wrong(page, CC, 10); await press(page, BD); await waitHeard(page, "recap-9"); }
    await asked(page, "£360");
    if (two) { await wrong(page, CD, 14); await wrong(page, BC, 15); await waitHeard(page, "recap-70"); }
    else { await wrong(page, CC, 14); await press(page, BD); await waitHeard(page, "recap-13"); }
    await waitHeard(page, "c3-1");
    inOrder(await heard(page), two ? ["recap-10", "recap-11", "recap-69", "recap-12", "recap-14", "recap-15", "recap-70", "c3-1"] : ["recap-10", "recap-9", "recap-12", "recap-14", "recap-13", "c3-1"]);
    assert.deepEqual((await saved(page)).misses, { q2: true });
    assert.deepEqual(page.errors, []);
  })));

  add("question 3: the entries the wrong way round are explained, then she pays the bill herself", () => Promise.all([true, false].map(async (two) => {
    const page = await open({ rate: 4, device: phone });
    await page.evaluate(() => window.__vid.jump(2));
    await press(page, TURNED); await written(page, 17);
    /* there were only two ways round, so she isn't asked again */
    await written(page, 71);
    await asked(page, "Grace pays it with a new payment");
    if (two) { await wrong(page, CC, 20); await wrong(page, BD, 21); } else { await wrong(page, CD, 20); await press(page, BC); }
    await waitHeard(page, "c4-1");
    inOrder(await heard(page), ["recap-17", "recap-71", "recap-18", "recap-20", ...(two ? ["recap-21", "recap-72"] : ["recap-19"]), "c4-1"]);
    assert.deepEqual((await saved(page)).misses, { q3: true });
    assert.deepEqual(page.errors, []);
  })));

  add("the last question: every wrong answer in all four steps is explained", async () => {
    await Promise.all([
      { q4: [["1000", 23], ["£800", 24]], f2: [[CC, 30]], f3: [[YES, 33]], f4: [["800", 37], ["1,200", 38]] },
      { q4: [["240", 25], ["77", 26]], f2: [[CD, 30], [BD, 29]], f3: [[WAIT, 34], [YES, 33]], f4: [["960", 39], ["77", 40]], work: true },
    ].map(async (plan) => {
      const page = await open({ rate: 4, device: ipad });
      await page.evaluate(() => window.__vid.jump(3));
      for (const [typed, why] of plan.q4) { await amount(page, typed); await written(page, why); }
      await written(page, 73);
      await asked(page, "£240 has come off it");
      for (const [words, why] of plan.f2) await wrong(page, words, why);
      if (plan.work) await waitHeard(page, "recap-74"); else await press(page, BC);
      await asked(page, "The payment waiting to go says £1,200");
      for (const [words, why] of plan.f3) await wrong(page, words, why);
      if (plan.work) await waitHeard(page, "recap-75"); else await press(page, CHANGE);
      await asked(page, "He has moved £960 to pay it");
      for (const [typed, why] of plan.f4) { await amount(page, typed); await written(page, why); }
      await written(page, 76);
      await page.waitForSelector("#cd-go:visible", { timeout: 60000 });
      assert.deepEqual((await saved(page)).misses, { q4: true, f2: true, f3: true, f4: true });
      const deck = await saved(page, DECK);
      assert.ok(deck.extra6 && deck.extra7 && deck.extra8, "extra cards on what they missed");
      assert.ok(!deck.extra1, "and none on what they got right");
      assert.deepEqual(page.errors, []);
    }));
  });

  for (const [n, plan] of [
    { lead: 41, wrong: "stop", ok: "go", why: 46, ask: 42, bad: [[0, 44], [2, 45]], good: 1, right: 43, next: "c2-3" },
    { lead: 47, wrong: "go", ok: "stop", why: 52, ask: 48, bad: [[0, 50], [1, 51]], good: 2, right: 49, next: "c3-3" },
    { lead: 53, wrong: "stop", ok: "go", why: 58, ask: 54, bad: [[0, 56], [1, 57]], good: 2, right: 55, next: "c4-10" },
  ].entries()) add(`surprise question ${n + 1}: every wrong choice is explained, and nobody is asked again with one button left`, () => surprise(n, plan, phone));

  /* Somebody who got a point wrong twice comes back to it from the deck page. They get different facts, in writing, so the old answer won't do. */
  for (const [key, row, bad, good, fact] of [
    ["m0", "before anybody pays", "Yes", "No", "Ben is going to pay it on Friday"],
    ["m1", "Working out a bill", "No", "Yes", "a £200 fee, plus £40 of VAT"],
    ["m2", "Taking something off", "Yes", "No", "wants to move £310"],
    ["q4", "Taking something off", 620, 600, "A bill was for £720"],
    ["f2", "Taking something off", BC, BD, "another bill, for £240"],
    ["f3", "what the client still owes", "Yes", "No", "only holding £900"],
    ["f4", "what the client still owes", 480, 1020, "holding £1,500"],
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
      if (slip && /^(Yes|No)$/.test(bad)) {
        assert.equal(await page.locator(".chipb:enabled").count(), 0, "it isn't asked again with one button left");
        await page.waitForSelector(".verdict:not(.bad)", { timeout: 45000 });
      } else {
        await answer(page, good);
        assert.equal(await page.locator(".verdict.good").count(), 1);
      }
      await page.waitForSelector("#cd-go:visible", { timeout: 45000 });
      assert.match(await line.innerText(), slip ? /Worth another look/ : /You've got this now/);
      const p = await saved(page);
      assert.deepEqual([p.solved, p.mid, p.hard], [DONE.solved, DONE.mid, { [key]: slip ? 2 : "got" }]);
      assert.deepEqual(page.errors, []);
    }
  });

  add("the amounts can be dragged, dropped outside, or placed by tapping a column", async () => {
    const page = await open({ rate: 4, device: { viewport: { width: 1280, height: 900 } } });
    const none = async (why) => { await page.waitForTimeout(600); assert.equal(await page.locator(".chipb").count() > 0, true, why); };
    await page.evaluate(() => window.__vid.jump(1));
    await asked(page, "£240");
    await page.waitForTimeout(700);
    await drag(page, [640, 500], [900, 560]);
    await none("dropped on the floor, so nothing was answered");
    await drag(page, [640, 500], [970, 230]);
    await waitHeard(page, "recap-11");
    await asked(page, "£240");
    await page.waitForTimeout(700);
    /* the place they tried is greyed out: the amount slides back, and a click there does nothing either */
    await drag(page, [640, 500], [970, 230]);
    await none("a place they've already tried can't be chosen");
    await click(page, [970, 300]);
    await none("and it can't be clicked");
    assert.deepEqual([(await saved(page)).wrong["q2-0"], await page.locator(".chipb:enabled").count()], [["bc"], 3]);
    await drag(page, [640, 500], [830, 230]);
    await waitHeard(page, "recap-9");
    await asked(page, "£360");
    await page.waitForTimeout(700);
    const b = await page.locator("#vc").boundingBox();
    await page.mouse.click(b.x + 830 / 1280 * b.width, b.y + 300 / 720 * b.height);
    await waitHeard(page, "recap-13");
    /* two amounts: the credit on the business side means the debit goes on the client side */
    await page.evaluate(() => window.__vid.jump(2));
    await asked(page, "£3,300");
    await page.waitForTimeout(700);
    await drag(page, [790, 484], [980, 240]);
    await waitHeard(page, "recap-16");
    await waitHeard(page, "c4-1");
    assert.deepEqual((await saved(page)).misses, { q2: true });
    assert.deepEqual(page.errors, []);
  });

  add("dragging works by touch on a phone, and the page stays still", async () => {
    const page = await open({ rate: 4, device: { ...devices["iPhone 13 landscape"], defaultBrowserType: undefined } });
    await page.evaluate(() => window.__vid.jump(1));
    await asked(page, "£240");
    await page.waitForTimeout(900);
    const cdp = await page.context().newCDPSession(page), b = await page.locator("#vc").boundingBox(), y0 = await page.evaluate(() => window.scrollY);
    const at = (x, y) => [{ x: b.x + x / 1280 * b.width, y: b.y + y / 720 * b.height }];
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: at(640, 500) });
    for (let k = 1; k <= 8; k++) await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: at(640 + 24 * k, 500 - 32 * k) });
    assert.equal(await page.evaluate(() => window.scrollY), y0, "the page moved under the finger");
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await waitHeard(page, "recap-9");
    assert.deepEqual(page.errors, []);
  });

  add("a hint is only shown to somebody who asks for it", async () => {
    const ready = (page) => page.waitForSelector("#qpanel .chipb:enabled, #qpanel .amt input:enabled", { timeout: 45000 });
    const page = await open({ rate: 4 });
    for (const [q, answers] of [[0, ["300", 2]], [1, [CD, 10]], [2, [TURNED, 17]]]) {
      await page.evaluate((k) => window.__vid.jump(k), q);
      await ready(page);
      assert.equal(await page.locator(".nudge").count(), 0, "no hint until they ask");
      await page.click('#qpanel .psmall:text-is("Show a hint")');
      assert.match(await page.innerText(".nudge"), /^Hint: /);
      const [bad, why] = answers;
      if (/^\d/.test(bad)) await amount(page, bad); else await press(page, bad);
      await written(page, why);
      assert.equal(await page.locator(".nudge, .hinted").count(), 0, "it makes way for the explanation");
      await ready(page);
      if (q === 1) assert.match(await page.innerText(".nudge"), /^Hint: /, "still open for the same question");
    }
    assert.deepEqual(page.errors, []);
  });

  add("the new cases and exam questions turn up a week after the lesson, and not before", async () => {
    const page = await open({ rate: 8, clock: true, init: ([p, prog]) => { if (!localStorage.getItem(p)) localStorage.setItem(p, JSON.stringify(prog)); }, arg: [PROGRESS, { ...DONE, g: 1e6, solved: [true, true, true, true, false] }] });
    await page.evaluate(() => window.__vid.jump(4));
    await page.waitForSelector("#cd-go:visible", { timeout: 45000 });
    const deck = await saved(page, DECK);
    assert.deepEqual(Object.keys(deck).filter((k) => /^(case|exam)/.test(k)), ["case1", "case2", "exam1", "exam2"]);
    const now = await page.evaluate(() => Date.now());
    for (const k of ["case1", "case2", "exam1", "exam2"]) assert.ok(deck[k].due > now + 6.9 * DAY && deck[k].due < now + 7.1 * DAY, k + " waits a week");
    assert.match(await page.innerText("#st-cards"), /4 new cases turn up here about a week after the lesson/);
    const count = +/\d+/.exec(await page.innerText("#cd-go"))[0];
    assert.equal(count, Object.keys(deck).length - 4, "they aren't counted yet");
    await page.clock.setFixedTime(new Date(now + 7.2 * DAY));
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.click("#deck-open");
    assert.equal(+/\d+/.exec(await page.innerText("#cd-go"))[0], count + 4, "a week later they're due");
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
    await amount(page, "960");
    await waitHeard(page, "recap-22");
    await back();
    await asked(page, "£240 has come off it");
    assert.equal((await heard(page)).includes("recap-22"), false, "the first step is not asked twice");
    await press(page, BC);
    await waitHeard(page, "recap-28");
    await back();
    await press(page, CHANGE);
    await waitHeard(page, "recap-32");
    await back();
    await asked(page, "He has moved £960 to pay it");
    await amount(page, "1040");
    await waitHeard(page, "recap-36");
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
      let seed = 23;
      const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      const seen = (e) => e && !e.disabled && e.offsetParent !== null;
      $("#p-script").click();
      const bar = () => { const r = $("#p-bar").getBoundingClientRect(); $("#p-bar").dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: r.left + rnd() * r.width })); };
      const any = (q) => { const l = [...document.querySelectorAll(q)].filter(seen); if (l.length) l[Math.floor(rnd() * l.length)].click(); };
      const moves = [bar, () => any("#p-play"), () => $("#screen").click(), () => any("#p-replay"), () => any("#chapters button"), () => any("#script button"),
        () => any(".chipb"), () => any(".chipb"), () => any(".chipb"), () => any(".chipb"),
        () => window.__vid.jump(Math.max(0, JSON.parse(localStorage.getItem(KEY)).solved.indexOf(false)), 3),
        () => { const f = $(".amt"); if (f) { f.querySelector("input").value = ["360", "960", "1040", "300", "5"][Math.floor(rnd() * 5)]; f.requestSubmit(); } }];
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
