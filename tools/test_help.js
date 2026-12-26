/* Checks the help for somebody who keeps getting it wrong, and the list flashcards, in every built lesson.

   Usage: node --test tools/test_help.js
   To run some of them: ONLY="ledger|list" node --test tools/test_help.js
   Needs Node and Playwright with Chromium. Takes about two minutes.
   This part of the player is the same code in every lesson (tools/check.py makes sure of that), so add each new lesson to LESSONS below. */
const { test } = require("node:test");
const assert = require("node:assert");
const play = require("./play_lesson.js");

/* For each lesson: a question with an amount or a choice, answered wrongly until Alice steps in. how and later are the two shared lines.
   first and second are [wrong answers, the recording that works it through]. next is where the lesson carries on. */
const LESSONS = {
  "flk2-client-account": { clip: 1, key: "q2", how: 65, later: 66, type: "choice", first: "Business account", good: "Client account", work: 58, next: "c3-1", point: "Money held for other people",
    lists: ["core10", "core11"], steps: "Collect the person's money", src: "c2-1" },
  "flk2-money-coming-in": { clip: 1, key: "q2", how: 65, later: 66, type: "amount", first: ["7", "8", "9"], good: "650", work: 59, next: "c3-1", point: "Splitting a payment that's for two things",
    lists: ["core10", "core9"], steps: "Work out how much of it pays the bill", src: "c2-1" },
  "flk2-money-going-out": { clip: 1, key: "q2", how: 72, later: 73, type: "amount", first: ["7", "8", "9"], good: "2500", work: 78, next: "c3-1", point: "Spending no more than the firm holds for that client",
    lists: ["core5", "core1"], steps: "Try to return the money, with reasonable steps to find the client", src: "c3-1" },
  "flk2-ledger": { clip: 0, key: "q1", how: 64, later: 65, type: "amount", first: ["7", "8", "9"], good: "600", work: 56, next: "c2-1", point: "What the pages should add up to",
    lists: ["core13", "core12"], steps: "Decide whose money it is. That picks the client side or the business side", src: "c4-1" },
  "flk2-bills-and-vat": { clip: 0, key: "q1", how: 65, later: 66, type: "amount", first: ["7", "8", "9"], good: "360", work: 67, next: "c2-1", point: "Working out a bill with VAT",
    lists: ["core6", "core4"], steps: "Send the client the bill with VAT added, or tell them in writing what the work came to", src: "c3-1" },
};
const kits = Object.fromEntries(Object.keys(LESSONS).map((l) => [l, play(l)]));
const DONE = { g: 0, far: 9999, started: true, solved: [true, true, true, true, true], first: [true, true, true, true], tries: [1, 1, 1, 1], mid: [true, true, true, true], task: 0, misses: {}, captions: false, narration: true };

