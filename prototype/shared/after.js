"use strict";
/* What comes after the film: the lesson's own flashcards page, how it went, and the feedback form. */
var POINTS=CARDS[LESSON.key].points;
function stage(n){var ls=$("stages").children;for(var i=0;i<ls.length;i++){ls[i].className=i<n?"done":(i===n?"on":"");}}
function tile(k,v){return '<div class="stat"><div class="k">'+k+'</div><div class="v">'+v+'</div></div>';}
function gapsHtml(){return POINTS.map(function(p,n){var ok=!p[1].some(function(k){return MISSES[k];}),left=shaky(p),hard=left.some(function(k){return HARD[k];});
  return '<li class="'+(ok||!left.length?"yes":"more")+'"><b>'+(ok?"You knew this":!left.length?"You've got this now":hard?"Worth another look":"Needs more work")+'</b>'+p[0]+(left.length?'<button class="psmall" data-p="'+n+'">Watch and try again</button>':"")+'</li>';}).join("");}
["cd-sum","dn-gaps"].forEach(function(id){$(id).addEventListener("click",function(e){var b=e.target.closest("button[data-p]");if(b)tryAgain(POINTS[+b.dataset.p]);});});
/* This lesson's cards join the deck when the last question is right. */
function lessonCards(){addCards(LESSON.key,V.first,MISSES);offerDeck();}
function deckStats(){var ids=ALL.filter(function(c){return !waiting(c);}).map(function(c){return c.name;}).filter(has),due=dueIds().length,fresh=ids.filter(function(id){return BANK[id].state==="new";}).length;
  return ids.length+(ids.length===1?" card, ":" cards, ")+due+" due now"+(fresh?", "+fresh+" new":"");}
function showDeck(){stop();stage(1);show("st-cards");window.scrollTo({top:0,behavior:"smooth"});renderDeck();}
/* Called whenever a count on the page may have changed. */
function deckChanged(){if(!$("st-cards").hidden)renderDeck();if(!$("st-done").hidden)nextUp();offerDeck();}
function nextUp(){$("dn-next").textContent=nextText();}
function renderDeck(){watchDeck();
  var n=dueIds().length,all=QS.every(function(q,i){return V.solved[i];}),hard=POINTS.filter(function(p){return p[1].some(function(k){return MISSES[k];});}),extra=ALL.filter(function(c){return c.needs&&needed(c,MISSES)&&has(c.name);}).length;
  $("cd-head").textContent=firstUnsolved()<0?"You've finished the lesson":"Your flashcards";$("cd-notes").hidden=!all;$("cd-sum").innerHTML=all?gapsHtml():"";$("cd-more").hidden=!all;
  $("cd-lede").textContent=(all?(hard.length?(hard.length===1?"One point needs":hard.length+" points need")+" more work, so we've added "+extra+" extra card"+(extra===1?"":"s")+". ":"You got every question right first time. "):"")+"Try to remember each answer before you look. New cards usually come up twice, a few minutes apart.";
  var late=ALL.filter(waiting).length;$("cd-stats").textContent=deckStats()+(n?"":". "+nextText())+(late?(n?". ":" ")+(late===1?"A new case turns":late+" new cases turn")+" up here about a week after the lesson.":"");$("cd-gaps").innerHTML="";
  bin();
  ALL.forEach(function(c){if(!has(c.name)||waiting(c))return;var v=card(c.name),li=el("li"),ms=BANK[c.name].due-Date.now();li.appendChild(el("span",null,v.front.replace(BLANK,"[...]")));li.appendChild(el("em",ms<=0?"now":"",ms<=0?"Due":"In "+span(ms)));$("cd-gaps").appendChild(li);});
  $("cd-go").disabled=!n;$("cd-go").textContent=n?"Study "+n+" card"+(n>1?"s":""):"Nothing due yet";}
