"use strict";
/* The film, the questions, and what is saved about them. Each lesson brings its own words, pictures and questions. */
var PROG_KEY=saveName(LESSON.key,"progress");
var MID=-1,MST={phase:"",at:0};
function mid(n,t,k,it){var m=MIDS[n],on=MID===n,ph=on?MST.phase:"",s=IDLE-MST.at,no=ph&&m[ph],r="recap-"+no;
  function at(w,i){return said(r,RECAP[no-1],w,i)-0.1;}
  var o={phase:ph,right:ph==="right",why:ph==="why",s:s,at:at,p:function(w,d,i){if(!no||RECAP[no-1].split(/\s+/).map(bare).indexOf(bare(w))<0)return 0;var b=at(w,i);return P(s,b,b+(d||0.5));}};
  o.k=k;(m.at||theoAt)(it,function(){m.pic(k,o);},{phase:ph,k:k,face:ph?(m.ok==="go"?null:"o"):t<CAPS[m.clip][m.line-1][1]-0.15?"talk":"think",nod:ph&&m.ok==="go"?1:0,arm:L(0.5,1.4,k)});}
CAPS=CAPS.map(function(cs,i){var t=0.35;return cs.map(function(c,k){if(k)t+=BEAT[(i+1)+"-"+(k+1)]||BREATH;var r=[t,t+LEN[i][k],c[2],c[3]];t=r[1];return r;});});
CHS.forEach(function(c,i){c.dur=CAPS[i][CAPS[i].length-1][1]+0.3;});
var ST=[],TOTAL=0;CHS.forEach(function(c){ST.push(TOTAL);TOTAL+=c.dur;});
/* The picture behind the play button: a line of the first clip, a word in it, and how many seconds before or after. */
/* Counts the lines spoken around the questions, so an old one can tell it has been overtaken. */
var LINE=0;
var COVER=cues(0,0).a(START[0],START[1])+(START[2]||0);
function chAt(g){for(var i=CHS.length-1;i>=0;i--){if(g>=ST[i])return i;}return 0;}
function capAt(i,lt){var cs=CAPS[i];for(var k=0;k<cs.length;k++){var c=cs[k];if(lt>=c[0]&&lt<=c[1])return {idx:k,txt:c[2],key:KEYS[i][k],a:Math.min(lin(lt,c[0],c[0]+0.25),1-lin(lt,c[1]-0.25,c[1]))};}return {idx:-1,txt:"",key:"",a:0};}
function posterOverlay(){X.save();X.fillStyle="rgba(22,29,53,0.45)";X.fillRect(0,0,W,H);
  X.fillStyle="#fff";X.beginPath();X.arc(W/2,H/2-20,66,0,TAU);X.fill();
  X.fillStyle=K.night;X.beginPath();X.moveTo(W/2-20,H/2-56);X.lineTo(W/2+34,H/2-20);X.lineTo(W/2-20,H/2+16);X.closePath();X.fill();X.restore();}
/* Draw one moment of the lesson, with its caption. A lesson can draw a written example itself, in againPic. */
function drawFrame(g,o){o=o||{};var i=chAt(g),lt=g-ST[i];FOCUS=NEXTF;NEXTF=null;
  X.save();X.globalAlpha=1;X.lineCap="butt";X.lineJoin="miter";X.setLineDash([]);
  if(NEWQ&&o.atQ&&window.againPic)againPic(NEWQ);else CHS[i].draw(lt);
  if(!o.poster){var cp=capAt(i,lt),k=CUR,m=MIDS[MID];
    if(cp.idx>=0&&CAPS[i][cp.idx][3])cp.txt="Theo: "+cp.txt;
    if(o.atQ&&NEWQ)cp={txt:NEWQ.ask,key:"*"+NEWQ.ask+"*",a:1};
    else if(o.atQ&&m){var ak=MST.q?m.askKey:m.should;(m.reasons||[]).forEach(function(r){if(r[1]&&r[1]===V.line)ak=r[2];});if(!V.line&&MST.phase==="right")ak=m.done;else if(!V.line&&MST.phase==="why"&&!MST.q)ak=m.because;
      cp={txt:V.line?RECAP[V.line-1]:ak.replace(/\*/g,""),key:V.line===TIP.later?BACKKEY:V.line===m.right?m.done:V.line===m.why?m.because:ak,a:1};}
    else if(o.atQ){var n=CAPS[i].length-1;cp={txt:CAPS[i][n][2],key:KEYS[i][n],a:1};
      if(V.line)cp={txt:RECAP[V.line-1],key:V.line===TIP.later?BACKKEY:V.tip?k.start:V.line===k.why?k.because:V.line===k.right||V.line===k.work?k.done:V.line===k.say&&k.tell?k.tell:k.start,a:1};
      else if(k&&ACT.phase){var kk=ACT.phase==="right"?k.done:ACT.phase==="why"?k.because:k.start;cp={txt:kk.replace(/\*/g,""),key:kk,a:1};}}
    caption(cp.txt,cp.a,cp.key);}
  if(o.poster&&(V.look||firstUnsolved()>=0))posterOverlay();else if(o.paused)pausedBadge();X.restore();}
function pausedBadge(){X.save();X.fillStyle="rgba(22,29,53,0.28)";X.fillRect(0,0,W,LOW);X.fillStyle="rgba(22,29,53,0.85)";rr(W/2-62,LOW/2-62,124,124,62);X.fill();X.fillStyle="#fff";X.beginPath();X.moveTo(W/2-18,LOW/2-32);X.lineTo(W/2+32,LOW/2);X.lineTo(W/2-18,LOW/2+32);X.closePath();X.fill();X.restore();}
/* =====================================================================
   PLAYER
   ===================================================================== */
var vc=$("vc"),VX=vc.getContext("2d"),scale=1;
var V={g:0,far:0,playing:false,started:false,solved:CHS.map(function(){return false;}),first:QS.map(function(){return null;}),tries:QS.map(function(){return 0;}),atQ:-1,mid:MIDS.map(function(){return false;}),rt:0,next:0,part:0,tip:false,look:false,narr:true,lastCap:"",raf:0,last:0,tok:0,line:0,held:false};
function size(){var r=vc.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,2);CAPFS=r.width<560?46:(r.width<760?36:28);BIG=r.width<560?1.35:r.width<760?1.15:1;var w=Math.max(1,Math.round(r.width*dpr));vc.width=w;vc.height=Math.round(w*9/16);scale=vc.width/W;paint();}
function paint(){X=VX;X.setTransform(scale,0,0,scale,0,0);
  drawFrame(V.started?V.g:COVER,{atQ:V.atQ>=0,poster:!V.started,paused:V.started&&!V.playing&&(V.atQ<0||V.held)});ui();}
/* The questions are part of the lesson, so the clock and the bar count the words spoken in them. Time spent
   thinking, and help after a wrong answer, are not counted: the clock waits. Once every question has been
   answered they aren't asked again, so they no longer count. */
function secs(n){var w=WORDS["recap-"+n];return w[w.length-1];}
var STOPS=MIDS.map(function(m,n){return {g:midTime(n),say:[m.lead].concat(m.reasons?[m.ask]:[],m.right)};})
  .concat(QS.map(function(q,i){var say=[];q.tasks.forEach(function(k){k.first=say.length;if(k.say)say.push(k.say);say.push(k.right);});return {g:ST[i]+CHS[i].dur,say:say};}));
