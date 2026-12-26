"use strict";
/* What's on a lesson's page. The words that change from lesson to lesson come from LESSON, in the lesson, and CARDS, in cards/. */
/* One flashcard at a time. The home page uses this part too, so it's on its own. */
var REVIEW=`<section id="st-review" class="card" hidden>
    <p class="eyebrow" id="rv-count"></p>
    <div class="rvbar" aria-hidden="true"><i class="d" id="rv-done"></i><i class="a" id="rv-back2"></i></div>
    <div class="fc" id="rv-card"></div>
    <div class="editor" id="rv-editor" hidden>
      <div class="field"><label for="rv-front">Question</label><textarea id="rv-front"></textarea><p class="hint" id="rv-tip" hidden>The words inside {{ }} are hidden until you show the answer.</p></div>
      <div class="field"><label for="rv-back">Answer</label><textarea id="rv-back"></textarea></div>
      <div class="btnrow"><button class="btn" id="rv-save">Save card</button><button class="btn ghost" id="rv-cancel">Cancel</button><button class="btn ghost" id="rv-restore">Restore original wording</button></div>
    </div>
    <div class="btnrow" id="rv-showrow"><button class="btn" id="rv-show">Show answer</button><button class="psmall" id="rv-mode" hidden></button></div>
    <div class="grades" id="rv-grades" hidden>
      <button data-g="0"><span class="g">Again</span><span class="iv"></span></button>
      <button data-g="1"><span class="g">Hard</span><span class="iv"></span></button>
      <button data-g="2"><span class="g">Good</span><span class="iv"></span></button>
      <button data-g="3"><span class="g">Easy</span><span class="iv"></span></button>
    </div>
    <div class="btnrow" id="rv-rest" hidden><button class="btn ghost" id="rv-later">Finish for now</button></div>
    <div class="btnrow foot" id="rv-foot"><span><button class="psmall" id="rv-edit">Edit card</button><button class="psmall" id="rv-drop">Delete card</button><button class="psmall" id="rv-src">Watch where this comes from</button></span><span class="saved keys" id="rv-keys">Space shows the answer. Keys 1 to 4 grade it.</span></div>
    <p class="gone" id="rv-gone" role="status" hidden>Card deleted. <button class="psmall" id="rv-undo">Undo</button></p>
    <p class="gone" id="rv-stuck" role="status" hidden>That last card is resting until tomorrow, because it kept coming back. <button class="psmall" id="rv-look">Watch that part again</button></p>
  </section>`;