test("help when somebody is stuck, and list cards", { concurrency: 3 }, async (t) => {
  const jobs = [], only = process.env.ONLY && new RegExp(process.env.ONLY);
  for (const [name, L] of Object.entries(LESSONS)) {
    const { open, heard, saved, waitHeard, press, amount, inOrder, PROGRESS, DECK } = kits[name];
    const add = (what, fn) => { if (!only || only.test(name + " " + what)) jobs.push(t.test(`${name}: ${what}`, { timeout: 170000 }, fn)); };
    /* Open a finished lesson, with these cards due and the rest resting. */
    const finished = (over, due, extra = {}) => open({ rate: 6, init: ([p, d, prog, ids, ex]) => {
      if (sessionStorage.ready) return;
      sessionStorage.ready = 1;
      const deck = {}, far = { state: "review", due: 9e12, ivl: 5 };
      for (const q of ["q1", "q2", "q3", "q4", "q1-1"]) deck[q] = far;
      for (let i = 1; i < 20; i++) deck["core" + i] = deck["extra" + i] = far;
      ids.forEach((id, i) => { deck[id] = { state: "new", due: 1 + i, ...ex }; });
      localStorage.setItem(p, JSON.stringify(prog)); localStorage.setItem(d, JSON.stringify(deck));
    }, arg: [PROGRESS, DECK, { ...DONE, ...over }, due, extra] });

    add("nobody can get stuck, and a point they missed twice comes back at the end", async () => {
      const page = await open({ rate: 6 });
      const button = async (words) => { await page.waitForSelector(".help .psmall", { timeout: 45000 }); await page.click(`.help .psmall:text-is("${words}")`); };
      await page.evaluate((k) => window.__vid.jump(k), L.clip);
      if (L.type === "amount") {
        assert.equal(await page.locator(".help").count(), 0, "no help before they've tried");
        for (const n of L.first) await amount(page, n);
        await waitHeard(page, "recap-" + L.how);
      } else {
        await press(page, L.first);
        await page.waitForSelector(".chipb.no:disabled", { timeout: 45000 });
        assert.equal(await page.innerText(".chipb.no"), L.first, "the answer they tried is crossed out");
        await press(page, L.good);
      }
      /* the new example goes wrong too, so they ask to be shown */
      await page.waitForFunction(() => /^A new example/.test(document.querySelector("#qpanel").textContent) && document.querySelector(".chipb:enabled, .amt input:enabled"), null, { timeout: 45000 });
      if (L.type === "amount") await amount(page, "7"); else await press(page, L.first);
      await button("Show me how");
      await waitHeard(page, "recap-" + L.work);
      await waitHeard(page, L.next);
      inOrder(await heard(page), ["recap-" + L.how, "recap-" + L.work, "recap-" + L.later, L.next]);
      const p = await saved(page);
      assert.deepEqual([p.misses, p.hard], [{ [L.key]: true }, { [L.key]: 2 }]);
      assert.deepEqual(page.errors, []);
    });

    add("watching that part again comes back to the same question, with what they tried", async () => {
      const page = await open({ rate: 6 });
      await page.evaluate((k) => window.__vid.jump(k), L.clip);
      for (let n = 0; n < 2; n++) {
        if (L.type === "amount") { await amount(page, L.first[n]); continue; }
        if (n) await page.waitForFunction(() => /^A new example/.test(document.querySelector("#qpanel").textContent), null, { timeout: 45000 });
        await press(page, L.first);
        if (!n) await press(page, L.good);
      }
      await page.waitForSelector(".help .psmall", { timeout: 45000 });
      const facts = await page.innerText(".facts");
      await page.click('.help .psmall:text-is("Watch that part again")');
      await waitHeard(page, `c${L.clip + 1}-1`);
      assert.equal(await page.isVisible("#qpanel"), false, "the question waits while they watch");
      await page.evaluate(() => window.__vid.rate(16));
      await page.waitForSelector(".help .psmall", { timeout: 60000 });
      assert.equal(await page.innerText(".facts"), facts, "the same question, with the help still there");
      assert.deepEqual(page.errors, []);
    });

    add("a hard point can be watched and tried again from the deck page", async () => {
      const page = await finished({ first: [0, 1, 2, 3].map((i) => i !== L.clip), misses: { [L.key]: true }, hard: { [L.key]: 2 } }, ["q1"]);
      await page.click("#deck-open");
      const row = () => page.locator("#cd-sum li", { hasText: L.point }).innerText();
      assert.match(await row(), /Worth another look/);
      await page.click("#cd-sum li button");
      await waitHeard(page, `c${L.clip + 1}-1`);
      assert.equal(await page.isVisible("#p-look"), false, "it doesn't say the questions won't come up");
      await page.evaluate(() => window.__vid.rate(16));
      if (L.type === "amount") await amount(page, L.good); else await press(page, L.good);
      await page.waitForSelector("#cd-go:visible", { timeout: 45000 });
      assert.match(await row(), /You've got this now/);
      const p = await saved(page);
      assert.deepEqual([p.solved, p.mid.every(Boolean), p.hard], [DONE.solved, true, { [L.key]: "got" }]);
      /* leaving half way changes nothing, and the lesson is still finished */
      assert.equal(await page.locator("#cd-sum li button").count(), 0);
      assert.deepEqual(page.errors, []);
    });

    add("a second tab never loses the student's place, with captions on", async () => {
      const page = await open({ rate: 4 });
      const until = (secs) => page.waitForFunction((s) => { const [m, x] = document.querySelector("#p-time").textContent.split(" / ")[0].split(":"); return m * 60 + +x >= s; }, secs, { timeout: 45000 });
      if (await page.innerText("#p-full") === "Captions off") await page.click("#p-full");
      await page.click("#p-play");
      await until(6);
      await page.click("#p-play");
      const kept = await saved(page);
      assert.ok(kept.g > 5 && kept.captions, "the place and the captions were saved");
      /* open it twice more, and leave each one without touching it */
      for (let n = 0; n < 2; n++) {
        const tab = await page.context().newPage();
        await tab.goto(page.url(), { waitUntil: "domcontentloaded" });
        await tab.waitForFunction(() => window.__vid);
        assert.equal(await tab.isVisible("#p-kept"), true, "tab " + (n + 2) + " says the place was kept");
        assert.deepEqual(await saved(page), kept, "opening a tab changes nothing");
      }
      /* the first tab gets further, and then a tab nobody has touched is hidden */
      const [, idle] = page.context().pages();
      await page.click("#p-play");
      await until(12);
      await page.click("#p-play");
      const further = await saved(page);
      assert.ok(further.g > kept.g, "the first tab got further");
      await idle.evaluate(() => { Object.defineProperty(document, "hidden", { get: () => true }); document.dispatchEvent(new Event("visibilitychange")); });
      assert.deepEqual(await saved(page), further, "a tab nobody has touched doesn't save its older place");
      assert.deepEqual(page.errors, []);
    });

    add("a list card with steps comes one at a time, and a set comes all at once", async () => {
      const page = await finished({}, L.lists);
      await page.click("#deck-open");
      await page.click("#cd-go");
      const slots = await page.locator(".lst li").count();
      assert.ok(slots >= 3 && await page.locator(".lst button").count() === 0, "the list is empty to begin with");
      assert.equal(await page.innerText("#rv-show"), "Show the first one");
      await page.click("#rv-show");
      assert.equal(await page.innerText(".lst button"), L.steps);
      assert.equal(await page.isVisible("#rv-grades"), false, "no grade until the whole list is showing");
      for (let i = 1; i < slots; i++) await page.keyboard.press("Space");
      assert.equal(await page.isVisible("#rv-grades"), true);
      for (let i = 0; i < slots; i++) await page.click(`.lst button >> nth=${i}`);
      assert.match(await page.innerText(".lst .hint"), new RegExp(`You remembered ${slots} of ${slots}`));
      assert.equal(await page.innerText(".grades .rec .g"), "Good", "all of them suggests Good");
      await page.click(".lst button >> nth=0");
      assert.equal(await page.innerText(".grades .rec .g"), "Hard", "most of them suggests Hard");
      await page.keyboard.press("3");
      /* the second card is a set. It can be swapped to one at a time, and the choice is kept. */
      assert.equal(await page.innerText("#rv-show"), "Show the list");
      assert.match(await page.innerText(".lst .hint"), /in any order/);
      await page.click("#rv-mode");
      assert.equal(await page.innerText("#rv-show"), "Show the first one");
      assert.equal((await saved(page, DECK))[L.lists[1]].mode, "one");
      await page.click("#rv-mode");
      await page.click("#rv-show");
      assert.equal(await page.locator(".lst button").count(), await page.locator(".lst li").count(), "the whole list at once");
      assert.equal(await page.locator(".grades .rec").count(), 0, "nothing is suggested until they tick");
      /* the list can be edited, with one item on each line */
      await page.click("#rv-edit");
      assert.match(await page.innerText("#rv-tip"), /its own line/);
      await page.fill("#rv-back", "One thing\n\nAnother thing");
      await page.click("#rv-save");
      assert.equal(await page.locator(".lst li").count(), 2);
      assert.deepEqual(page.errors, []);
    });

    add("a card that keeps coming back rests until tomorrow, and points to its part of the lesson", async () => {
      const page = await finished({}, [L.lists[0], "q1"], { again: 3 });
      await page.click("#deck-open");
      await page.click("#cd-go");
      while (await page.isVisible("#rv-show")) await page.click("#rv-show");
      assert.equal(await page.innerText("[data-g='0'] .iv"), "1d", "the button says so first");
      await page.click("[data-g='0']");
      assert.equal(await page.isVisible("#rv-stuck"), true);
      const m = (await saved(page, DECK))[L.lists[0]];
      assert.ok(m.due - Date.now() > 8e7 && m.again === 0, "it starts afresh tomorrow");
      await page.click("#rv-show");
      await page.click("[data-g='3']");
      assert.match(await page.innerText("#dn-tired"), /One card kept catching you out/);
      await page.click("#dn-tired button");
      await waitHeard(page, L.src);
      assert.deepEqual(page.errors, []);
    });
  }
  await Promise.all(jobs);
});