CAPS[CHS.length-1].slice(1,-1).forEach(function(c){var li=el("li");li.appendChild(el("p",null,c[2]));$("cd-said").appendChild(li);});
function buildDeck(){lessonCards();showDeck();}
/* Watch the clip a card comes from. */
function watchClip(name){endRedo();toLesson();seekTo(ST[FIND[name].clip],true);window.scrollTo({top:0,behavior:"smooth"});}
function ended(){stage(3);
  var again=S.log.filter(function(x){return x.g===0;}).length,right=POINTS.filter(function(p){return !p[1].some(function(k){return MISSES[k];});}).length;
  $("dn-stats").innerHTML=tile("Points you knew",right+" / "+POINTS.length)+tile("Grades given",String(S.log.length))+tile("Marked Again",String(again));
  $("dn-gaps").innerHTML=built()&&V.first[0]!==null?gapsHtml():"";
  var box=$("dn-tired"),cl=S.tired.map(function(id){return card(id).clip;}).filter(function(c,i,a){return a.indexOf(c)===i;});box.innerHTML="";box.hidden=!cl.length;
  if(cl.length){box.appendChild(el("p",null,(S.tired.length===1?"One card kept catching you out, so it's":S.tired.length+" cards kept catching you out, so they're")+" resting until tomorrow. Watching that part again might help."));
    cl.forEach(function(c){box.appendChild(btn("Watch: "+CHS[c].title,"psmall",function(){endRedo();toLesson();seekTo(ST[c],true);}));});}
  offerDeck();nextUp();save();}
function offerDeck(){var b=$("deck-open");b.hidden=!built();if(built())b.textContent="Open your deck ("+dueIds().length+" due)";}
function payload(extra){var o={completedAt:new Date().toISOString(),
  checkpoints:QS.map(function(q,i){return {id:q.id,topic:q.topic,firstTry:V.first[i]===true,attempts:V.tries[i]};}),missed:Object.keys(MISSES),hard:Object.keys(HARD),
  grades:S.log.map(function(x){return {id:FIND[x.id].id,g:x.g};})};
  if(extra){for(var k in extra)o[k]=extra[k];}return o;}
/* TEMPORARY: feedback is kept in this browser's localStorage only, so nothing reaches us by itself. The button copies it, for the student to paste into a message.
   This will move to a real database later. Each save appends one run to the stored list. */
var FB_KEY=saveName(LESSON.key,"feedback");
function save(extra,done){var ok=false;
  try{var list=JSON.parse(localStorage.getItem(FB_KEY)||"[]");if(!Array.isArray(list))list=[];
    list.push(payload(extra));ok=store(FB_KEY,list);}catch(e){}
  if(done)done(ok);}
$("cd-go").onclick=function(){if(!dueIds().length)return;stage(2);startReview();};
$("deck-open").onclick=$("dn-deck").onclick=showDeck;$("cd-watch").onclick=$("dn-watch").onclick=function(){toLesson();};
Array.prototype.forEach.call($("fb-use").querySelectorAll("button"),function(b){b.addEventListener("click",function(){S.use=b.dataset.v;
  Array.prototype.forEach.call($("fb-use").querySelectorAll("button"),function(x){x.classList.remove("on");});b.classList.add("on");});});
$("fb-course").onchange=function(){var on=this.value==="None of the above";$("fb-more").hidden=!on;if(on)$("fb-other").focus();};
/* The feedback as a message. It's shown as well as copied, because some browsers refuse to copy. */
function feedbackText(o){var known=POINTS.filter(function(p){return !p[1].some(function(k){return MISSES[k];});}).length;
  return ["My feedback on "+CARDS[LESSON.key].name,"Preparing with: "+(o.courseOther||o.course||"I didn't say"),"Would use it weekly: "+(o.wouldUse||"I didn't say"),"The weakest part: "+(o.comment.trim()||"I didn't say"),"Points I knew: "+known+" of "+POINTS.length].join("\n");}