if(window.LESSON){var TITLE=CARDS[LESSON.key];document.body.insertAdjacentHTML("afterbegin",`
<div class="wrap">
  <div class="rail">
    <div class="brand"><b>${TITLE.name}</b><span>FLK2 &middot; Solicitors' Accounts &middot; Lesson ${TITLE.no}</span><a class="psmall" id="home" href="index.html">Today</a></div>
    <ul class="stages" id="stages"><li class="on">1 Watch</li><li>2 Deck</li><li>3 Review</li><li>4 Feedback</li></ul>
  </div>

  <!-- WATCH -->
  <section id="st-watch" class="card">
    <div class="top"><h1>${LESSON.ask}</h1><span class="btnrow" style="margin:0"><button class="psmall" id="retake" hidden>Retake the lesson</button><button class="psmall" id="deck-open" hidden></button></span></div>
    <p class="lede" id="p-intro">${LESSON.intro}</p>
    <p class="kept" id="p-kept" hidden>We've kept your place. Press play to carry on, or <button id="p-again">start again</button>.</p>
    <p class="kept" id="p-look" hidden>You're looking back, so the questions won't come up. <button id="look-retake">Retake with questions</button></p>
    <p class="kept warn" id="p-unsaved" role="alert" hidden>This browser isn't saving your progress. If you close this page, you'll lose your place and your flashcards. Private browsing or full storage can cause this.</p>
    <p class="kept warn" id="p-lost" role="alert" hidden></p>
    <div class="duo">
    <div class="screen" id="screen"><canvas id="vc" role="img" aria-label="Animated lesson. The words are in the transcript below."></canvas>
      <div class="gap snd" id="p-sound" role="alert" hidden><p id="p-sound-t"></p><div class="btnrow"><button class="btn" id="p-retry"></button><button class="btn ghost" id="p-quiet">Carry on with captions</button></div></div>
      <div class="gap fin" id="p-fin" hidden><p>You've finished this lesson.</p><div class="btnrow"><button class="btn" id="fin-retake">Retake with questions</button><button class="btn ghost" id="fin-look">Just look back</button></div></div></div>
    <div class="qpanel" id="qpanel" hidden></div>
    <div class="under">
    <div class="pbar" id="p-bar"><div class="pfill seen" id="p-seen"></div><div class="pfill" id="p-fill"></div></div>
    <div class="pctl">
      <button class="pplay" id="p-play" aria-label="Play">&#9654;</button>
      <span class="ptime" id="p-time">0:00 / 0:00</span>
      <p class="nope" id="p-nope" role="status" hidden>You can go back, but not skip ahead.</p>
      <span class="spacer"></span>
      <button class="psmall" id="p-replay">Replay clip</button>
      <select class="psmall" id="p-speed" aria-label="Playback speed"><option value="0.75">Speed 0.75x</option><option value="1" selected>Speed 1x</option><option value="1.25">Speed 1.25x</option><option value="1.5">Speed 1.5x</option><option value="1.75">Speed 1.75x</option><option value="2">Speed 2x</option></select>
      <button class="psmall" id="p-narr">Narration on</button>
      <button class="psmall off" id="p-full">Captions off</button>
      <button class="psmall" id="p-script" aria-expanded="false" aria-controls="script">Transcript</button>
      <button class="psmall" id="p-big" hidden>Full screen</button>
    </div></div></div>

    <p class="sr" id="live" role="status"></p>
    <div class="script" id="script" hidden></div>
    <ul class="chapters" id="chapters"></ul>
    <p class="draft">Draft. Not yet checked by a qualified solicitor.</p>
  </section>

  <!-- DECK -->
  <section id="st-cards" class="card" hidden>
    <h2 class="big" id="cd-head">Your flashcards</h2>
    <p class="lede" id="cd-lede"></p>
    <ul class="points" id="cd-sum"></ul>
    <div class="btnrow"><button class="btn" id="cd-go">Start review</button><button class="btn ghost" id="cd-watch">Back to the lesson</button><a class="btn ghost" id="cd-home" href="index.html">Cards from every lesson</a></div>
    <p class="count" id="cd-stats"></p>
    <div class="fits" id="cd-more" hidden><h3>How this fits with the other lessons</h3><ul>${LESSON.fits.map(function(f){return "<li><b>"+f[0]+"</b> "+f[1]+"</li>";}).join("")}</ul></div>
    <details class="all" id="cd-notes" hidden><summary>Read the summary</summary><ul id="cd-said"></ul></details>
    <details class="all"><summary id="cd-all">See all cards</summary><ul id="cd-gaps"></ul></details>
    <details class="all" id="cd-bin" hidden><summary id="cd-binned"></summary><ul id="cd-old"></ul></details>
  </section>

  ${REVIEW}

  <!-- DONE -->
  <section id="st-done" class="card" hidden>
    <p class="eyebrow">Session complete</p>
    <h2 style="font-size:22px;margin-top:6px">Where you stand on this topic</h2>
    <div class="stats" id="dn-stats"></div>
    <ul class="points" id="dn-gaps"></ul>
    <div class="tired" id="dn-tired" hidden></div>
    <p class="count" id="dn-next"></p>
    <div class="btnrow"><button class="btn ghost" id="dn-deck">Your flashcards</button><button class="btn ghost" id="dn-watch">Back to the lesson</button></div>
    <h3 style="font-size:17px;margin-top:26px">Three quick questions</h3>
    <p class="count">Your answers stay in this browser. The button copies them, so you can paste them into a message to whoever sent you the link.</p>
    <div class="field"><label for="fb-course">How are you preparing at the moment</label>
      <select id="fb-course"><option value="">Choose one</option><option>ULaw</option><option>BPP</option><option>BARBRI</option><option>Self-study</option><option>Not sitting the SQE</option><option>None of the above</option></select></div>
    <div class="field" id="fb-more" hidden><label for="fb-other">Tell us what you're using</label><input id="fb-other" type="text" maxlength="200" autocomplete="off"></div>
    <div class="field"><label>Would you use this weekly if it covered all of FLK2</label>
      <div class="pills" id="fb-use"><button data-v="yes">Yes</button><button data-v="maybe">Maybe</button><button data-v="no">No</button></div></div>
    <div class="field"><label for="fb-text">What was weakest about it</label>
      <textarea id="fb-text" placeholder="The part that did not work, or the thing you wanted that was missing."></textarea></div>
    <div class="btnrow"><button class="btn" id="fb-send">Copy my feedback</button></div>
    <p class="count" id="fb-status" role="status"></p>
    <div class="field" id="fb-out" hidden><label for="fb-copy">What to paste</label><textarea id="fb-copy" readonly></textarea></div>
  </section>
</div>
`);
/* A lesson that's shared as one file has no home page to go back to. */
$("home").hidden=$("cd-home").hidden=!!window.ALONE;}
