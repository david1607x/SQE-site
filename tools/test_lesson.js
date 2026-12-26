/* Plays the lesson in a real browser and checks that it behaves.

   Usage: node --test tools/test_lesson.js
   To run some of them: ONLY="flashcard|deck" node --test tools/test_lesson.js
   Needs Node and Playwright with Chromium. The tests run side by side and take about two minutes.
   They cannot check Safari on an iPad: try that by hand. */
const { test } = require("node:test");
const assert = require("node:assert");
const { open, heard, saved, waitHeard, press, amount, word, decide, reason, written, inOrder, blockSound, LINES, PROGRESS, DECK, devices } = require("./play_lesson.js")("flk2-client-account");
const choose = (page, account) => press(page, (account === "client" ? "Client" : "Business") + " account");

test("the lesson", { concurrency: 4 }, async (t) => {
  const it = (name, fn) => t.test(name, { timeout: 170000 }, fn);
  const jobs = [];
  const only = process.env.ONLY && new RegExp(process.env.ONLY);
  const add = (name, fn) => { if (!only || only.test(name)) jobs.push(it(name, fn)); };

  add("the whole lesson plays in order, and all answers right makes a short deck", async () => {
    const page = await open({ rate: 14 });
    await page.evaluate(() => {
      window.clocks = [];
      const secs = (t) => t.split(":").reduce((m, x) => m * 60 + +x, 0);
      const look = setInterval(() => {
        if (document.querySelector("#st-watch").hidden) { clearInterval(look); return; }
        if (window.__vid.playing()) window.clocks.push(document.querySelector("#p-time").textContent.split(" / ").map(secs));
      }, 20);
    });
    await page.click("#p-play");
    await choose(page, "client");
    await word(page, "Bill");
    await decide(page, "stop");
    await reason(page, 1);
    await choose(page, "client");
    await decide(page, "stop");
    await reason(page, 2);
    await choose(page, "firm");
    await decide(page, "go");
    await choose(page, "firm");
    await waitHeard(page, "recap-25");
    await choose(page, "client");
    await amount(page, "400");
    await page.waitForSelector("#cd-go:visible", { timeout: 45000 });
    inOrder(await heard(page), await LINES(page));
    assert.equal(await page.evaluate(() => window.clocks.every((c, i, all) => !i || c[0] >= all[i - 1][0] - 0.01 && c[1] === all[0][1])), true, "the clock only moves forward, towards the same end");
    const last = await page.evaluate(() => window.clocks[window.clocks.length - 1]);
    assert.ok(last[1] - last[0] <= 2, `the lesson ended at ${last[0]} of ${last[1]} seconds`);
    assert.match(await page.innerText("#cd-lede"), /every question right first time/);
    assert.equal(await page.innerText("#cd-go"), "Study 17 cards");
    assert.deepEqual((await saved(page)).misses, {});
    assert.deepEqual(page.errors, []);
  });

  for (const [n, plan] of [
    { lead: 28, wrong: "go", ok: "stop", why: 30, ask: "recap-35", bad: [[0, 36], [2, 37]], good: 1, right: "recap-29", next: "c2-13" },
    { lead: 12, wrong: "go", ok: "stop", why: 32, ask: "recap-38", bad: [[0, 39], [1, 40]], good: 2, right: "recap-31", next: "c3-11" },
    { lead: 53, wrong: "stop", ok: "go", why: 34, right: "recap-33", next: "c4-9" },
  ].entries()) add(`surprise question ${n + 1}: every wrong choice is explained, then asked again`, async () => {
    const page = await open({ rate: 4, device: { ...devices["iPhone 13"], defaultBrowserType: undefined } });
    await page.evaluate((k) => window.__vid.toMid(k), n);
    await decide(page, plan.wrong);
    await written(page, plan.why);
    await decide(page, plan.ok);
    for (const [b, why] of plan.bad || []) {
      await reason(page, b);
      await written(page, why);
      assert.equal(await page.locator(".why .chipb.no:disabled").count() > 0, true);
    }
    if (plan.bad) {
      const cut = await page.$$eval(".why .chipb", (bs) => bs.some((b) => b.scrollWidth > b.clientWidth || b.scrollHeight > b.clientHeight));
      assert.equal(cut, false, "a reason does not fit on a phone");
      await reason(page, plan.good);
    }
    await waitHeard(page, plan.next);
    inOrder(await heard(page), [`recap-${plan.lead}`, `recap-${plan.why}`, ...(plan.bad ? [plan.ask, ...plan.bad.map((b) => `recap-${b[1]}`)] : []), plan.right, plan.next]);
    const p = await saved(page);
    assert.equal(p.mid[n], true);
    assert.equal(p.misses["m" + n], true);
    assert.deepEqual(page.errors, []);
  });

  for (const [i, q] of [
    { a: "client", b: "firm", why: 5, right: 1, say: 13, altWhy: 15, altRight: 14 },
    { a: "client", b: "firm", why: 4, right: 3, say: 16, altWhy: 18, altRight: 17, next: "c3-1" },
    { a: "firm", b: "client", why: 9, right: 8, say: 19, altWhy: 21, altRight: 20, next: "c4-1" },
    { a: "firm", b: "client", why: 11, right: 10, say: 22, altWhy: 24, altRight: 23, next: "recap-25" },
  ].entries()) add(`question ${i + 1}: a wrong answer is explained, then tested on a new example`, async () => {
    const page = await open({ rate: 4 });
    await page.evaluate((k) => window.__vid.jump(k), i);
    await choose(page, q.b);
    await written(page, q.why);
    await choose(page, q.a);
    await waitHeard(page, `recap-${q.say}`);
    await choose(page, "firm");
    await written(page, q.altWhy);
    await choose(page, "client");
    await waitHeard(page, `recap-${q.altRight}`);
    if (i === 0) {
      await word(page, "money");
      await written(page, 7);
      await page.waitForSelector(".blank input:enabled", { timeout: 45000 });
      await page.reload({ waitUntil: "domcontentloaded" });
      assert.equal(await page.isVisible("#p-kept"), true, "the page says the place was kept");
      await page.evaluate(() => window.__vid.rate(4));
      await page.click("#p-play");
      await word(page, "bill");
    }
    await waitHeard(page, q.next || "c2-1");
    assert.equal((await saved(page)).misses["q" + (i + 1)], true);
    assert.deepEqual(page.errors, []);
  });

  add("every line of every clip has a finished picture behind it", async () => {
    const page = await open();
    const bare = await page.evaluate(async () => {
      await document.fonts.ready;
      const out = [], cv = document.createElement("canvas"), cx = cv.getContext("2d");
      cv.width = 64; cv.height = 36;
      for (let i = 0; i < __vid.caps.length; i++) for (let k = 0; k < __vid.caps[i].length; k++) {
        const c = __vid.caps[i][k], im = new Image();
        im.src = __vid.frame(__vid.starts[i] + (c[0] + c[1]) / 2, false);
        await im.decode();
        cx.clearRect(0, 0, 64, 36); cx.drawImage(im, 0, 0, 64, 36);
        const d = cx.getImageData(0, 0, 64, 30).data;
        let holes = 0;
        for (let p = 3; p < d.length; p += 4) if (d[p] < 250) holes++;
        if (holes) out.push(`c${i + 1}-${k + 1}: ${holes} empty spots`);
      }
      return out;
    });
    assert.deepEqual(bare, []);
  });

  add("the voice says how to answer, and an answer cuts it short", async () => {
    const page = await open({ rate: 2 });
    const quietAfter = async (tip) => { const h = await heard(page); assert.notEqual(h[h.length - 1], tip); };
    await page.evaluate(() => window.__vid.jump(0));
    await waitHeard(page, "recap-41");
    assert.match(await page.evaluate(() => window.__vid.recaps[40]), /^Drag the money .* click one of the buttons/);
    await choose(page, "firm");
    await waitHeard(page, "recap-5");
    await waitHeard(page, "recap-43");
    await choose(page, "client");
    await waitHeard(page, "recap-1");
    await quietAfter("recap-43");
    await waitHeard(page, "recap-42");
    await choose(page, "client");
    await waitHeard(page, "recap-14");
    await waitHeard(page, "recap-44");
    await word(page, "bill");
    await waitHeard(page, "c2-1");
    await page.evaluate(() => window.__vid.toMid(0));
    await waitHeard(page, "recap-45");
    await decide(page, "stop");
    await waitHeard(page, "recap-46");
    await reason(page, 1);
    await waitHeard(page, "c2-13");
    inOrder(await heard(page), ["recap-41", "recap-5", "recap-43", "recap-1", "recap-13", "recap-42", "recap-14", "recap-6", "recap-44", "recap-2", "c2-1", "recap-28", "recap-45", "recap-35", "recap-46", "recap-29", "c2-13"]);
    assert.deepEqual(page.errors, []);
  });

  add("every question is written out in full while Alice tells it, and waits until she has finished", async () => {
    const page = await open({ rate: 2 });
    const looks = async (name) => {
      await page.waitForSelector("#qpanel:visible", { timeout: 45000 });
      const p = await page.evaluate(() => ({ facts: [...document.querySelectorAll(".facts li")].map((e) => e.textContent), q: document.querySelector(".qtext").textContent,
        how: document.querySelector(".how").textContent, answers: document.querySelectorAll("#qpanel .chipb, #qpanel input").length, open: document.querySelectorAll("#qpanel .chipb:enabled, #qpanel input:enabled").length }));
      assert.ok(p.facts.length >= 2 && p.facts.every((f) => /\.$/.test(f)), `${name}: what happened`);
      assert.match(p.q, /\?$/, `${name}: the question`);
      assert.match(p.how, /as soon as the question has been read out/);
      assert.ok(p.answers > 0 && p.open === 0, `${name}: the answers can be read but not chosen yet`);
      await page.waitForSelector("#qpanel .chipb:enabled, #qpanel input:enabled", { timeout: 45000 });
      assert.match(await page.innerText(".how"), /^(Drag|Click|Type)/, `${name}: how to answer`);
    };
    for (let i = 0; i < 4; i++) { await page.evaluate((k) => window.__vid.jump(k), i); await looks("question " + (i + 1)); }
    for (let n = 0; n < 3; n++) {
      await page.evaluate((k) => window.__vid.toMid(k), n);
      await looks("surprise " + (n + 1));
      assert.match(await page.evaluate((k) => window.__vid.recaps[window.__vid.mids[k].lead - 1], n), /^Let's stop there\. .+\?$/);
    }
    assert.deepEqual(page.errors, []);
  });

  add("a card can be deleted and brought back, and the count goes down", async () => {
    const page = await open({ init: (k) => { localStorage.setItem(k, window.name || JSON.stringify({ q1: { state: "new", due: 1 }, q2: { state: "new", due: 2 }, q3: { state: "new", due: 3 }, core1: { state: "new", due: 4 } })); }, arg: DECK });
    const count = () => page.innerText("#rv-count"), card = () => page.innerText("#rv-card");
    await page.click("#deck-open");
    await page.click("#cd-go");
    assert.equal(await count(), "4 to see");
    const first = await card();
    await page.click("#rv-drop");
    assert.equal(await count(), "3 to see");
    assert.notEqual(await card(), first);
    await page.click("#rv-undo");
    assert.deepEqual([await count(), await card()], ["4 to see", first], "undo puts it straight back");
    await page.click("#rv-drop");
    await page.click("#rv-show");
    await page.keyboard.press("3");
    assert.equal(await count(), "2 to see, 1 to see again");
    assert.equal(await page.isVisible("#rv-gone"), false, "the message goes once the student moves on");
    await page.click("#rv-show");
    await page.keyboard.press("4");
    assert.equal(await count(), "1 to see, 1 to see again, 1 done");
    /* it stays deleted, and can be restored from the deck */
    /* Chromium can give a reloaded page an old copy of its storage, so what was saved is carried over in the tab's name */
    await page.evaluate((k) => { window.name = localStorage.getItem(k); }, DECK);
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.click("#deck-open");
    assert.match(await page.innerText("#cd-stats"), /^3 cards/);
    await page.click("#cd-bin summary");
    await page.click("#cd-old button");
    assert.match(await page.innerText("#cd-stats"), /^4 cards/);
    assert.deepEqual(page.errors, []);
  });

  add("feedback has a box for anybody not on the list, and can be copied into a message", async () => {
    const page = await open({ init: () => localStorage.setItem("flk2-client-account-deck", JSON.stringify({ q1: { state: "new", due: 1 } })) });
    await page.click("#deck-open");
    await page.click("#cd-go");
    await page.click("#rv-show");
    await page.keyboard.press("4");
    assert.equal(await page.isVisible("#fb-other"), false);
    await page.selectOption("#fb-course", "None of the above");
    await page.fill("#fb-other", "A tutor");
    await page.click("#fb-send");
    const list = await saved(page, "flk2-client-account-feedback");
    assert.deepEqual([list[list.length - 1].course, list[list.length - 1].courseOther], ["None of the above", "A tutor"]);
    const words = await page.inputValue("#fb-copy");
    assert.match(words, /^My feedback on The Client Account\nPreparing with: A tutor\nWould use it weekly: I didn't say\nThe weakest part: I didn't say\nPoints I knew: \d of \d$/);
    await page.waitForFunction(() => document.querySelector("#fb-status").textContent);
    assert.match(await page.innerText("#fb-status"), /paste (it|them) into a message/, "it says what to do next, whether or not the browser let it copy");
    /* a browser that allows it, and then one that has no way to copy at all */
    for (const [how, said] of [["allow", /^Copied/], ["none", /didn't let us copy/]]) {
      await page.evaluate((h) => { window.pasted = null; Object.defineProperty(navigator, "clipboard", { configurable: true, value: h === "allow" ? { writeText: async (t) => { window.pasted = t; } } : undefined }); document.querySelector("#fb-status").textContent = ""; }, how);
      await page.fill("#fb-text", "The sound " + how);
      await page.click("#fb-send");
      await page.waitForFunction(() => document.querySelector("#fb-status").textContent);
      assert.match(await page.innerText("#fb-status"), said);
      assert.match(how === "allow" ? await page.evaluate(() => window.pasted) : await page.inputValue("#fb-copy"), new RegExp("The weakest part: The sound " + how));
    }
    await page.selectOption("#fb-course", "BPP");
    assert.equal(await page.isVisible("#fb-other"), false);
    assert.deepEqual(page.errors, []);
  });

  add("the first recording starts inside the tap, which Safari needs", async () => {
    const page = await open({ init: () => {
      const real = HTMLMediaElement.prototype.play;
      window.playCalls = 0;
      HTMLMediaElement.prototype.play = function () { window.playCalls++; return real.call(this); };
    } });
    const inTap = () => page.evaluate(() => { window.playCalls = 0; document.querySelector("#p-play").click(); return window.playCalls; });
    assert.equal(await inTap(), 1);
    await page.waitForTimeout(1500);
    assert.equal(await inTap(), 0);
    assert.equal(await inTap(), 1);
    assert.deepEqual(page.errors, []);
  });

  add("blocked sound stops the lesson and says so", async () => {
    const page = await open({ init: blockSound });
    await page.click("#p-play");
    await page.waitForSelector("#p-sound:visible");
    const at = (await saved(page)).g;
    await page.waitForTimeout(800);
    assert.equal((await saved(page)).g, at, "nothing plays in silence");
    assert.match(await page.innerText("#p-sound"), /blocked the sound/);
    await page.evaluate(() => { window.blocked = false; });
    await page.click("#p-retry");
    await waitHeard(page, "c1-1");
    assert.equal(await page.isVisible("#p-sound"), false);
    /* and during a question, carrying on with captions */
    await page.evaluate(() => { window.blocked = true; window.__vid.toMid(0); });
    await page.waitForSelector("#p-sound:visible");
    await page.click("#p-quiet");
    await page.waitForSelector(".chipb.stop:enabled", { timeout: 45000 });
    assert.equal(await page.isVisible("#p-sound"), false);
    assert.equal(await page.innerText("#p-narr"), "Narration off");
    assert.equal(await page.innerText("#p-full"), "Captions on");
    assert.deepEqual(page.errors, []);
  });

  add("a recording that cannot load stops the lesson and can be tried again", async () => {
    const page = await open({ rate: 4, init: () => { window.LESSON_AUDIO = { "c1-2": "missing.mp3" }; } });
    await page.click("#p-play");
    await page.waitForSelector("#p-sound:visible", { timeout: 15000 });
    assert.match(await page.innerText("#p-sound"), /couldn't load/);
    await page.click("#p-retry");
    await page.waitForSelector("#p-sound:visible", { timeout: 15000 });
    await page.evaluate(() => { window.LESSON_AUDIO = {}; });
    await page.click("#p-retry");
    await waitHeard(page, "c1-3");
    assert.deepEqual(page.errors, []);
  });

  for (const rate of [1, 2]) add(`pictures keep in step with the voice at ${rate}x`, async () => {
    const page = await open({ rate });
    await page.click("#p-play");
    const worst = await page.evaluate(() => new Promise((done) => {
      const seen = [], end = performance.now() + 9000;
      (function look() {
        const d = window.__vid.drift();
        if (d != null) seen.push(Math.abs(d));
        if (performance.now() < end) requestAnimationFrame(look); else done([seen.length, Math.max(...seen)]);
      })();
    }));
    assert.ok(worst[0] > 100, `only ${worst[0]} looks`);
    assert.ok(worst[1] < 0.15, `out by ${worst[1].toFixed(2)}s`);
  });

  add("damaged saved data is kept, reported and replaced", async () => {
    const page = await open({ init: ([p, d]) => {
      /* Chromium can give a reloaded page an old copy of its storage, so each load is set up here and counted by the tab's name */
      if (window.name === "reloaded") {
        localStorage.setItem(d, JSON.stringify({ q1: { state: "review", due: 1, ivl: 9 }, q2: { state: "review" }, q3: 7 }));
        return;
      }
      window.name = "reloaded";
      localStorage.setItem(p, "{broken");
      localStorage.setItem(d, '{"q1":{"state":"new"');
    }, arg: [PROGRESS, DECK] });
    assert.equal(await page.isVisible("#p-lost"), true);
    assert.match(await page.innerText("#p-lost"), /couldn't read your saved/);
    assert.equal(await page.evaluate((k) => localStorage.getItem(k + "-damaged"), DECK), '{"q1":{"state":"new"');
    assert.equal(await page.evaluate((k) => localStorage.getItem(k + "-damaged"), PROGRESS), "{broken");
    /* one bad card must not cost the student the others */
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.click("#deck-open");
    assert.equal(await page.innerText("#cd-stats"), "3 cards, 3 due now, 2 new");
    assert.deepEqual(page.errors, []);
  });

  add("the deck follows the clock, and retaking the lesson keeps it", async () => {
    const page = await open({ clock: true, init: ([p, d]) => {
      if (localStorage.getItem("once")) return;
      localStorage.setItem("once", "1");
      const now = Date.now(), yes = [true, true, true, true];
      localStorage.setItem(p, JSON.stringify({ g: 380, started: false, solved: yes, first: yes, tries: [1, 1, 1, 1], mid: [true, true, true], misses: { m0: true } }));
      /* a real deck holds every card. The others here aren't due for a month */
      const rest = {};
      for (const id of ["q3", "q4", "q1-1", "final", "extra9", ...Array.from({ length: 11 }, (_, i) => "core" + (i + 2))]) rest[id] = { state: "review", ivl: 30, due: now + 30 * 86400000 };
      localStorage.setItem(d, JSON.stringify({ ...rest, q1: { state: "new", due: now }, q2: { state: "review", ivl: 3, due: now + 2 * 3600000 }, core1: { state: "new", due: now, front: "My own words?" } }));
    }, arg: [PROGRESS, DECK] });
    assert.equal(await page.innerText("#deck-open"), "Open your deck (2 due)");
    await page.click("#deck-open");
    assert.equal(await page.innerText("#cd-go"), "Study 2 cards");
    await page.click("#cd-go");
    const grade = async (key, says) => {
      await page.click("#rv-show");
      assert.equal(await page.innerText(`#rv-grades button:nth-child(${key}) .iv`), says);
      await page.keyboard.press(key);
    };
    /* a card stays away for as long as its button said, even when it is the only one left */
    const waits = async (minutes) => {
      assert.match(await page.innerText("#rv-card"), new RegExp(`^Next card in ${minutes}:00`));
      await page.keyboard.press(" ");
      await page.keyboard.press("3");
      assert.equal(await page.isVisible("#rv-show"), false);
      await page.clock.runFor(minutes * 60000 - 2000);
      assert.match(await page.innerText("#rv-card"), /^Next card in 0:0[123]/);
      await page.clock.runFor(3000);
      assert.equal(await page.isVisible("#rv-show"), true, "the card came back by itself");
    };
    await grade("1", "1m");
    await grade("4", "4d");
    await waits(1);
    await grade("2", "6m");
    await waits(6);
    await grade("3", "10m");
    /* leaving does not bring it back early either */
    await page.click("#rv-later");
    assert.equal(await page.innerText("#dn-next"), "Your next card is due in 10 minutes.");
    await page.click("#dn-deck");
    assert.equal(await page.isDisabled("#cd-go"), true);
    assert.match(await page.innerText("#cd-stats"), /0 due now\. Your next card is due in 10 minutes\.$/);
    await page.clock.runFor(10 * 60000 + 1000);
    assert.equal(await page.innerText("#cd-go"), "Study 1 card");
    await page.click("#cd-go");
    await grade("3", "1d");
    assert.equal(await page.isVisible("#st-done"), true);
    assert.equal(await page.innerText("#dn-next"), "Your next card is due in 2 hours.");
    await page.click("#dn-deck");
    assert.equal(await page.innerText("#cd-go"), "Nothing due yet");
    await page.clock.runFor(2 * 3600000 + 61000);
    assert.equal(await page.innerText("#cd-go"), "Study 1 card", "a card fell due while the page was open");
    const cards = JSON.stringify(await saved(page, DECK));
    await page.click("#cd-watch");
    await page.click("#fin-retake");
    assert.equal(JSON.stringify(await saved(page, DECK)), cards, "the flashcards are untouched");
    await page.click("#p-play");
    const p = await saved(page);
    assert.deepEqual([p.solved, p.mid, p.misses], [[false, false, false, false, false], [false, false, false], {}]);
    assert.match(cards, /My own words/);
    assert.deepEqual(page.errors, []);
  });

  add("the last question wants an amount, and explains each kind of mistake", async () => {
    const page = await open({ rate: 4, device: { ...devices["iPhone 13"], defaultBrowserType: undefined } });
    await page.evaluate(() => window.__vid.jump(3));
    await choose(page, "firm");
    await waitHeard(page, "recap-25");
    await choose(page, "client");
    for (const typo of ["lots", "6,50", "6£50", "1,00,000", "12.345"]) {
      await amount(page, typo);
      assert.match(await page.innerText(".amt .hint"), /Type a number.*full stop for pence/, typo);
    }
    assert.deepEqual((await saved(page)).misses, {}, "that was a slip, not a wrong answer");
    for (const [typed, why] of [["700", 49], ["£300.00", 50]]) {
      await amount(page, typed);
      await written(page, why);
    }
    await page.waitForSelector(".amt input:enabled", { timeout: 45000 });
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.evaluate(() => window.__vid.rate(4));
    await page.click("#p-play");
    /* the third wrong amount is explained, then Alice works it through. The two from before the reload still count. */
    await amount(page, "1,000");
    await written(page, 51);
    await page.waitForSelector("#cd-go:visible", { timeout: 45000 });
    inOrder(await heard(page), ["recap-47", "recap-51", "recap-65", "recap-64", "recap-66", "c5-1", "c5-6"]);
    assert.deepEqual((await saved(page)).misses, { amount: true });
    assert.ok((await saved(page, DECK)).extra10, "an extra card on the point they missed");
    assert.match(await page.innerText("#cd-more"), /few times client money can stay out/);
    assert.deepEqual(page.errors, []);
  });

  add("a finished lesson asks whether to retake it or look back", async () => {
    /* saved before the lesson had a summary, so there are four clips and not five */
    const page = await open({ rate: 4, init: (p) => {
      if (localStorage.getItem(p)) return;
      localStorage.setItem(p, JSON.stringify({ g: 30, started: true, solved: [true, true, true, true], first: [true, true, true, true], tries: [1, 1, 1, 1], mid: [true, true, true], misses: {} }));
    }, arg: PROGRESS });
    const tap = async (f) => { const b = await page.locator("#p-bar").boundingBox(); await page.mouse.click(b.x + b.width * f, b.y + b.height / 2); };
    assert.equal(await page.isVisible("#p-fin"), true);
    assert.equal(await page.isVisible("#p-kept"), false, "one message at a time");
    await page.click("#fin-look");
    await page.waitForFunction(() => window.heard.length > 0);
    assert.equal(await page.isVisible("#p-fin"), false);
    assert.match(await page.innerText("#p-look"), /questions won't come up/);
    const st = await page.evaluate(() => window.__vid.starts[1] / window.__vid.total);
    await tap(st - 0.01);
    await waitHeard(page, "c2-1");
    assert.equal(await page.locator(".chipb").count(), 0, "no question at the end of clip 1");
    await tap(await page.evaluate(() => (window.__vid.midTime(0) - 6) / window.__vid.total));
    await waitHeard(page, "c2-13");
    assert.equal((await heard(page)).includes("recap-28"), false, "Theo's surprise question stays away too");
    await page.reload({ waitUntil: "domcontentloaded" });
    assert.equal(await page.isVisible("#p-fin"), true, "it asks again next time");
    await page.click("#fin-retake");
    await waitHeard(page, "c1-1");
    assert.deepEqual([await page.isVisible("#p-fin"), await page.isVisible("#p-look")], [false, false]);
    await tap(0.8);
    assert.equal(await page.isVisible("#p-nope"), true, "skipping ahead is off again");
    assert.deepEqual((await saved(page)).solved, [false, false, false, false, false]);
    assert.deepEqual(page.errors, []);
  });

  add("closing the page while Alice is talking loses nothing", async () => {
    const page = await open({ rate: 4 });
    const back = async () => {
      await page.reload({ waitUntil: "domcontentloaded" });
      await page.reload({ waitUntil: "domcontentloaded" });
      await page.evaluate(() => window.__vid.rate(4));
      await page.click("#p-play");
    };
    /* right first time: straight on to the next question */
    await page.evaluate(() => window.__vid.jump(0));
    await choose(page, "client");
    await waitHeard(page, "recap-1");
    await back();
    await page.waitForSelector(".blank input", { timeout: 45000 });
    /* right after a mistake: the new example is still to come */
    await page.evaluate(() => window.__vid.jump(1));
    await choose(page, "firm");
    await waitHeard(page, "recap-4");
    await choose(page, "client");
    await waitHeard(page, "recap-3");
    await back();
    await waitHeard(page, "recap-16");
    await choose(page, "client");
    await waitHeard(page, "recap-17");
    await back();
    await waitHeard(page, "c3-1");
    assert.equal((await heard(page)).some((n) => n.startsWith("recap")), false, "not asked twice");
    assert.deepEqual(page.errors, []);
  });

  add("closing the page after stopping Theo, or after the last answer, loses nothing", async () => {
    const page = await open({ rate: 4 });
    const DAYS = Date.now() + 4 * 86400000;
    await page.evaluate(([k, due]) => {
      localStorage.setItem(k, JSON.stringify({ q1: { state: "review", due, ivl: 4, ease: 2.5, step: 1 } }));
    }, [DECK, DAYS]);
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.evaluate(() => { window.__vid.rate(4); window.__vid.toMid(0); });
    await decide(page, "stop");
    await reason(page, 1);
    await waitHeard(page, "recap-29");
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.evaluate(() => window.__vid.rate(4));
    await page.click("#p-play");
    await waitHeard(page, "c2-13");
    assert.equal((await heard(page)).includes("recap-28"), false, "not asked twice");
    await page.evaluate(() => window.__vid.jump(3));
    await choose(page, "firm");
    await waitHeard(page, "recap-25");
    await choose(page, "firm");
    await waitHeard(page, "recap-27");
    await choose(page, "client");
    await amount(page, "400");
    await waitHeard(page, "recap-48");
    await page.reload({ waitUntil: "domcontentloaded" });
    assert.deepEqual([await page.isVisible("#p-kept"), await page.isVisible("#p-fin")], [true, false], "the summary is still to come");
    assert.equal(await page.isVisible("#deck-open"), true, "but the flashcards are ready");
    const deck = await saved(page, DECK);
    assert.equal(deck.q1.due, DAYS, "a card already being studied keeps its time");
    assert.ok(deck.extra1 && deck.q4, "new cards joined it");
    assert.deepEqual(page.errors, []);
  });

  add("start again, part way through, asks the questions again", async () => {
    const page = await open({ init: (p) => {
      if (localStorage.getItem("once")) return;
      localStorage.setItem("once", "1");
      localStorage.setItem(p, JSON.stringify({ g: 150, started: true, solved: [true, false, false, false], first: [false, null, null, null], tries: [2, 0, 0, 0], mid: [false, false, false], misses: { q1: true } }));
    }, arg: PROGRESS });
    assert.equal(await page.isVisible("#retake"), false, "one way to start again at a time");
    await page.click("#p-again");
    await waitHeard(page, "c1-1");
    await page.click("#p-play");
    const p = await saved(page);
    assert.deepEqual([p.g < 5, p.solved[0], p.misses], [true, false, {}]);
    /* paused after a question, the button is offered instead */
    await page.evaluate(() => window.__vid.jump(1));
    await page.click("#p-play");
    assert.equal(await page.isVisible("#retake"), true);
    assert.deepEqual(page.errors, []);
  });

  add("nobody can skip ahead, and looking back always works", async () => {
    const page = await open({ rate: 2, device: { ...devices["iPad (gen 7) landscape"], defaultBrowserType: undefined }, init: () => {
      /* Some browsers ignore a jump inside a recording that has not loaded. The lesson must not rely on it. */
      const real = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, "currentTime");
      Object.defineProperty(HTMLMediaElement.prototype, "currentTime", { get() { return real.get.call(this); }, set() {} });
    } });
    const bar = async (part) => { const b = await page.locator("#p-bar").boundingBox(); await page.mouse.click(b.x + b.width * part, b.y + 3); };
    const now = () => page.evaluate(() => document.querySelector("#p-time").textContent.split(" ")[0]);
    await page.click("#p-play");
    await waitHeard(page, "c1-3");
    const far = await page.evaluate(() => window.__vid.far());
    for (const part of [0.15, 0.5, 0.99]) await bar(part);
    await page.keyboard.press("ArrowRight");
    assert.equal(await page.isVisible("#p-nope"), true);
    assert.ok((await page.evaluate(() => window.__vid.far())) < far + 3, "a tap must not move the lesson on");
    assert.equal(await page.isVisible("#qpanel"), false);
    await page.click("#p-script");
    assert.equal(await page.locator("#script button:enabled").count() < 5, true, "later lines cannot be jumped to");
    /* back, and the voice starts with the picture */
    await bar(0.02);
    assert.equal(await now(), "0:06");
    const gaps = await page.evaluate(() => new Promise((done) => {
      const seen = [], end = performance.now() + 1500; /* looked at just after each frame is drawn, as a student sees it */
      (function look() {
        const d = window.__vid.drift();
        if (d != null) seen.push(Math.abs(d));
        if (performance.now() < end) requestAnimationFrame(look); else done(seen.sort((a, b) => a - b));
      })();
    }));
    assert.ok(gaps.length > 5 && gaps[gaps.length >> 1] < 0.15, `voice and picture out by ${gaps[gaps.length >> 1]}s`);
    assert.equal(await page.isVisible("#p-nope"), false);
    /* look back during a question: it is asked again, and nothing after it has opened */
    await page.evaluate(() => { window.__vid.rate(8); window.__vid.jump(1); });
    await page.waitForSelector(".chipb", { timeout: 45000 });
    await bar(await page.evaluate(() => (window.__vid.starts[1] + 20) / window.__vid.total));
    assert.equal(await page.isVisible("#qpanel"), false);
    await bar(0.9);
    assert.equal(await page.isVisible("#p-nope"), true);
    await page.waitForSelector(".chipb", { timeout: 60000 });
    assert.deepEqual((await saved(page)).solved, [true, false, false, false, false]);
    assert.deepEqual(page.errors, []);
  });

  add("tapping everything at random never breaks the lesson", async () => {
    const page = await open({ rate: 2 });
    await page.click("#p-play");
    const bad = await page.evaluate(async () => {
      const $ = (q) => document.querySelector(q), wait = (ms) => new Promise((r) => setTimeout(r, ms)), bad = [];
      let seed = 7;
      const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      const seen = (e) => e && !e.disabled && e.offsetParent !== null;
      $("#p-script").click();
      const bar = () => { const r = $("#p-bar").getBoundingClientRect(); $("#p-bar").dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: r.left + rnd() * r.width })); };
      const any = (q) => { const l = [...document.querySelectorAll(q)].filter(seen); if (l.length) l[Math.floor(rnd() * l.length)].click(); };
      const moves = [bar, bar, () => any("#p-play"), () => $("#screen").click(), () => any("#p-replay"), () => any("#chapters button"), () => any("#script button"),
        () => any(".chipb"), () => any(".chipb"), () => { const f = $(".blank:not(.amt)"); if (f) { f.querySelector("input").value = rnd() > 0.5 ? "bill" : "fee"; f.requestSubmit(); } },
        () => { const f = $(".amt"); if (f) { f.querySelector("input").value = rnd() > 0.5 ? "400" : "700"; f.requestSubmit(); } },
        () => document.dispatchEvent(new KeyboardEvent("keydown", { key: rnd() > 0.5 ? "ArrowLeft" : "ArrowRight", bubbles: true }))];
      let before = window.__vid.far();
      for (let n = 0; n < 260; n++) {
        moves[Math.floor(rnd() * moves.length)]();
        await wait(40 + rnd() * 160);
        const far = window.__vid.far(), st = JSON.parse(localStorage.getItem("flk2-client-account-progress"));
        const u = st.solved.indexOf(false), end = u < 0 ? window.__vid.total : window.__vid.starts[u] + window.__vid.durs[u];
        if (far > end + 0.01) bad.push(`move ${n}: past an unanswered question`);
        if (far < before - 0.01) bad.push(`move ${n}: forgot how far it got`);
        if (far > before + 45) bad.push(`move ${n}: jumped ahead`);
        if (!$("#qpanel").hidden && !($(".facts li") && $(".qtext").textContent)) bad.push(`move ${n}: a question without its words`);
        before = far;
      }
      return bad;
    });
    assert.deepEqual(bad, []);
    assert.deepEqual(page.errors, []);
    /* and it still plays */
    await page.evaluate(() => { window.heard = []; window.__vid.jump(0, 20); });
    await page.waitForSelector(".chipb", { timeout: 60000 });
  });

  add("the lesson opens and plays even if its font never arrives", async () => {
    const page = await open({ stuck: true });
    await page.click("#p-play");
    await waitHeard(page, "c1-1");
    assert.deepEqual(page.errors, []);
  });

  add("a full browser store is reported", async () => {
    const page = await open();
    await page.evaluate(() => { Storage.prototype.setItem = () => { throw new Error("full"); }; });
    await page.click("#p-play");
    await page.waitForSelector("#p-unsaved:visible", { timeout: 15000 });
  });

  await Promise.all(jobs);
});