function upTo(s,n){return s.say.slice(0,n).reduce(function(t,x){return t+secs(x);},0);}
function asked(){return V.atQ>=0||!!REDO||firstUnsolved()>=0;}
function clock(g){return g+(asked()?STOPS.reduce(function(t,s){return t+(g>=s.g?upTo(s):0);},0):0);}
function fullTime(){return TOTAL+(asked()?STOPS.reduce(function(t,s){return t+upTo(s);},0):0);}
/* Where the clock is now, including how far through a question we are. */
function here(){if(V.atQ>=0){var s=MID>=0?STOPS[MID]:STOPS[MIDS.length+V.atQ],n=s.say.indexOf(V.line);
    if(n>=0)V.part=Math.max(V.part,upTo(s,n)+Math.max(0,Math.min(secs(V.line),IDLE-V.lineAt)));}
  return clock(V.g)+(V.atQ>=0?V.part:0);}
/* The place in the film for a time on the clock. */
function filmAt(x){if(asked())STOPS.slice().sort(function(a,b){return b.g-a.g;}).some(function(s){var at=clock(s.g)-upTo(s);if(x<at)return false;x=x<at+upTo(s)?s.g:x-(clock(s.g)-s.g);return true;});return x;}
function firstUnsolved(){for(var i=0;i<CHS.length;i++){if(!V.solved[i])return i;}return -1;}
function maxG(){var u=firstUnsolved(),g=u<0?TOTAL-0.001:ST[u]+CHS[u].dur-0.001;MIDS.forEach(function(m,n){if(m.clip===u&&!V.mid[n])g=Math.min(g,midTime(n)-0.001);});return g;}
/* How far the student may jump: back to anything already watched, never ahead of it. */
function reach(){return Math.min(maxG(),V.far);}
function ui(){V.far=Math.max(V.far,V.g);
  var at=here(),all=fullTime();$("p-fill").style.width=(at/all*100).toFixed(2)+"%";$("p-seen").style.width=(Math.max(at,clock(V.far))/all*100).toFixed(2)+"%";
  $("p-time").textContent=fmt(at)+" / "+fmt(all);
  $("p-play").innerHTML=(V.playing||V.line&&!V.held)?"&#10074;&#10074;":"&#9654;";
  $("p-play").setAttribute("aria-label",(V.playing||V.line&&!V.held)?"Pause":"Play");
  $("p-play").disabled=V.atQ>=0&&!V.line;
  preview();script();var over=firstUnsolved()<0;$("retake").hidden=over||!V.solved[0]||V.playing||V.atQ>=0||!$("p-kept").hidden;
  $("p-fin").hidden=!over||V.look||V.atQ>=0;$("p-look").hidden=!over||!V.look||V.atQ>=0||!!REDO;
  var cur=chAt(V.g),u=firstUnsolved(),lis=$("chapters").children;
  for(var j=0;j<lis.length;j++){var st=lis[j].querySelector(".s"),b=lis[j].querySelector("button");
    lis[j].className=(V.started&&j===cur)?"now":"";
    if(V.solved[j]){st.textContent="Watched";st.className="s ok";b.disabled=false;}
    else if(j===u){st.textContent=V.started&&j===cur?"Now playing":"Up next";st.className="s next";b.disabled=false;}
    else{st.textContent="Locked";st.className="s";b.disabled=true;}}
}
/* Nothing is saved until the old place has been read, or by a tab that nobody has touched. Otherwise a second tab could wipe out the first one's place. */
var LOADING=true,USED=false;
function stash(){if(LOADING)return;USED=true;store(PROG_KEY,{g:V.g,far:V.far,started:V.started,solved:V.solved,first:V.first,tries:V.tries,mid:V.mid,task:V.atQ>=0&&MID<0?V.next:V.rt,misses:MISSES,wrong:WRONG,hard:HARD,captions:FULL,narration:V.narr});}
function unstash(){var p=fetchSaved(PROG_KEY,function(p){return typeof p.g==="number"&&[p.solved,p.first,p.tries,p.mid].every(Array.isArray);},"We couldn't read your saved place, so the lesson starts from the beginning.");
  if(!p)return;
  /* a lesson finished before it had a summary is still finished */
  V.solved=CHS.map(function(c,i){return p.solved[i]===true||i===p.solved.length&&p.solved.every(function(s){return s===true;});});V.first=CHS.map(function(c,i){return typeof p.first[i]==="boolean"?p.first[i]:null;});V.tries=CHS.map(function(c,i){return +p.tries[i]||0;});V.mid=MIDS.map(function(m,i){return p.mid[i]===true;});
  if(p.misses&&typeof p.misses==="object")MISSES=p.misses;if(p.hard&&typeof p.hard==="object")HARD=p.hard;
  if(p.wrong&&typeof p.wrong==="object")Object.keys(p.wrong).forEach(function(t){if(Array.isArray(p.wrong[t]))WRONG[t]=p.wrong[t];});if(firstUnsolved()<0)V.mid=MIDS.map(function(){return true;});if(p.captions)setFull(true);if(p.narration===false)narration();
  var u0=firstUnsolved(),old=u0<0?TOTAL:Math.max(p.started?p.g:0,ST[u0]);V.far=Math.min(maxG(),typeof p.far==="number"&&p.far>=0?p.far:old);
  if(p.started&&p.g>1){V.started=true;V.g=Math.max(0,Math.min(maxG(),p.g));var i=chAt(V.g);V.rt=V.solved[i]||!QS[i]?0:Math.min(QS[i].tasks.length-0.5,Math.max(0,+p.task||0));$("p-kept").hidden=firstUnsolved()<0;$("p-intro").hidden=true;}}
/* A tablet can close a page in the background, so pause and save as soon as it is hidden. */
document.addEventListener("visibilitychange",function(){if(!document.hidden)return;if(V.playing)stop();else if(V.line&&!V.held)hold();if(USED)stash();});
window.addEventListener("pagehide",stash);
function tip(n){var at=LINE;later(300,function(){if(at!==LINE)return;recap(n,function(){});V.tip=true;ui();});}
function quiet(){LINE++;if(V.tip){V.tip=false;V.line=0;V.held=false;AU.onended=null;$("p-sound").hidden=true;unload();}}
var AU=new Audio();AU.preload="auto";
/* If the browser blocks the sound, or a recording cannot load, stop and say so. Never carry on in silence. */
function soundOff(blocked){if(!V.narr||!AU.getAttribute("src")||!(V.playing||V.line&&!V.held))return;
  if(V.line)hold();else{stop();unload();}
  $("p-sound-t").textContent=blocked?"Your browser has blocked the sound.":"The narration couldn't load.";$("p-retry").textContent=blocked?"Turn the sound on":"Try again";$("p-sound").hidden=false;}
