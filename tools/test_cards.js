/* The flashcards that change: their figures, and answering them. Run: node --test tools/test_cards.js
   ONLY="pattern" runs only the tests whose names match. */
const { test } = require("node:test"), assert = require("node:assert/strict"), { chromium, devices } = require("playwright"), path = require("node:path");
const SITE = "file://" + path.join(__dirname, "..", "prototype") + "/", DAY = 86400000, NOW = Date.parse("2027-01-05T10:00:00Z");
const IN = "flk2-client-account", MI = "flk2-money-coming-in", OUT = "flk2-money-going-out", LED = "flk2-ledger", VAT = "flk2-bills-and-vat";
/* Each sum worked out again from the figures in the question, in the order they're written. This is on its own, so a mistake in a card's own working shows up. */
const WORKED = {
  [IN + "/extra10"]: [[/bill for/, (held, bill) => [bill]]],
  [MI + "/q2"]: [[/How much/, (all, paid) => [paid, all - paid]]],
  [MI + "/extra4"]: [[/How much/, (bill, all) => [all - bill]]],
  [MI + "/extra10"]: [[/hasn't paid yet/, (all, paid, rest) => (assert.equal(all, paid + rest), [paid, rest])], [/already paid with its own money/, (all, paid, rest) => (assert.equal(all, paid + rest), [all, 0])]],
  [OUT + "/q2"]: [[/the most/, (all, theirs) => (assert.ok(all > theirs), [theirs])]],
  [OUT + "/extra8"]: [[/hasn't had a bill/, () => [0]], [/has sent the client a bill/, (work, held, bill) => (assert.ok(held > work && bill === work), [work])]],
  [LED + "/extra1"]: [[/two clients/, (all, one) => [all - one]]],
  [LED + "/extra10"]: [[/covered balance/, (paid, fee) => [paid - fee]]],
  [VAT + "/q1"]: [[/How much is the bill/, (fee) => [fee * 120 / 100]]],
  [VAT + "/q4"]: [[/comes down/, (bill, now, held) => (assert.ok(now < bill && bill < held), [now])]],
  [VAT + "/core5"]: [[/plus VAT/, (held, fee) => (assert.ok(held > fee * 120 / 100), [fee * 120 / 100])]],
  [VAT + "/core8"]: [[/off its fee/, (off) => [off * 120 / 100]]],
  [VAT + "/extra6"]: [[/credit note/, (bill, cut) => [bill - cut]]],
  [VAT + "/extra7"]: [[/comes down/, (was, now) => (assert.ok(now < was), [now * 120 / 100])]],
  [VAT + "/case1"]: [[/printer/, (work, held) => [0, work * 120 / 100, held - work * 120 / 100]]],
  [VAT + "/case2"]: [[/already had a bill/, (all, fee) => (assert.ok(all > fee * 120 / 100), [fee * 120 / 100])]],
};
const amounts = (s) => (s.match(/£[\d,]+/g) || []).map((x) => +x.replace(/[£,]/g, ""));

test("the flashcards that change", { concurrency: 4 }, async (t) => {
  const browser = await chromium.launch(), jobs = [], only = process.env.ONLY && new RegExp(process.env.ONLY);
  const add = (name, fn) => { if (!only || only.test(name)) jobs.push(t.test(name, { timeout: 60000 }, fn)); };
  /* A home page with one card due, unless more is asked for. */
  async function open(card, m = { state: "new" }, device) {
    const page = await (await browser.newContext(device || { viewport: { width: 1180, height: 820 } })).newPage(), [lesson, id] = card.split("/");
    page.errors = [];
    page.on("pageerror", (e) => page.errors.push(e.message));
    await page.route(/fonts\./, (r) => r.abort());
    await page.clock.install({ time: new Date(NOW) });
    await page.addInitScript(([l, i, m]) => { if (!localStorage.getItem(l + "-deck")) localStorage.setItem(l + "-deck", JSON.stringify({ [i]: { due: 1, ...m } })); }, [lesson, id, m]);
    await page.goto(SITE + "index.html", { waitUntil: "domcontentloaded" });
    page.saved = () => page.evaluate(([l, i]) => JSON.parse(localStorage.getItem(l + "-deck"))[i], [lesson, id]);
    return page;
  }
  /* Every card as it comes up, sixty times over. And every: each set of figures it could ever have, in each of its versions. */
  const dealt = async () => { const page = await open(VAT + "/q1"); return page.evaluate(() => {
    const plain = (d) => ({ front: d.front, back: d.back, ask: d.ask && d.ask.map((a) => a.n), slips: d.slips, options: d.options, a: d.a });
    return ALL.map((c) => ({ name: c.name, changes: changes(c), all: Array.from({ length: 60 }, (_, n) => plain(dealt(c, n))),
      every: [c].concat(c.also || []).flatMap((w) => Object.keys(c.sums || {}).reduce((sets, k) => sets.flatMap((v) => c.sums[k].map((x) => ({ ...v, [k]: x }))), [{}]).map((v) => plain(worded(c, w, v, 0)))) })); }); };

  add("every version of every card adds up, and reads properly", async () => {
    const cards = await dealt(), changing = cards.filter((c) => c.changes);
    assert.ok(changing.length > 35, "there are " + changing.length);
    assert.deepEqual(cards.filter((c) => c.all[0].ask).map((c) => c.name).sort(), Object.keys(WORKED).sort(), "every sum is worked out again here");
    for (const c of cards) [...c.all, ...c.every].forEach((d, n) => {
      const words = [d.front, d.back, ...(d.slips || []).map((s) => s.why), ...(d.options || []).flat()].join(" "), at = `${c.name}, time ${n + 1}: ${d.front}`;
      assert.doesNotMatch(words.replace(/\{\{.+?\}\}/g, ""), /[{}]|NaN|undefined|null|£-|£0\b|£\d+\.\d/, at);
      assert.ok(amounts(words).every((x) => x % 5 === 0), at);
      if (!c.changes) { assert.equal(d.front, c.all[0].front); return; }
      if (n && n < 60) assert.notEqual(d.front, c.all[n - 1].front, "it's different from last time: " + at);
      if (!d.ask) return;
      const [, work] = WORKED[c.name].find((w) => w[0].test(d.front)) || assert.fail(at), right = work(...amounts(d.front));
      assert.deepEqual(d.ask, right, at);
      const said = amounts(d.back);
      for (const x of right) assert.ok(x === 0 || said.includes(x), "the answer says £" + x + ". " + at);
      const slips = d.slips.map((s) => s.n.join());
      assert.ok(!slips.includes(right.join()), "a mistake is never the right answer: " + at);
      assert.equal(new Set(slips).size, slips.length, "each mistake has its own reason: " + at);
      assert.ok(d.slips.length && d.slips.every((s) => s.n.length === right.length && s.n.every((x) => Number.isFinite(x))), at);
    });
  });

  add("both versions of a card come up, and the exam's five answers move about", async () => {
    const cards = await dealt(), of = (name) => cards.find((c) => c.name === name).all;
    for (const [name, a, b] of [[IN + "/q1", /^Client account/, /^Business account/], [LED + "/q2", /^Debit/, /^Credit/], [OUT + "/case1", /^No/, /^Yes/]]) {
      const backs = of(name).map((d) => d.back);
      assert.ok(backs.filter((x) => a.test(x)).length > 15 && backs.filter((x) => b.test(x)).length > 15, name);
    }
    for (const name of [VAT + "/exam1", VAT + "/exam2"]) {
      const all = of(name), letters = new Set(all.map((d) => d.a));
      assert.equal(letters.size, 5, name);
      for (const d of all) assert.equal(new Set(d.options.map((o) => o[0])).size, 5, "five different answers");
    }
    for (const d of of(VAT + "/exam1")) { const [held, fee, off] = amounts(d.front.replace("20%", "")); assert.equal(amounts(d.options[d.a][0])[0], (fee - off) * 120 / 100); assert.ok(held > fee * 120 / 100); }
    for (const d of of(VAT + "/exam2")) { const off = amounts(d.front)[2]; assert.deepEqual(amounts(d.options[d.a][0]), [off * 120 / 100, off, off / 5]); }
  });

  add("a right amount is marked, and they say how they found it", async () => {
    const page = await open(VAT + "/q1");
    await page.click("#hm-go");
    assert.match(await page.innerText(".fc .front"), /fee is £500/, "the first time, it's as it was written");
    assert.equal(await page.evaluate(() => document.activeElement.tagName), "INPUT", "somebody with a keyboard can type straight away");
    await page.keyboard.type("600");
    assert.equal(await page.locator("#rv-grades").isVisible(), false, "a number in the box doesn't press a button");
    await page.keyboard.press("Enter");
    assert.equal(await page.innerText(".fwhy b"), "That's right.");
    assert.match(await page.innerText("#rv-card"), /£600\.\s+That's £500 for the work and £100 of VAT\./);
    assert.deepEqual(await page.locator("#rv-grades button:visible .g").allInnerTexts(), ["Hard", "OK", "Easy"]);
    assert.ok((await page.locator("#rv-grades button:visible .iv").allInnerTexts()).every((x) => /\d/.test(x)), "each has its time");
    await page.keyboard.press("1");
    assert.equal(await page.locator("#rv-grades").isVisible(), true, "Forgot isn't there to press");
    await page.keyboard.press("4");
    const m = await page.saved();
    assert.equal(Math.round((m.due - NOW) / DAY), 4);
    assert.equal(m.seen, 1);
    assert.deepEqual(page.errors, []);
  });

  add("a wrong amount is explained, and comes back in a minute with new figures", async () => {
    const page = await open(VAT + "/q1", undefined, { ...devices["iPhone 13"], defaultBrowserType: undefined });
    await page.click("#hm-go");
    assert.notEqual(await page.evaluate(() => document.activeElement.tagName), "INPUT", "the keyboard doesn't jump up on a phone");
    await page.fill(".sum input", "six hundred");
    await page.click(".sum .btn");
    assert.match(await page.innerText(".sum .hint"), /Type a number/);
    await page.fill(".sum input", "£500");
    await page.click(".sum .btn");
    assert.match(await page.innerText(".fwhy"), /Not quite\.\s+That's the fee without the VAT\./);
    assert.match(await page.innerText("#rv-card"), /£600\./, "and it shows the working");
    assert.equal(await page.locator(".sum input").isDisabled(), true);
    assert.deepEqual(await page.locator("#rv-grades button:visible").allInnerTexts().then((x) => x.map((s) => s.replace(/\s+/g, " "))), ["Next card 1 min"]);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, "it fits a phone");
    await page.click("#rv-grades button:visible");
    await page.clock.runFor(61000);
    const front = await page.innerText(".fc .front");
    assert.match(front, /^A law firm's fee is £[\d,]+\. How much is the bill/);
    assert.doesNotMatch(front, /£500/);
    await page.fill(".sum input", "1");
    await page.click(".sum .btn");
    assert.equal(await page.locator(".fwhy p").count(), 0, "a stray amount just gets the working");
    assert.deepEqual(page.errors, []);
  });

  add("they can see the answer without typing, and grade it themselves", async () => {
    const page = await open(MI + "/q2");
    await page.click("#hm-go");
    assert.deepEqual(await page.locator(".sum label").evaluateAll((l) => l.map((x) => x.firstChild.textContent)), ["Business account", "Client account"]);
    await page.click("#rv-show");
    assert.equal(await page.locator(".sum").count(), 0);
    assert.match(await page.innerText(".fc .back"), /£600 goes in the business account/);
    assert.equal(await page.locator("#rv-grades button:visible").count(), 4);
  });

  add("two amounts are marked one by one", async () => {
    const page = await open(MI + "/q2");
    await page.click("#hm-go");
    await page.fill(".sum input >> nth=0", "600");
    await page.click(".sum .btn");
    assert.equal(await page.locator(".fwhy").count(), 0, "both are needed");
    await page.fill(".sum input >> nth=1", "600");
    await page.click(".sum .btn");
    assert.deepEqual(await page.locator(".sum input").evaluateAll((l) => l.map((x) => x.className)), ["right", "wrong"]);
    assert.equal(await page.innerText(".fwhy b"), "Not quite.");
  });

  add("the picture on a card has the card's own figures", async () => {
    const page = await open(LED + "/extra10", { state: "review", ivl: 3, ease: 2.5, seen: 2 });
    await page.click("#hm-go");
    const [paid, fee] = amounts(await page.innerText(".fc .front")), alt = () => page.getAttribute(".fc canvas", "aria-label");
    assert.deepEqual(amounts(await alt()), [paid, paid, fee]);
    await page.fill(".sum input", String(paid - fee));
    await page.click(".sum .btn");
    assert.deepEqual(amounts(await alt()), [paid, paid, fee, paid - fee]);
    assert.equal(await page.innerText(".fwhy b"), "That's right.");
  });

  add("a card they've reworded stays as they wrote it, until they put it back", async () => {
    const page = await open(VAT + "/q1", { state: "review", ivl: 3, ease: 2.5, seen: 3 });
    await page.click("#hm-go");
    const front = await page.innerText(".fc .front");
    await page.click("#rv-edit");
    assert.match(await page.innerText("#rv-tip"), /figures won't change any more/);
    await page.click("#rv-save");
    assert.equal((await page.saved()).front, undefined, "saving without changing anything keeps it changing");
    await page.click("#rv-edit");
    await page.fill("#rv-front", "My own question?");
    await page.click("#rv-save");
    assert.equal(await page.innerText(".fc .front"), "My own question?");
    assert.equal(await page.locator(".sum").count(), 0, "nothing to type, because we can't mark their own question");
    await page.click("#rv-edit");
    await page.click("#rv-restore");
    assert.equal(await page.innerText(".fc .front"), front);
    assert.equal(await page.locator(".sum").count(), 1);
    assert.deepEqual(page.errors, []);
  });

  await Promise.all(jobs);
  await browser.close();
});
