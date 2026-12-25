"""Browser checks. Run from the repository root with python3 -B tools/test_lesson.py."""
import functools
import http.server
import json
import pathlib
import shutil
import threading
import unittest

from playwright.sync_api import expect, sync_playwright


ROOT = pathlib.Path(__file__).resolve().parents[1] / "prototype"
DECK = "flk2-client-account-deck"
PROGRESS = "flk2-client-account-progress-v1"


class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


class Lesson(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        server = http.server.ThreadingHTTPServer(
            ("127.0.0.1", 0), functools.partial(Handler, directory=str(ROOT))
        )
        cls.addClassCleanup(server.server_close)
        threading.Thread(target=server.serve_forever, daemon=True).start()
        cls.addClassCleanup(server.shutdown)
        cls.url = f"http://127.0.0.1:{server.server_port}/flk2-client-account.html"
        driver = sync_playwright().start()
        cls.addClassCleanup(driver.stop)
        cls.browser = driver.chromium.launch(executable_path=shutil.which("chromium"))
        cls.addClassCleanup(cls.browser.close)

    def setUp(self):
        self.page = self.browser.new_page(viewport={"width": 820, "height": 1180}, has_touch=True)
        self.addCleanup(self.page.context.close)
        self.page.set_default_timeout(5000)
        self.page.route("https://**/*", lambda route: route.abort())
        self.errors = []
        self.page.on("pageerror", lambda error: self.errors.append(str(error)))
        self.find = self.page.locator
        self.tap = self.page.tap

    def tearDown(self):
        self.assertEqual(self.errors, [])

    def open(self, bank=None):
        self.page.goto(self.url)
        if bank is not None:
            self.page.evaluate("([key, value]) => localStorage.setItem(key, JSON.stringify(value))",
                               [DECK, bank])
            self.page.reload()
            self.tap("#deck-open")

    def record(self, key):
        return json.loads(self.page.evaluate("key => localStorage.getItem(key)", key))

    def grade(self, grade):
        self.tap("#rv-show")
        self.tap(f'#rv-grades [data-g="{grade}"]')

    def test_grades_and_reload(self):
        self.open({key: {"state": "new", "due": 0} for key in ["q1", "q2", "q3", "q4"]})
        self.tap("#cd-go")
        for grade, minutes in enumerate([1, 6, 10, 4 * 24 * 60]):
            start = self.page.evaluate("Date.now()")
            self.grade(grade)
            end = self.page.evaluate("Date.now()")
            card = self.record(DECK)[f"q{grade + 1}"]
            self.assertLessEqual(start, card["due"] - minutes * 60000)
            self.assertGreaterEqual(end, card["due"] - minutes * 60000)
        expect(self.find("#st-done")).to_be_visible()
        self.tap("#dn-deck")
        expect(self.find("#cd-go")).to_be_disabled()
        expect(self.find("#cd-stats .v")).to_have_text(["4", "0", "0"])
        self.tap("#cd-watch")
        self.page.reload()
        self.tap("#deck-open")
        expect(self.find("#cd-go")).to_be_disabled()
        expect(self.find("#cd-gaps .sev")).to_have_text(["In 1m", "In 6m", "In 10m", "In 4d"])

    def test_good_waits_ten_minutes(self):
        self.page.clock.install()
        self.open({"q1": {"state": "new", "due": 0}})
        self.tap("#cd-go")
        self.grade(2)
        expect(self.find("#st-done")).to_be_visible()
        self.tap("#dn-deck")
        self.page.clock.fast_forward(595000)
        expect(self.find("#cd-go")).to_be_disabled()
        self.page.clock.fast_forward(5000)
        expect(self.find("#cd-go")).to_be_enabled()
        expect(self.find("#cd-gaps .sev")).to_have_text("Due")
        self.tap("#cd-go")
        self.grade(2)
        self.assertEqual(self.record(DECK)["q1"]["ivl"], 1)

    def test_one_card_returns_while_studying_another(self):
        self.page.clock.install()
        self.open({"q1": {"state": "new", "due": 0}, "q2": {"state": "new", "due": 1}})
        self.tap("#cd-go")
        question = self.find("#rv-card .front").inner_text()
        self.grade(0)
        expect(self.find("#rv-card .front")).not_to_have_text(question)
        self.page.clock.fast_forward(60000)
        self.grade(3)
        expect(self.find("#rv-card .front")).to_have_text(question)

    def test_storage_write_failure_is_visible(self):
        self.open({"q1": {"state": "new", "due": 0}})
        self.page.evaluate("() => { Storage.prototype.setItem = () => {throw new DOMException('QuotaExceededError')}; }")
        self.tap("#cd-go")
        self.tap("#rv-edit")
        self.page.fill("#rv-front", "Edited question")
        self.tap("#rv-save")
        expect(self.find("#storage-warning")).to_be_visible()
        expect(self.find("#rv-card .front")).to_have_text("Edited question")
        self.grade(3)
        expect(self.find("#st-done")).to_be_visible()
        expect(self.find("#storage-warning")).to_be_visible()

    def seek_to_checkpoint(self, reason=False):
        bar = self.find("#p-bar")
        bar.tap(position={"x": bar.bounding_box()["width"] - 1, "y": 3})
        if reason:
            expect(self.find(".reasons button")).to_have_count(3)
        else:
            expect(self.find(".chipb")).to_have_count(2)

    def pass_rent_decision(self):
        self.seek_to_checkpoint(reason=True)
        self.tap(".reasons button:last-child")
        expect(self.find(".verdict.good")).to_contain_text("£5,000")
        expect(self.find(".reasons")).to_be_hidden()

    def test_rent_feedback_and_revision(self):
        self.page.set_viewport_size({"width": 390, "height": 844})
        self.open()
        self.tap("#p-play")
        self.seek_to_checkpoint(reason=True)
        expect(self.find("#qpanel")).to_contain_text("rent")
        self.tap(".reasons button:first-child")
        expect(self.find(".verdict.bad")).to_contain_text("covers the rent")
        self.page.reload()
        self.tap(".reasons button:nth-child(2)")
        expect(self.find(".verdict.bad")).to_contain_text("Friday")
        self.tap(".reasons button:last-child")
        self.page.reload()
        self.assertEqual(self.record(PROGRESS)["misses"], ["nadia-rent"])
        self.assertEqual(self.record(PROGRESS)["tries"], [3, 0, 0, 0])
        expect(self.find("#chapters button").nth(1)).to_be_disabled()
        # Exercise deck creation after an isolated mistake in the rent decision.
        self.page.evaluate("__vid.jump(3, 0.25)")
        self.tap(".chipb:text-is('Business account')")
        self.page.reload()
        expect(self.find("#cd-go")).to_have_text("Study 13 cards")
        self.tap("#cd-go")
        expect(self.find("#rv-card")).to_contain_text("rent")
        self.assertNotIn("q3-0", self.record(DECK))

    def test_existing_card_edits_and_progress(self):
        self.open()
        self.page.evaluate("""([key, deck]) => {
            localStorage.setItem(key, JSON.stringify({
                passed:[1,0,0,0], tries:[1,0,0,0], question:true, deck:false,
                time:70, started:true, narr:true, full:false, billMiss:false
            }));
            localStorage.setItem(deck, JSON.stringify({
                "q1-1": {state:"new", due:0, front:"My missing word card"}
            }));
        }""", [PROGRESS, DECK])
        self.page.reload()
        expect(self.find("#gap input")).to_be_visible()
        self.page.fill("#gap input", "bill")
        self.tap("#gap button")
        self.page.reload()
        self.tap("#deck-open")
        expect(self.find("#cd-gaps")).to_contain_text("My missing word card")
        self.assertEqual(self.record(PROGRESS)["passed"][0], 3)

    def test_touch_playback_resume(self):
        for width, height in [(390, 844), (820, 1180), (1180, 820)]:
            with self.subTest(width=width):
                self.page.set_viewport_size({"width": width, "height": height})
                self.open()
                self.assertLessEqual(self.page.evaluate("document.body.scrollWidth"), width)
                self.tap("#p-narr")
                self.tap("#p-play")
                bar = self.find("#p-bar")
                bar.tap(position={"x": bar.bounding_box()["width"] * 0.1, "y": 3})
                self.tap("#p-play")
                position = self.find("#p-time").inner_text()
                self.assertTrue(position.startswith("0:3"), position)
                self.page.reload()
                expect(self.find("#p-time")).to_have_text(position)
                expect(self.find("#p-play")).to_have_attribute("aria-label", "Play")
                expect(self.find("#p-narr")).to_have_text("Narration off")
                expect(self.find("#p-full")).to_have_text("Captions on")
                expect(self.find("#chapters button").nth(1)).to_be_disabled()
                self.tap("#p-narr")
                self.tap("#p-full")

    def test_interruption_during_checkpoint(self):
        self.open()
        self.tap("#p-play")
        self.pass_rent_decision()
        self.seek_to_checkpoint()
        self.tap(".chipb:text-is('Business account')")
        expect(self.find(".verdict.bad")).to_be_visible()
        self.page.reload()
        expect(self.find("#chapters button").nth(1)).to_be_disabled()
        self.tap(".chipb:text-is('Client account')")
        self.page.reload()
        expect(self.find("#gap input")).to_be_visible()
        for width in (320, 390, 820):
            self.page.set_viewport_size({"width": width, "height": 844})
            self.assertTrue(self.page.evaluate("""() => {
                const screen = document.getElementById('screen').getBoundingClientRect();
                const gap = document.getElementById('gap').getBoundingClientRect();
                return gap.top >= screen.top && gap.bottom <= screen.bottom;
            }"""))
        self.page.fill("#gap input", "invoice")
        self.tap("#gap button")
        self.page.reload()
        expect(self.find("#gap")).to_be_hidden()
        expect(self.find("#chapters button").nth(1)).to_be_enabled()
        expect(self.find("#chapters button").nth(2)).to_be_disabled()
        state = self.record(PROGRESS)
        self.assertEqual(state["tries"], [4, 0, 0, 0])
        self.assertEqual(state["passed"], [3, 0, 0, 0])
        self.assertAlmostEqual(state["time"], self.page.evaluate("__vid.starts[1]"))

    def test_bill_feedback_and_revision(self):
        self.page.set_viewport_size({"width": 390, "height": 844})
        self.open()
        self.page.evaluate("__vid.jump(2, __vid.durs[2] - 10)")
        self.seek_to_checkpoint(reason=True)
        self.tap(".reasons button:first-child")
        expect(self.find(".verdict")).to_contain_text("Nadia")
        self.page.reload()
        self.tap(".reasons button:last-child")
        expect(self.find(".verdict")).to_contain_text("£50")
        self.tap(".reasons button:nth-child(2)")
        expect(self.find(".verdict.good")).to_be_visible()
        self.page.reload()
        expect(self.find(".reasons")).to_have_count(0)
        expect(self.find("#chapters button").last).to_be_disabled()
        self.tap("#p-play")
        self.seek_to_checkpoint()
        self.tap(".chipb:text-is('Business account')")
        expect(self.find("#chapters .s").last).to_have_text("Now playing", timeout=18000)
        self.seek_to_checkpoint()
        self.tap(".chipb:text-is('Business account')")
        self.page.reload()
        expect(self.find("#cd-go")).to_have_text("Study 13 cards")
        self.tap("#cd-go")
        expect(self.find("#rv-card")).to_contain_text("£1,200")
        self.assertEqual(self.record(PROGRESS)["tries"][2], 4)

    def test_every_scene_renders(self):
        self.open()
        # A missing cue word in the script makes its scene throw when drawn.
        for clip in range(4):
            self.page.evaluate("i => { __vid.sheet(i, 60, 6); }", clip)

    def test_full_journey(self):
        # Seek over the teaching sections. Play the real recorded explanations to
        # completion and rely on the player to move to the next clip itself.
        recordings = set()
        self.page.on("response", lambda r: recordings.add(r.url.split("/")[-1]) if r.ok else None)
        self.open()
        self.tap("#p-play")
        self.pass_rent_decision()
        self.seek_to_checkpoint()
        self.tap(".chipb:text-is('Business account')")
        expect(self.find(".chipb")).to_have_count(2, timeout=25000)
        self.tap(".chipb:text-is('Client account')")
        expect(self.find("#gap input")).to_be_visible(timeout=30000)
        self.page.fill("#gap input", "bill")
        self.tap("#gap button")
        for i, answer in enumerate(["Client account", "Business account", "Business account"], 1):
            expect(self.find("#chapters .s").nth(i)).to_have_text("Now playing", timeout=25000)
            if i == 2:
                self.seek_to_checkpoint(reason=True)
                self.tap(".reasons button:nth-child(2)")
                expect(self.find(".reasons")).to_be_hidden()
            self.seek_to_checkpoint()
            self.tap(f".chipb:text-is('{answer}')")
        expect(self.find("#st-cards")).to_be_visible(timeout=35000)
        self.assertEqual(len(self.record(DECK)), 12)
        self.assertTrue(self.record(DECK)["q1"]["missed"])
        self.tap("#cd-go")
        self.tap("#rv-edit")
        self.page.fill("#rv-front", "My question")
        self.tap("#rv-save")
        self.grade(3)
        self.page.reload()
        expect(self.find("#cd-go")).to_have_text("Study 11 cards")
        expect(self.find("#cd-gaps")).to_contain_text("My question")
        self.tap("#cd-go")
        for _ in range(11):
            self.grade(3)
        expect(self.find("#dn-stats .v")).to_have_text(["3 / 4", "11", "0"])
        self.assertTrue(self.find("#p-sound").evaluate("el => el.hidden"))
        for number in (5, 1, 6, 2, 3, 8, 10, 12):
            self.assertIn(f"recap-{number}.mp3", recordings)
        self.tap("#dn-watch")
        expect(self.find("#chapters button:disabled")).to_have_count(0)
        deck = self.record(DECK)
        self.tap("#restart")
        expect(self.find("#chapters button:disabled")).to_have_count(3)
        self.assertEqual(self.record(DECK), deck)
        self.assertEqual(self.record(PROGRESS)["tries"], [0] * 4)

    def test_leaving_during_final_answer(self):
        self.open()
        self.page.evaluate("__vid.jump(3, 0.25)")
        self.tap(".chipb:text-is('Business account')")
        self.page.reload()
        expect(self.find("#cd-go")).to_have_text("Study 12 cards")
        self.tap("#cd-watch")
        expect(self.find("#chapters button:disabled")).to_have_count(0)

    def test_pause_on_leaving_page(self):
        self.open()
        self.tap("#p-play")
        self.page.wait_for_function("!document.getElementById('p-time').textContent.startsWith('0:00')")
        self.page.evaluate("window.dispatchEvent(new Event('pagehide'))")
        expect(self.find("#p-play")).to_have_attribute("aria-label", "Play")
        position = self.find("#p-time").inner_text()
        self.page.reload()
        expect(self.find("#p-time")).to_have_text(position)
        self.assertGreater(self.record(PROGRESS)["time"], 0)

    def test_unreadable_progress_is_preserved(self):
        self.open()
        self.page.evaluate("key => localStorage.setItem(key, '{broken')", PROGRESS)
        self.page.reload()
        expect(self.find("#storage-warning")).to_be_visible()
        self.tap("#p-play")
        self.tap("#p-play")
        self.assertEqual(self.page.evaluate("key => localStorage.getItem(key)", PROGRESS), "{broken")
        expect(self.find("#chapters button:disabled")).to_have_count(3)

    def test_tap_starts_audible_recording_and_speed_persists(self):
        # Measure decoded samples on the audio path, not just the play event.
        self.page.add_init_script("""
            const play = HTMLMediaElement.prototype.play;
            HTMLMediaElement.prototype.play = function() {
                if (!window.meter) {
                    window.voice = this;
                    const audio = new AudioContext();
                    const meter = audio.createAnalyser();
                    audio.createMediaElementSource(this).connect(meter);
                    meter.connect(audio.destination);
                    window.meter = meter;
                    window.startedOnTap = !!window.event && window.event.type === "click";
                }
                return play.call(this);
            };
        """)
        self.open()
        self.tap("#p-play")
        self.page.wait_for_function("""() => {
            if (!window.meter || voice.muted || voice.volume === 0) return false;
            const samples = new Float32Array(meter.fftSize);
            meter.getFloatTimeDomainData(samples);
            return samples.some(x => Math.abs(x) > 0.01);
        }""")
        self.assertTrue(self.page.evaluate("startedOnTap"))
        for rate in ("0.75", "1", "1.25", "1.5", "1.75", "2"):
            self.page.select_option("#p-speed", rate)
            self.assertEqual(self.page.evaluate("voice.playbackRate"), float(rate))
        self.page.wait_for_function("voice.src.endsWith('c1-2.mp3') && voice.currentTime > 0.1",
                                    timeout=8000)
        self.assertEqual(self.page.evaluate("voice.playbackRate"), 2)
        self.tap("#p-play")
        self.assertAlmostEqual(self.record(PROGRESS)["time"],
                               self.page.evaluate("__vid.caps[0][1][0] + voice.currentTime"), delta=0.3)
        self.page.reload()
        expect(self.find("#p-speed")).to_have_value("2")
        self.tap("#p-play")
        self.page.wait_for_function("voice.currentTime > 0.25 && !voice.paused")
        self.assertEqual(self.page.evaluate("voice.playbackRate"), 2)

    def test_blocked_audio_can_be_enabled(self):
        self.page.add_init_script("""
            const play = HTMLMediaElement.prototype.play;
            HTMLMediaElement.prototype.play = function() {
                window.voice = this;
                HTMLMediaElement.prototype.play = play;
                return Promise.reject(new DOMException("Tap required", "NotAllowedError"));
            };
        """)
        self.open()
        self.tap("#p-play")
        expect(self.find("#p-retry")).to_have_text("Enable sound")
        expect(self.find("#p-sound")).to_be_visible()
        expect(self.find("#p-play")).to_have_attribute("aria-label", "Play")
        self.tap("#p-retry")
        self.page.wait_for_function("!voice.muted && !voice.paused && voice.currentTime > 0.2")
        expect(self.find("#p-sound")).to_be_hidden()

    def test_missing_recording_offers_captions(self):
        self.page.route("**/audio/lesson/*.mp3", lambda route: route.fulfill(status=404))
        self.open()
        self.tap("#p-play")
        expect(self.find("#p-retry")).to_have_text("Retry sound")
        self.tap("#p-silent")
        expect(self.find("#p-full")).to_have_text("Captions on")
        expect(self.find("#p-narr")).to_have_text("Narration off")
        expect(self.find("#p-sound")).to_be_hidden()
        self.page.wait_for_function("document.getElementById('p-time').textContent.startsWith('0:01')")

    def test_seek_inside_line_on_static_server(self):
        self.page.add_init_script("""
            const play = HTMLMediaElement.prototype.play;
            HTMLMediaElement.prototype.play = function() {
                window.voice = this;
                return play.call(this);
            };
        """)
        self.open()
        self.tap("#p-play")
        bar = self.find("#p-bar")
        width = bar.bounding_box()["width"]
        total = self.page.evaluate("__vid.total")
        bar.tap(position={"x": width * 4 / total, "y": 3})
        self.page.wait_for_function("voice.currentTime > 3 && !voice.paused", timeout=2200)
        self.tap("#p-play")
        self.assertAlmostEqual(self.record(PROGRESS)["time"],
                               self.page.evaluate("__vid.caps[0][0][0] + voice.currentTime"), delta=0.3)

    def test_speed_applies_to_checkpoint_feedback(self):
        self.page.add_init_script("""
            const play = HTMLMediaElement.prototype.play;
            HTMLMediaElement.prototype.play = function() {
                window.voice = this;
                return play.call(this);
            };
        """)
        self.open()
        self.page.select_option("#p-speed", "1.5")
        self.tap("#p-play")
        self.pass_rent_decision()
        self.seek_to_checkpoint()
        self.tap(".chipb:text-is('Business account')")
        self.page.wait_for_function("voice.src.endsWith('recap-5.mp3') && voice.currentTime > 0.1")
        self.assertEqual(self.page.evaluate("voice.playbackRate"), 1.5)
        self.page.select_option("#p-speed", "0.75")
        self.assertEqual(self.page.evaluate("voice.playbackRate"), 0.75)

    def test_storage_blocked(self):
        self.page.add_init_script("""
            Object.defineProperty(window, "localStorage", {
                get() { throw new DOMException('Blocked', 'SecurityError'); }
            });
        """)
        self.open()
        expect(self.find("#storage-warning")).to_be_visible()
        self.tap("#p-play")
        self.pass_rent_decision()
        self.seek_to_checkpoint()
        self.tap(".chipb:text-is('Client account')")
        expect(self.find(".verdict.good")).to_be_visible()


if __name__ == "__main__":
    unittest.main(verbosity=2)