function resume(){$("p-sound").hidden=true;if(V.line){if(V.held)hold();}else play(true);}
$("p-sound").onclick=function(e){e.stopPropagation();};
$("p-retry").onclick=resume;
$("p-quiet").onclick=function(){if(V.narr)narration();resume();};
AU.addEventListener("error",function(){if(AU.error)soundOff(false);});
AU.addEventListener("playing",function(){$("p-sound").hidden=true;});
/* Playback speed changes the voice and the pictures together. Remembered in this browser. */
var RATE=1,RATE_KEY="lesson-speed";
function setRate(r){RATE=r;AU.defaultPlaybackRate=AU.playbackRate=r;$("p-speed").value=String(r);store(RATE_KEY,r);}
(function(){var r=1;try{r=+localStorage.getItem(RATE_KEY);}catch(e){}setRate([0.75,1,1.25,1.5,1.75,2].indexOf(r)>=0?r:1);})();
$("p-speed").onchange=function(){setRate(+this.value);};
/* With the narration off, a screen reader reads the words instead. */
function aloud(t){$("live").textContent=V.narr?"":t;}
function speaking(){return !AU.paused&&!AU.ended&&!AU.error;}
var ASK=0;
function sound(){var ask=++ASK;if(AU.error)AU.load();AU.playbackRate=RATE;var p=AU.play();if(p&&p.catch)p.catch(function(e){if(ask===ASK&&e&&/^NotAllowed/.test(e.name))soundOff(true);});}
function hush(){ASK++;AU.pause();}
function unload(){hush();AU.removeAttribute("src");V.lastCap="";}
function narrate(){var i=chAt(V.g),lt=V.g-ST[i],c=capAt(i,lt),key=i+":"+c.idx;
  if(c.idx<0||key===V.lastCap)return;
  V.lastCap=key;aloud(c.txt);
  var name="c"+(i+1)+"-"+(c.idx+1);AU.src=(window.LESSON_AUDIO||{})[name]||SOUNDS+name+".mp3";sound();}
/* The pictures follow the recording, so a slow start or a faster speed cannot put them out of step with the voice. */
function follow(g,ng,to,dt){var e=to-ng;return e>0.3?to:Math.max(g,ng+e*Math.min(1,dt*20));}
/* If a line runs longer than its caption, hold the picture there until the voice has nearly finished. */
function holdFor(i,g,ng,dt){var c=capAt(i,g-ST[i]);if(c.idx<0||!speaking())return ng;
  var l=CAPS[i][c.idx],at=ST[i]+l[1]-0.25,left=isNaN(AU.duration)?Infinity:AU.duration-AU.currentTime;
  ng=follow(g,ng,Math.min(ST[i]+l[0]+AU.currentTime,ST[i]+l[1]+0.05),dt);
  return (g<=at&&ng>=at&&left>0.25)?at:ng;}
/* tap: the student pressed something, so start the next recording at once. Safari only allows sound that starts inside the tap. */
function play(tap){if(V.atQ>=0)return;looking();if(!V.started){V.started=true;V.g=0;}
  if(V.g>=TOTAL-0.01&&firstUnsolved()<0)V.g=0;
  /* After a jump, start on the first word of the line. Some browsers cannot start partway through a recording that has not loaded yet. */
  var ci=chAt(V.g),lt=V.g-ST[ci],on=capAt(ci,lt).idx;if(on>=0&&ci+":"+on!==V.lastCap)V.g=ST[ci]+CAPS[ci][on][0]+0.001;
  if(tap){var nx=CAPS[ci].filter(function(c){return c[0]>lt;})[0];
    if(capAt(ci,lt).idx<0&&nx&&ST[ci]+nx[0]<maxG()&&!MIDS.some(function(m,n){return !V.mid[n]&&m.clip===ci&&V.g<midTime(n)&&ST[ci]+nx[0]>=midTime(n);}))V.g=ST[ci]+nx[0]+0.001;}
  $("p-sound").hidden=$("p-lost").hidden=$("p-kept").hidden=true;$("p-intro").hidden=true;V.playing=true;V.last=performance.now();if(AU.getAttribute("src")&&!AU.ended)sound();narrate();ui();cancelAnimationFrame(V.raf);tick(V.last);}
/* Once every question has been answered, playing or jumping about is looking back. */
function looking(){if(firstUnsolved()<0)V.look=true;}
function stop(){V.playing=false;cancelAnimationFrame(V.raf);hush();paint();stash();}
function tick(now){if(!V.playing)return;var dr=Math.min(0.1,Math.max(0,(now-V.last)/1000)),dt=dr*RATE;V.last=now;
  var i=chAt(V.g),end=endOf(i),ng=holdFor(i,V.g,V.g+dt,dr);
  for(var n=0;n<MIDS.length;n++)if(!V.mid[n]&&MIDS[n].clip===i&&V.g<midTime(n)&&ng>=midTime(n)){V.g=midTime(n)-0.001;stop();openMid(n);return;}
  if(now-V.kept>4000||!V.kept){V.kept=now;stash();}
  if(ng>=end-0.001){
    if(toAsk(i)){V.g=end-0.001;stop();if(newOnes(i).length)openNew(i);else openQ(i);paint();return;}
    if(i===CHS.length-1){V.g=TOTAL-0.001;stop();if(!V.solved[i])complete();else paint();return;}}
  V.g=ng;narrate();paint();V.raf=requestAnimationFrame(tick);}
/* The summary has played, so the lesson is finished. On to the flashcards. */
function complete(){V.solved[CHS.length-1]=true;V.g=0;V.started=V.look=false;stash();ui();buildDeck();}
/* Speak a recap line, then carry on by itself. Pause works here too. Carries on anyway if the sound cannot play. */
function recap(n,then){var me=++LINE,tok=V.tok,name="recap-"+n,w=WORDS[name],left=w[w.length-1]+4,done=false;
  function fin(){if(done||tok!==V.tok||me!==LINE)return;done=true;clearInterval(timer);AU.onended=AU.onerror=null;V.line=0;V.tip=false;unload();ui();then();}
  var timer=setInterval(function(){if(tok!==V.tok||me!==LINE){clearInterval(timer);return;}if(!V.held&&(left-=0.5*RATE)<=0)fin();},500);
  aloud(RECAP[n-1]);V.line=n;V.tip=false;V.lineAt=IDLE;V.held=false;AU.onended=fin;AU.onerror=null;AU.src=(window.LESSON_AUDIO||{})[name]||SOUNDS+name+".mp3";sound();ui();}
function hold(){V.held=!V.held;$("p-sound").hidden=true;if(V.held)hush();else sound();paint();}
function later(ms,f){var tok=V.tok;setTimeout(function(){if(tok===V.tok)f();},ms);}
function seekTo(g,go){var wasQ=V.atQ>=0,had=wasQ&&MID<0&&!V.solved[V.atQ]?V.next:0,clip=V.atQ;stop();closeQ();looking();if(!V.started)V.started=true;
  V.g=Math.max(0,Math.min(reach(),g));if(wasQ)V.rt=had;if(wasQ&&chAt(V.g)!==clip)V.rt=0;if(REDO&&chAt(V.g)!==REDO.clip)endRedo();unload();paint();if(go||wasQ)play(true);}
/* ---------- checkpoint questions ---------- */
var TASK=0,CUR=null;
/* What the student got wrong: q1 to q4 for the clips, f2 and f3 for the rest of the last question, and m0 to m2 for the surprise questions. */
var MISSES={};
/* ---------- when somebody keeps getting it wrong ----------
   Nobody is ever stuck. A wrong answer gets its own explanation. If there's still a real choice to make, the question opens again without
   a word, with what they tried crossed out, and they can ask to be shown or watch that part again. After two tries, or as soon as only the
   right answer is left, Alice gives the answer and moves on, and a new example with the facts changed does the testing.
   A point they never got right comes back on the deck page, where they can watch that part and try the question again.
   WRONG is what has been tried in each question. HARD is each point to come back to: 1 at first, 2 once Alice has said so, "got" once they get it right.
   REDO is the point being tried again. */
