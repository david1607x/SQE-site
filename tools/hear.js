/* Check that single-file copies really make a sound, before the owner opens them.
   node tools/hear.js COPY.html [COPY.html ...]   Each line should show a peak well above 0, and no errors. */
const { chromium } = require(require("child_process").execSync("npm root -g").toString().trim() + "/playwright");
(async () => {
  const browser = await chromium.launch();
  await Promise.all(process.argv.slice(2).map(async (file) => {
    const page = await browser.newPage(), errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.addInitScript(() => { const Real = window.Audio; window.Audio = function () { return (window.__au = new Real()); }; });
    await page.goto("file://" + require("path").resolve(file));
    await page.waitForTimeout(800);
    /* a review copy starts from its list, and a lesson from its play button */
    await page.click((await page.$(".rvclips button")) ? ".rvclips button" : "#p-play");
    const peak = await page.evaluate(async () => {
      const cx = new AudioContext(), an = cx.createAnalyser(), src = cx.createMediaElementSource(window.__au), d = new Float32Array(an.fftSize);
      src.connect(an); an.connect(cx.destination); await cx.resume();
      let most = 0;
      for (let i = 0; i < 60; i++) { await new Promise((r) => setTimeout(r, 50)); an.getFloatTimeDomainData(d); for (const v of d) most = Math.max(most, Math.abs(v)); }
      return +most.toFixed(3);
    });
    console.log(file, "peak", peak, "sound warning", await page.isVisible("#p-sound"), "errors", errors);
  }));
  await browser.close();
})();