$("fb-send").onclick=function(){var o={course:$("fb-course").value||null,courseOther:$("fb-more").hidden?null:$("fb-other").value.trim()||null,wouldUse:S.use,comment:$("fb-text").value.slice(0,2000)},box=$("fb-copy"),say=function(ok){
    $("fb-status").textContent=ok?"Copied. Now paste it into a message to whoever sent you the link.":"Your browser didn't let us copy it. Copy the words below, and paste them into a message to whoever sent you the link.";if(!ok){box.focus();box.select();}};
  save(o);box.value=feedbackText(o);$("fb-out").hidden=false;box.style.height="auto";box.style.height=box.scrollHeight+4+"px";
  try{navigator.clipboard.writeText(box.value).then(function(){say(true);},function(){say(false);});}catch(e){say(false);}};
/* Cards added since somebody finished the lesson join their deck. */
if(built()&&firstUnsolved()<0)addCards(LESSON.key,V.first,MISSES);
offerDeck();watchDeck();
/* The home page can send somebody to one part of the lesson (#clip-2), or back to a point they got wrong (#try-3). It waits for them to press play, because a browser won't start the sound by itself. */
(function(){var m=/^#(clip|try)-(\d+)$/.exec(location.hash),n=m?+m[2]-1:-1;if(!m)return;
  if(m[1]==="try"){if(POINTS[n]&&shaky(POINTS[n]).length)tryAgain(POINTS[n],true);}
  else if(ST[n]!=null&&ST[n]<=reach())seekTo(ST[n],false);})();

/* frame access for automated checks */
window.__vid={rate:setRate,recaps:RECAP,playing:function(){return V.playing||V.atQ>=0;},far:function(){return V.far;},drift:function(){var i=chAt(V.g),c=capAt(i,V.g-ST[i]);return c.idx<0||!speaking()||AU.currentTime<0.15||AU.currentTime>LEN[i][c.idx]-0.3?null:V.g-ST[i]-CAPS[i][c.idx][0]-AU.currentTime;},mids:MIDS,toMid:function(n){var i=MIDS[n].clip;stop();closeQ();V.rt=0;V.mid[n]=false;for(var j=0;j<i;j++)V.solved[j]=V.first[j]=true;V.started=true;V.g=midTime(n)-1;play();},midTime:midTime,jump:function(i,back){stop();closeQ();V.rt=0;for(var j=0;j<i;j++)V.solved[j]=V.first[j]=true;V.started=true;V.mid=MIDS.map(function(){return true;});V.g=ST[i]+CHS[i].dur-(back||1.5);play();},caps:CAPS,total:TOTAL,starts:ST,durs:CHS.map(function(c){return c.dur;}),
  sheet:function(ci,n,cols){var cw=320,chh=180,rows=Math.ceil(n/cols),cv=document.createElement("canvas");cv.width=cols*cw;cv.height=rows*chh;var cx=cv.getContext("2d"),prev=X;
    for(var k=0;k<n;k++){var lt=0.05+(CHS[ci].dur-0.1)*k/(n-1),col=k%cols,row=Math.floor(k/cols);X=cx;X.setTransform(cw/W,0,0,chh/H,col*cw,row*chh);
      X.save();X.beginPath();X.rect(0,0,W,H);X.clip();drawFrame(ST[ci]+lt,{atQ:k===n-1});X.restore();
      X.setTransform(1,0,0,1,0,0);X.fillStyle="#d00";X.font="bold 14px monospace";X.textAlign="left";X.textBaseline="alphabetic";X.fillText(lt.toFixed(1)+"s",col*cw+6,row*chh+16);}
    X=prev;return cv.toDataURL("image/png");},
  frame:function(g,q,fs){var cv=document.createElement("canvas");cv.width=W;cv.height=H;var prev=X,pf=CAPFS;CAPFS=fs||28;var pb=BIG;BIG=fs>40?1.35:1;X=cv.getContext("2d");drawFrame(g,{atQ:!!q});CAPFS=pf;BIG=pb;X=prev;return cv.toDataURL("image/png");}};