var WRONG={},HARD={},REDO=null,BACKKEY="We'll *come back to this* at the end";
function toAsk(i){return !!QS[i]&&(!V.solved[i]||!!REDO&&REDO.clip===i&&REDO.ask);}
function point(i,k){return k.key||QS[i].id;}
/* A question's own name: q1-0 for the first task of the first clip, and q1-0b for its new example. */
function tried(i,k){var t="";QS[i].tasks.forEach(function(x,n){if(x===k)t=QS[i].id+"-"+n;else if(x.alt===k)t=QS[i].id+"-"+n+"b";});return WRONG[t]||(WRONG[t]=[]);}
function had(t,what){return (WRONG[t]||[]).indexOf(what)>=0;}
function newOne(i,k){return QS[i].tasks.indexOf(k)<0;}
function miss(i,k,what){var t=tried(i,k),p=point(i,k);t.push(String(what));k.missed=true;slipped(p,newOne(i,k)||spent(i,k)&&!k.alt);}
function slipped(p,twice){MISSES[p]=true;if(REDO)REDO.miss[p]=true;if(twice&&HARD[p]!==2)HARD[p]=1;stash();}
function options(k){return k.btns?k.btns.map(function(b){return b[0];}):k.type==="sort"?["client","firm"]:null;}
/* Asking again would teach them nothing: they've had two tries, or the right answer is the only one left. */
function spent(i,k){var t=tried(i,k),o=options(k);return t.length>1||!!o&&t.length>o.length-2;}
function retry(i){if(spent(i,CUR))showHow(i);else showTask(i);}
/* Two ways to get help, once they have had a try. */
function help(i,k,p){if(!tried(i,k).length)return;var d=el("div","help");d.appendChild(btn("Show me how","psmall",function(){showHow(i);}));
  d.appendChild(btn("Watch that part again","psmall",function(){seekTo(ST[i],true);}));p.say.appendChild(d);}
/* Alice works it through, with the same picture as a right answer. It is saved first, so closing the page can't trap anybody here. */
function showHow(i){var k=CUR,p;quiet();k.drop=function(){};accepted(i,k);p=lay(i,k,false);p.body.innerHTML="";p.how.hidden=true;unhint();
  if(k.show){var full=el("p","full",k.before+" ");full.appendChild(el("b",null,k.show));full.appendChild(document.createTextNode("."));p.body.appendChild(full);}
  pose(k);reply(p,null,k.work);ui();recap(k.work,function(){later(350,function(){onward(i);});});}
/* Say once that a hard point will come back, then carry on. */
function comeBack(p,go){if(HARD[p]!==1||REDO){go();return;}HARD[p]=2;stash();recap(TIP.later,go);}
/* Trying a point again from the deck page: that clip plays, asks only what they got wrong, then goes back to the deck. */
function clipFor(key){var m=/^m(\d)$/.exec(key),n=0;if(m)return MIDS[+m[1]].clip;QS.forEach(function(q,i){if(q.id===key||q.tasks.some(function(k){return k.key===key;}))n=i;});return n;}
function shaky(p){return p[1].filter(function(k){return MISSES[k]&&HARD[k]!=="got";});}
function tryAgain(p,wait){var ks=shaky(p),c;if(!ks.length)return;endRedo();c=clipFor(ks[0]);ks=ks.filter(function(k){return clipFor(k)===c;});
  REDO={clip:c,keys:ks,ask:ks.some(function(k){return !/^m\d$/.test(k);}),miss:{}};
  Object.keys(WRONG).forEach(function(t){if(ks.indexOf(t)>=0||REDO.ask&&t.indexOf(QS[c].id+"-")===0)delete WRONG[t];});
  ks.forEach(function(k){if(/^m\d$/.test(k))V.mid[+k.slice(1)]=false;});toLesson();seekTo(ST[c],!wait);}
function endRedo(){if(!REDO)return;REDO=null;V.mid=MIDS.map(function(m,n){return V.mid[n]||V.solved[m.clip];});}
function doneRedo(){REDO.keys.forEach(function(k){if(!REDO.miss[k])HARD[k]="got";});endRedo();stash();closeQ();showDeck();}
function toLesson(){stage(0);show("st-watch");offerDeck();size();}
var IDR=0;
function idle(now){if(V.atQ<0)return;var dr=Math.min(0.1,Math.max(0,(now-V.last)/1000)),n=IDLE+dr*(V.line?RATE:1);if(!V.held)IDLE=V.line&&speaking()?follow(IDLE,n,V.lineAt+AU.currentTime,dr):n;V.last=now;paint();IDR=requestAnimationFrame(idle);}
function wake(){cancelAnimationFrame(IDR);V.last=performance.now();IDR=requestAnimationFrame(idle);}
/* The question on the screen. phase is "" while it is told, then "ask", "right" or "why". at is when that began, and line is the recording being played since then.
   pick is the place chosen, and n the amount typed. */
var ACT={phase:"",at:0,line:0,lineAt:0,pick:null,n:0};
/* The places in the picture that can be clicked as an answer. */
var ZONES={},OVER=null;
function act(phase,pick,n){ACT={phase:phase,at:IDLE,line:0,lineAt:0,pick:pick||null,n:n||0};}
function speak(n,then){ACT.line=n;ACT.lineAt=IDLE;recap(n,then);}
function one(){return 1;}
/* Draw a question. In a clip, q and line are that clip's cues, and the question is still being told.
   The picture gets st. phase is "" while the question is told, then "ask", "right" or "why". pick is the answer chosen, and n the amount typed.
   p(word) is how far the explanation has got past that word, and at(word) is when it comes. */
function question(i,q,line,t){var on=V.atQ===i&&CUR,k=on?CUR:QS[i].tasks[0],now=IDLE,ph=on?ACT.phase:"",n=on?ACT.line:0,words=n?RECAP[n-1]:"",s=now-ACT.lineAt;
  function has(w){return n&&words.split(/\s+/).map(bare).indexOf(bare(w))>=0;}
  function at(w,j){return said("recap-"+n,words,w,j)-0.1;}
  function cue(w,d,j){if(!has(w))return 0;var b=at(w,j);return P(s,b,b+(d||0.5));}
  var told=!on?function(w,d,j){return q.p(line,w,d,j);}:ph===""?cue:one;
  var st={phase:ph,it:now+(on?0:t),ask:ph==="ask",right:ph==="right",why:ph==="why",pick:ph==="right"||ph==="why"?ACT.pick:null,n:ACT.n,z:now-ACT.at,s:s,p:ph==="right"||ph==="why"?cue:function(){return 0;},at:at,over:OVER,zones:{}};
  k.pic(st,told);if(!on)return;ZONES=st.zones;if(ph==="ask"&&k.type==="choice")Object.keys(ZONES).filter(gone).forEach(function(id){greyed(ZONES[id]);});}
/* A place they've already tried is greyed out with a cross in it, and can't be chosen again. */
function gone(id){return V.atQ>=0&&!!CUR&&tried(V.atQ,CUR).indexOf(id)>=0;}
function greyed(b){var x=b[0]+b[2]/2,y=b[1]+b[3]/2;X.save();X.fillStyle="rgba(84,92,112,0.42)";rr(b[0]+4,b[1]+4,b[2]-8,b[3]-10,10);X.fill();
  X.fillStyle="#f4f5f8";dot(x,y,25);X.strokeStyle="#545c70";X.lineWidth=7;X.lineCap="round";seg(x-9,y-9,x+9,y+9);seg(x+9,y-9,x-9,y+9);X.restore();}
/* small arrows that show the amount can be dragged upwards */
function nudge(x,y){for(var n=0;n<3;n++){var f=(IDLE*0.7+n/3)%1;X.save();X.globalAlpha*=Math.sin(f*PI)*0.85;X.strokeStyle="#2b3a67";X.lineWidth=6;X.lineCap="round";X.lineJoin="round";X.translate(x,y-f*44);X.beginPath();X.moveTo(-12,6);X.lineTo(0,-5);X.lineTo(12,6);X.stroke();X.restore();}}
/* The same, for amounts that are dragged onto a place in the picture. CARD is the one being dragged: which one, where it is, and where it's sliding back from. */
var CARD={i:-1,x:0,y:0,over:null,from:null,at:0},TOLD=false;
function placing(i,q,line,t){var on=V.atQ===i&&CUR,k=on?CUR:QS[i].tasks[0],now=IDLE,ph=on?ACT.phase:"",z=now-ACT.at,n=on?ACT.line:0,words=n?RECAP[n-1]:"",s=now-ACT.lineAt;
  function at(w,j){return said("recap-"+n,words,w,j)-0.1;}
  function cue(w,d,j){if(!n)return 0;var b=at(w,j);return P(s,b,b+(d||0.5));}
  var told=!on?function(w,d,j){return q.p(line,w,d,j);}:ph===""?cue:one,w=ph==="why"&&k.type!=="amount"?k.wrong[ACT.pick]:null,back=w?cue(w.back,0.7):0,land=lin(z,0.42,0.55);
  var st={phase:ph,t:on?0:t,n:ACT.n,p:cue,at:ph==="right"||ph==="why"?ACT.pick:null,f:ph==="right"||ph==="why"?land*(1-lin(back,0,0.3)):0,go:0,since:-1,over:CARD.over,zones:{},cells:{},
    lit:function(id){var a=ph==="ask"?gone(id)?0:(CARD.over===id?0.6:0.2+0.06*Math.sin(now*3)):ph==="right"&&ACT.pick===id?0.5:0;return a?[id==="cash"?K.bank:K.client,a]:null;},
    zone:function(g,m){Object.keys(m).forEach(function(id){st.zones[id]=g.col(m[id][0]);st.cells[id]=g.mid(m[id][0],m[id][1]);});}};
  st.place=k.type==="place";
  if(ph==="right")st.go=k.type==="amount"?1:k.blank||!k.goes?0:cue(k.goes,0.8);
  if(w&&w.goes){st.go=cue(w.goes,0.8)*(1-lin(back,0,0.3));if(cue(w.goes)>0)st.since=s-at(w.goes);}
  k.pic(st,told);if(on)ZONES=st.zones;
  if(k.type==="amount")return;
  var free=ph==="ask"&&CARD.i<0&&!CARD.from;
  if(ph==="ask"){Object.keys(st.zones).forEach(function(id){var b=st.zones[id],hot=CARD.over===id;if(gone(id)){greyed(b);return;}X.save();X.strokeStyle=hot?"#2b3a67":"#6d7fae";X.lineWidth=hot?6:3;if(!hot)X.setLineDash([12,9]);rr(b[0]+4,b[1]+4,b[2]-8,b[3]-10,10);X.stroke();X.restore();});
    if(free)k.home.forEach(function(h){nudge(h[0],h[1]-66);});}
  k.cards.forEach(function(c,j){var h=k.home[j],x=h[0],y=h[1],size=1,col=null;
    if(ph==="")size=told(k.when[j],0.4);
    else if(ph==="ask"){if(CARD.i===j){x=CARD.x;y=CARD.y;size=1.06;}else if(CARD.from&&CARD.from[2]===j){var b=eio((now-CARD.at)/0.4);x=L(CARD.from[0],h[0],b);y=L(CARD.from[1],h[1],b);if(b>=1)CARD.from=null;}else if(free)y+=Math.sin(now*2.2+j)*4;}
    else{var id=j?Object.keys(st.cells).filter(function(e){return e!==ACT.pick;})[0]:ACT.pick,to=st.cells[id],f0=ACT.start&&ACT.start[2]===j?ACT.start:h,e2=eio(z/0.45);x=L(L(f0[0],to[0],e2),h[0],back);y=L(L(f0[1],to[1],e2),h[1],back);size=L(L(1,0.62,e2),1,back);if(land>=1&&back<=0)return;}
    chit(x,y,size,c[0],c[1],col);});}
/* V.rt is the question to come back to, and V.next is the one to save: 1 means the second question of the clip, and 0.5 more means its new example. */
function openQ(i){var k=dueTask(i);V.atQ=i;TASK=Math.floor(V.rt||0);V.rt=0;V.part=upTo(STOPS[MIDS.length+i],QS[i].tasks[TASK].first);wake();begin(i,k);}
/* Save a right answer before Alice explains it, so closing the page while she talks cannot lose it. */
function accepted(i,k){V.next=k.missed&&k.alt?TASK+0.5:TASK+1;if(V.next===QS[i].tasks.length){V.solved[i]=true;if(V.first[i]===null)V.first[i]=!MISSES[QS[i].id];if(i===QS.length-1)lessonCards();}stash();}
/* The picture for working a question through shows the right answer. */
function pose(k){var sum=k.type==="amount";act("right",sum?null:k.a,sum?k.a:0);ACT.line=k.work;ACT.lineAt=IDLE;}
/* Start a question. If it wasn't already told at the end of the clip, Alice tells it first. */
function begin(i,k){CUR=k;if(!tried(i,k).length)k.open=false;k.missed=!!(k.alt&&MISSES[point(i,k)]&&(!REDO||REDO.miss[point(i,k)]));V.next=TASK+(QS[i].tasks[TASK]===k?0:0.5);stash();
  if(!k.say){showTask(i);return;}
  act("");lay(i,k,false);view();speak(k.say,function(){showTask(i);});}
/* The next task or the next clip. Nobody has to press a button to carry on. */
function onward(i){if(CUR.missed&&CUR.alt){begin(i,CUR.alt);return;}
  var on=QS[i].tasks[TASK+1];if(on&&point(i,on)===point(i,CUR)){TASK++;begin(i,on);return;}
  comeBack(point(i,CUR),function(){
    if(on){TASK++;begin(i,on);return;}
    if(REDO){doneRedo();return;}
    closeQ();V.g=ST[i+1];unload();play();stash();});}
/* A hint is only there for somebody who asks for it. Once it's open, it stays open for that question. */
function hint(k,p){var d=el("div","help hinted");function open(){d.innerHTML="";d.appendChild(el("p","hint nudge","Hint: "+k.nudge));}
  if(k.open)open();else d.appendChild(btn("Show a hint","psmall",function(){k.open=true;open();}));p.say.parentNode.insertBefore(d,p.say);}
function unhint(){var d=document.querySelector("#qpanel .hinted");if(d)d.remove();}
/* Set out a question in writing. ready is false while Alice is still telling it: the answers are there to read, but wait for her. */
function lay(i,k,ready){var p=panel(whichOne(i,k),k.facts,k.ask,ready?k.how:WAIT,k.btns&&k.btns.map(function(b){return b[1];}));
  if(k.nudge)hint(k,p);
  if(k.type==="amount")amount(i,k,p,ready);else if(k.type==="blank")blank(i,k,p,ready);else k.btns.forEach(function(b){var x=btn(b[1],"chipb",function(){k.drop(b[0]);});var no=tried(i,k).indexOf(b[0])>=0;x.disabled=!ready||no;if(no)x.classList.add("no");p.body.appendChild(x);});return p;}
/* Alice has finished telling the question, so the student can answer it. */
function showTask(i){var k=CUR,p;if(spent(i,k)){showHow(i);return;}act("ask");OVER=null;CARD={i:-1,x:0,y:0,over:null,from:null,at:0};
  k.drop=function(id,start){if(ACT.phase!=="ask")return;quiet();V.tries[i]++;var ok=id===k.a;act(ok?"right":"why",id);ACT.start=start;
    if(ok){accepted(i,k);explain(p,true,k.right);later(500,function(){speak(k.right,function(){later(350,function(){onward(i);});});});}
    else{var w=k.wrong[id];k.why=w.why;k.because=w.because;miss(i,k,id);explain(p,false,w.why);later(500,function(){speak(w.why,function(){retry(i);});});}};
  p=lay(i,k,true);if(k.type!=="amount"&&k.type!=="blank"){if(!tried(i,k).length)tip(k.tip||TOLD&&TIP.next||TIP.ask);TOLD=true;}help(i,k,p);ui();view();}
/* Read an amount such as 250, £1,800 or 12.50. Anything that could be read two ways, such as 6,50, gives null, so the student is asked to check it. */
function pounds(s){s=s.trim().replace(/^£\s*/,"");return /^(\d+|\d{1,3}((,\s?|\s)\d{3})+)(\.\d{1,2})?$/.test(s)?+s.replace(/[,\s]/g,""):null;}
/* A box for the amount. Each kind of wrong answer has its own explanation, then the student tries again. */
function amount(i,k,p,ready){var f=el("form","blank amt"),lab=el("label",null,"£"),inp=el("input"),go=el("button","btn",k.go||"Check"),say=el("span","hint");say.setAttribute("role","status");
  inp.setAttribute("aria-label","Amount in pounds");inp.inputMode="decimal";inp.autocomplete="off";lab.appendChild(inp);f.appendChild(lab);f.appendChild(go);f.appendChild(say);p.body.appendChild(f);f.onsubmit=function(e){e.preventDefault();};if(!ready){inp.disabled=go.disabled=true;return;}
  f.onsubmit=function(e){e.preventDefault();var v=pounds(inp.value);if(!inp.value.trim())return;if(v===null){say.textContent="Type a number, such as 250. Use a full stop for pence, such as 12.50.";return;}
    quiet();V.tries[i]++;
    if(v===k.a){accepted(i,k);explain(p,true,k.right);act("right",null,v);speak(k.right,function(){later(350,function(){onward(i);});});return;}
    var w=k.wrong.filter(function(x){return x.n===v||x.n==null;})[0];k.why=w.why;k.because=w.because;
    miss(i,k,v);explain(p,false,w.why);act("why",null,v);ACT.w=w;speak(w.why,function(){retry(i);});};
  if(!tried(i,k).length)tip(TIP.amount);inp.focus({preventScroll:true});}
/* A sentence with one word missing. */
function blank(i,k,p,ready){var f=el("form","blank"),inp=el("input"),go=el("button","btn","Check");inp.setAttribute("aria-label","Missing word");inp.autocomplete="off";inp.autocapitalize="none";inp.spellcheck=false;
  f.appendChild(el("span",null,k.before+" "));f.appendChild(inp);f.appendChild(el("span",null,"."));f.appendChild(go);p.body.className="task long";p.body.appendChild(f);f.onsubmit=function(e){e.preventDefault();};if(!ready){inp.disabled=go.disabled=true;return;}
  f.onsubmit=function(e){e.preventDefault();var v=inp.value.toLowerCase().replace(/[^a-z ]/g,"").replace(/^(a|the) /,"").trim();if(!v||inp.disabled)return;quiet();V.tries[i]++;
    if(k.a.indexOf(v)>=0||k.near.indexOf(v)>=0){accepted(i,k);explain(p,true,k.right);act("right");speak(k.right,function(){later(350,function(){onward(i);});});}
    else{miss(i,k,v);explain(p,false,k.why);act("why");speak(k.why,function(){retry(i);});}};
  if(!tried(i,k).length)tip(TIP.type);inp.focus({preventScroll:true});}
/* Some questions can be answered by clicking a place in the picture. */
(function(){var tap=null;
  function live(){return V.atQ>=0&&CUR&&CUR.type==="choice"&&ACT.phase==="ask"&&MID<0;}
  function zone(e){var r=vc.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*W,y=(e.clientY-r.top)/r.height*H;return live()&&Object.keys(ZONES).filter(function(id){var b=ZONES[id];return !gone(id)&&x>b[0]&&x<b[0]+b[2]&&y>b[1]&&y<b[1]+b[3];})[0]||null;}
  vc.addEventListener("pointerdown",function(e){tap=zone(e);});
  vc.addEventListener("pointermove",function(e){OVER=zone(e);vc.style.cursor=OVER?"pointer":"";});
  vc.addEventListener("pointerleave",function(){OVER=null;});
  vc.addEventListener("pointerup",function(e){var z=zone(e);if(z&&z===tap)CUR.drop(z);tap=null;});})();
/* Drag an amount on the picture itself. With one amount, clicking where it should go works too. */
(function(){var at=function(e){var r=vc.getBoundingClientRect();return [(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H];},tap=null;
  function live(){return V.atQ>=0&&CUR&&CUR.home&&ACT.phase==="ask"&&MID<0;}
  function on(p){var n=-1;CUR.home.forEach(function(h,j){if(Math.abs(p[0]-h[0])<(CUR.wide||150)&&Math.abs(p[1]-h[1])<80)n=j;});return n;}
  function zone(p){return Object.keys(ZONES).filter(function(id){var b=ZONES[id];return !gone(id)&&p[0]>b[0]&&p[0]<b[0]+b[2]&&p[1]>b[1]-20&&p[1]<b[1]+b[3]+20;})[0]||null;}
  /* the debit and the credit always go to different records, so placing one places the other */
  function placed(id,j){return j?Object.keys(ZONES).filter(function(z){return z!==id;})[0]:id;}
  vc.addEventListener("pointerdown",function(e){if(!live())return;var p=at(e),j=on(p);if(j<0){tap=CUR.type!=="pair"?zone(p):null;return;}tap=null;CARD={i:j,x:p[0],y:p[1],over:null,from:null,at:0};vc.setPointerCapture(e.pointerId);e.preventDefault();});
  vc.addEventListener("pointermove",function(e){if(!live())return;var p=at(e);vc.style.cursor=CARD.i>=0?"grabbing":on(p)>=0?"grab":CUR.type!=="pair"&&zone(p)?"pointer":"default";if(CARD.i>=0){CARD.x=p[0];CARD.y=p[1];CARD.over=zone(p);}});
  function end(e){var up=e.type==="pointerup",j=CARD.i,z=j>=0?CARD.over:tap,was=[CARD.x,CARD.y,j];tap=null;CARD.i=-1;CARD.over=null;
    if(up&&z&&live())CUR.drop(j>0?placed(z,j):z,j>=0?was:null);else if(j>=0){CARD.from=was;CARD.at=IDLE;}}
  vc.addEventListener("pointerup",end);vc.addEventListener("pointercancel",end);
  vc.addEventListener("touchstart",function(e){if(live()&&CARD.i>=0)e.preventDefault();},{passive:false});})();
function closeQ(){V.tok++;NEWQ=null;LINE++;V.part=0;V.tip=false;V.line=0;V.held=false;AU.onended=null;V.atQ=-1;TASK=0;CUR=null;act("");CARD.i=-1;CARD.from=null;MID=-1;shut();}
/* ---------- the question in writing ---------- */
/* What has happened, what is being asked, and how to answer. It opens as Alice starts to tell the question, so nobody has to remember what she said. It gives back the places for the answers and for the explanation. */
var WAIT="You can answer as soon as the question has been read out.",WRIT=-1;
/* Bring the picture to the top of the window, and then e as well if it would be out of sight. */
function view(e){var w=$("st-watch"),d=$("screen").parentNode.getBoundingClientRect().top-10;(w.classList.contains("full")?w:window).scrollBy({top:d+(e?Math.max(0,e.getBoundingClientRect().bottom-d-window.innerHeight+16):0),behavior:"smooth"});}
function panel(top,facts,ask,how,labels){var p=$("qpanel"),fs=el("ul","facts"),o={how:el("p","hint how",how),body:el("div","task"+(labels&&labels.some(function(s){return s.length>22;})?" long":"")),say:el("div","say")};p.innerHTML="";
  facts.forEach(function(f){fs.appendChild(el("li",null,f));});o.say.setAttribute("role","status");
  [el("p","qtop",top),el("h3","qlab","What's happened"),fs,el("h3","qlab","The question"),el("p","qtext",ask),o.how,o.body,o.say].forEach(function(e){p.appendChild(e);});
  if(p.hidden){p.hidden=false;$("st-watch").classList.add("ask");view();}return o;}
function shut(){WRIT=-1;var p=$("qpanel");if(p.hidden)return;p.hidden=true;p.innerHTML="";$("st-watch").classList.remove("ask");}
/* Everything Alice says about an answer is written out too. The picture shows it at the same time, so bring it back into view on a small screen. */
function explain(p,ok,n){p.body.innerHTML="";p.how.hidden=true;unhint();reply(p,ok,n);}
function reply(p,ok,n){p.say.innerHTML="";p.say.appendChild(el("div","verdict "+(ok?"good":ok===null?"":"bad"),RECAP[n-1]));view(p.say);}
/* Which question this is. An example that isn't in the list is the new one, asked after a mistake. */
function whichOne(i,k){var n=QS[i].tasks.indexOf(k),all=QS[i].tasks.length,s=i===QS.length-1?"Last question":"Your turn";return n<0?"A new example":all>1?s+", part "+(n+1)+" of "+all:s;}
function dueTask(i){var r=V.rt||0,k=QS[i].tasks[Math.floor(r)];return r%1&&k.alt?k.alt:k;}
/* While Alice tells the question at the end of a clip, it is already there in writing. */
function preview(){if(V.atQ>=0)return;var i=chAt(V.g),cs=CAPS[i],on=toAsk(i)&&!newOnes(i).length&&V.started&&V.g-ST[i]>=cs[cs.length-1][0]-0.4?i:-1;
  if(on===WRIT)return;if(on<0)shut();else{lay(i,dueTask(i),false);WRIT=i;}}
/* ---------- the surprise questions ---------- */
function midTime(n){var m=MIDS[n];return ST[m.clip]+CAPS[m.clip][m.line-1][1]+0.1;}
function openMid(n){V.atQ=MIDS[n].clip;MID=n;V.part=0;MST={phase:"",at:IDLE};wake();stash();if(REDO&&MIDS[n].again){written([["m"+n,MIDS[n].again]],midOver);return;}choice(false);view();recap(MIDS[n].lead,function(){askMid();});}
/* Set out Theo's moment in writing. ready is false while Alice is still telling it. */
function choice(ready,pick){var m=MIDS[MID],p=panel("Stop and think",m.facts,m.q,ready?"Click one of the buttons.":WAIT);
  p.bs=(m.btns||[["stop","No, stop him"],["go","Yes, let him"]]).map(function(c){var b=btn(c[1],"chipb "+c[0],function(){pick(p,c[0]);});var no=had("m"+MID,c[0]);b.disabled=!ready||no;if(no)b.classList.add("no");p.body.appendChild(b);return b;});return p;}
function missMid(what,last){var t=WRONG["m"+MID]||(WRONG["m"+MID]=[]);t.push(what);slipped("m"+MID,last);}
function askMid(){var m=MIDS[MID];MST.phase="";
  choice(true,function(p,c){quiet();
    if(c!==m.ok){MST={phase:"why",at:IDLE};V.mid[MID]=true;missMid(c,true);explain(p,false,m.why);midEnd(m.why);}
    else if(m.reasons){MST.q=true;reasons(false);view();recap(m.ask,askWhy);}
    else midDone(p);});tip(m.btns?TIP.choose:TIP.stop);ui();}
function midDone(p){var m=MIDS[MID];V.mid[MID]=true;stash();MST={phase:"right",at:IDLE};explain(p,true,m.right);midEnd(m.right);}
/* Alice explains, and then the lesson carries on. There are only two buttons, so somebody who picked the wrong one isn't asked again. */
function midEnd(n){recap(n,function(){later(350,function(){comeBack("m"+MID,midOver);});});}
/* Carry on from there, or go back to the deck page if that was all they came for. */
function midOver(){V.mid[MID]=true;if(REDO&&!REDO.ask&&REDO.keys.every(function(k){return V.mid[+k.slice(1)];})){doneRedo();return;}
  var x=midTime(MID)+0.05;closeQ();V.g=x;unload();play();stash();}
/* Stopping Theo could be a lucky guess, so the student also picks the reason. When only the right reason is left, Alice gives it. */
function reasons(ready,pick){var m=MIDS[MID],p=panel("Stop and think",m.facts,m.askKey.replace(/\*/g,""),ready?"Click the right reason.":WAIT);p.body.className="task long why";
  p.bs=m.reasons.map(function(r){var b=btn(r[0],"chipb",function(){pick(p,b,r[1]);});var no=had("m"+MID,r[0]);b.disabled=!ready||no;if(no)b.classList.add("no");p.body.appendChild(b);return b;});return p;}
function askWhy(){var m=MIDS[MID];reasons(true,function(p,b,why){quiet();p.bs.forEach(function(x){x.disabled=true;});
    if(!why){b.classList.add("yes");p.say.innerHTML="";later(600,function(){midDone(p);});return;}
    b.classList.add("no");var left=p.bs.filter(function(x){return !x.classList.contains("no");}),last=left.length<2;if(last)V.mid[MID]=true;missMid(b.textContent,last);reply(p,false,why);
    recap(why,function(){if(!last){left.forEach(function(x){x.disabled=false;});return;}left[0].classList.add("yes");reply(p,null,m.why);midEnd(m.why);});});
  tip(TIP.why);ui();}
/* ---------- a new example, in writing ----------
   When somebody comes back to a point from the deck page, a question can have a new example ready, so that nobody passes by repeating what Alice said.
   It's called again, and it isn't read out: {facts, ask, btns, a, good, wrong}. Without btns, they type an amount. NEWQ is the one on the screen. */
var NEWQ=null;
function newOnes(i){return REDO&&QS[i]?QS[i].tasks.filter(function(k){return k.again&&REDO.keys.indexOf(point(i,k))>=0;}).map(function(k){return [point(i,k),k.again];}):[];}
/* A clip normally ends when its question has been told. If new examples are coming instead, it ends just before that. */
function endOf(i){var c=CAPS[i];return ST[i]+(newOnes(i).length?c[c.length-1][0]-0.3:CHS[i].dur);}
function openNew(i){V.atQ=i;V.part=0;wake();written(newOnes(i),doneRedo);}
function written(list,done){var key=list[0][0],x=NEWQ=list[0][1],n=0,p=panel("A new example",x.facts,x.ask,x.how,x.btns&&x.btns.map(function(b){return b[1];}));act("ask");view();
  function say(ok,s){p.say.innerHTML="";p.say.appendChild(el("div","verdict "+(ok?"good":ok===null?"":"bad"),s));view(p.say);}
  /* Long enough to read it, then carry on. */
  function reading(t){return 2000+t.split(" ").length*330;}
  function over(ok){act("right");p.body.innerHTML="";p.how.hidden=true;say(ok,x.good);later(reading(x.good),function(){if(list.length>1)written(list.slice(1),done);else done();});}
  function bad(s){n++;slipped(key,false);act("why");say(false,s);}
  if(x.btns){var bs=x.btns.map(function(b){var c=btn(b[1],"chipb",function(){if(b[0]===x.a){over(true);return;}c.disabled=true;c.classList.add("no");bad(x.wrong);
    if(n>x.btns.length-2){bs.forEach(function(q){q.disabled=true;});later(reading(x.wrong),function(){over(null);});}});p.body.appendChild(c);return c;});return;}
  var f=el("form","blank amt"),lab=el("label",null,"£"),inp=el("input");inp.setAttribute("aria-label","Amount in pounds");inp.inputMode="decimal";inp.autocomplete="off";lab.appendChild(inp);f.appendChild(lab);f.appendChild(el("button","btn","Check"));p.body.appendChild(f);
  f.onsubmit=function(e){e.preventDefault();var v=pounds(inp.value);if(!inp.value.trim())return;if(v===x.a)over(true);else if(v!==null&&n){slipped(key,false);over(null);}else if(v===null)say(null,"Type a number, such as 250. Use a full stop for pence, such as 12.50.");else bad(x.wrong);};}
/* ---------- build chapter list + checkpoints ---------- */
(function(){var h="";CHS.forEach(function(c,i){h+='<li><button data-i="'+i+'"><span class="n">'+c.n+'</span><span class="t">'+c.title+'</span><span class="s"></span></button></li>';});
  $("chapters").innerHTML=h;
  Array.prototype.forEach.call($("chapters").querySelectorAll("button"),function(b){b.addEventListener("click",function(){seekTo(ST[parseInt(b.dataset.i,10)],true);});});
  })();
$("p-play").onclick=function(){if(V.line)hold();else if(V.playing)stop();else play(true);};
$("screen").onclick=function(){if(V.atQ>=0)return;if(V.playing)stop();else play(true);};
$("p-replay").onclick=function(){seekTo(ST[chAt(V.g)],true);};
function narration(){V.narr=!V.narr;$("p-narr").textContent=V.narr?"Narration on":"Narration off";$("p-narr").classList.toggle("off",!V.narr);AU.muted=!V.narr;if(!V.narr)setFull(true);stash();}
$("p-narr").onclick=function(){if($("p-sound").hidden)narration();else $("p-quiet").onclick();};
function setFull(on){FULL=on;$("p-full").textContent=on?"Captions on":"Captions off";$("p-full").classList.toggle("off",!on);stash();paint();}
$("p-full").onclick=function(){setFull(!FULL);};
var NOPE=0;
$("p-bar").onclick=function(e){var r=$("p-bar").getBoundingClientRect(),x=(e.clientX-r.left)/r.width*fullTime(),g;if(!V.started&&firstUnsolved()>=0)return;
  if(x<=Math.max(clock(reach()),here())){$("p-nope").hidden=true;g=filmAt(x);if(g<=reach())seekTo(g,V.playing);return;}
  $("p-nope").hidden=false;clearTimeout(NOPE);NOPE=setTimeout(function(){$("p-nope").hidden=true;},2500);};
window.addEventListener("resize",size);
/* The picture changes size when a question opens beside it, so draw it sharply again once it has settled. */
var FIT=0;if(window.ResizeObserver)new ResizeObserver(function(){clearTimeout(FIT);FIT=setTimeout(function(){if(vc.offsetWidth)size();},80);}).observe(vc);
function redo(){SETS={};size();}
/* Every question is asked again. The flashcards stay. */
$("retake").onclick=$("p-again").onclick=$("look-retake").onclick=$("fin-retake").onclick=function(){V.look=false;V.solved=CHS.map(function(){return false;});V.first=CHS.map(function(){return null;});V.tries=CHS.map(function(){return 0;});V.mid=MIDS.map(function(){return false;});MISSES={};WRONG={};HARD={};REDO=null;SHOWN=-2;V.far=0;seekTo(0,true);};
$("p-fin").onclick=function(e){e.stopPropagation();};$("fin-look").onclick=function(){play(true);};
/* ---------- the words, to read or to jump back to ---------- */
var SHOWN=-2;
function script(){var u=firstUnsolved(),box=$("script");if(box.hidden)return;if(u!==SHOWN){SHOWN=u;fillScript(u,box);}
  var lim=reach();Array.prototype.forEach.call(box.querySelectorAll("button"),function(b){var no=+b.dataset.g>lim;if(b.disabled!==no)b.disabled=no;});}
function fillScript(u,box){box.innerHTML="";
  CHS.forEach(function(c,i){box.appendChild(el("h3",null,c.title));if(u>=0&&i>u){box.appendChild(el("p","hint","Opens when you reach this clip."));return;}
    CAPS[i].forEach(function(l){var b=btn("","",function(){seekTo(ST[i]+l[0],true);$("screen").scrollIntoView({block:"start",behavior:"smooth"});});b.dataset.g=ST[i]+l[0];b.appendChild(el("b",null,l[3]?"Theo":"Alice"));b.appendChild(el("span",null,l[2]));box.appendChild(b);});});}
$("p-script").onclick=function(){var b=$("script");b.hidden=!b.hidden;$("p-script").setAttribute("aria-expanded",String(!b.hidden));SHOWN=-2;script();};
(function(){var w=$("st-watch"),b=$("p-big"),go=w.requestFullscreen||w.webkitRequestFullscreen;b.hidden=!go||!(document.fullscreenEnabled||document.webkitFullscreenEnabled);
  function on(){return document.fullscreenElement||document.webkitFullscreenElement;}
  b.onclick=function(){if(on())(document.exitFullscreen||document.webkitExitFullscreen).call(document);else go.call(w);};
  ["fullscreenchange","webkitfullscreenchange"].forEach(function(e){document.addEventListener(e,function(){b.textContent=on()?"Exit full screen":"Full screen";w.classList.toggle("full",!!on());size();});});})();
document.addEventListener("keydown",function(e){if($("st-watch").hidden||/INPUT|TEXTAREA|SELECT|BUTTON/.test(e.target.tagName))return;
  if(e.key===" "){e.preventDefault();$("p-play").click();}else if(e.key==="ArrowLeft"&&V.atQ<0)seekTo(V.g-5,V.playing);else if(e.key==="ArrowRight"&&V.atQ<0&&V.g+5<=reach())seekTo(V.g+5,V.playing);});
unstash();LOADING=false;
/* Canvas text does not trigger font loading by itself, so ask for each weight. */
function dress(){if(document.fonts&&document.fonts.load)Promise.all([300,400,500,600,700].map(function(w){return document.fonts.load(w+" 20px Outfit");})).then(redo,redo);}
dress();$("font").addEventListener("load",dress);
size();
