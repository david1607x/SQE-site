"use strict";
/* The home page. It says how many minutes of cards there are today, then which lesson comes next.
   People give up on flashcards when the pile gets too big, so it talks about minutes, stops at a daily limit, and never says how many are waiting. */
var GAP=7;
var LESSONS=Object.keys(CARDS).map(function(k){var c=CARDS[k];c.key=k;return c;}).sort(function(a,b){return a.no-b.no;});
/* How far somebody has got in a lesson: where they are, which parts are done, and what they got wrong. */
function readPlace(l){var p=null;try{p=JSON.parse(localStorage.getItem(saveName(l.key,"progress")));}catch(e){}
  if(!p||!Array.isArray(p.solved))p={solved:[],first:[]};
  /* The last clip is a summary with no question, so somebody who has answered them all has finished. */
  var qs=l.clips.length-1,parts=0;while(p.solved[parts]===true)parts++;
  return {started:!!p.started||parts>0,parts:Math.min(parts,l.clips.length),done:parts>=qs,first:Array.isArray(p.first)?p.first:[],misses:p.misses&&typeof p.misses==="object"?p.misses:{},hard:p.hard&&typeof p.hard==="object"?p.hard:{}};}
var PLACE={};
function readPlaces(){LESSONS.forEach(function(l){var p=PLACE[l.key]=readPlace(l);
  /* Cards added since somebody finished a lesson join their deck. */
  if(p.done&&ALL.some(function(c){return c.lesson===l.key&&BANK[c.name];}))addCards(l.key,p.first,p.misses);});}
/* The lesson to do next: one that's been started comes before one that hasn't. */
function nextLesson(){return LESSONS.filter(function(l){return PLACE[l.key].started&&!PLACE[l.key].done;})[0]||LESSONS.filter(function(l){return !PLACE[l.key].done;})[0]||null;}
function minutes(sec){var n=Math.max(1,Math.round(sec/60));return n===1?"1 minute":n+" minutes";}
function doneToday(){var d=study().days[dayName()];return d?+d.seconds||0:0;}
/* Whole days since they last answered a card. */
function away(){var d=Object.keys(study().days).sort().pop();return d?Math.round((Date.parse(dayName())-Date.parse(d))/DAY):0;}
/* Choose cards that take about this long. Cards being learned come first, then the ones that have waited longest, then new ones. Two from the same lesson are kept apart where possible. */
function choose(sec){var rank={learn:0,review:1,"new":2},per=perCard(),t=0,last="",out=[];
  var pick=dueIds().sort(function(a,b){return rank[BANK[a].state]-rank[BANK[b].state]||BANK[a].due-BANK[b].due;}).filter(function(n){if(t>=sec)return false;t+=per*(BANK[n].state==="new"?2:1);return true;});
  while(pick.length){var i=pick.findIndex(function(n){return FIND[n].lesson!==last&&BANK[n].state===BANK[pick[0]].state;});out.push(pick.splice(Math.max(0,i),1)[0]);last=FIND[out[out.length-1]].lesson;}
  return out;}
var TODAY=[];
function renderHome(){var s=study(),used=doneToday(),left=s.minutes*60-used,due=dueIds(),les=nextLesson(),gap=away(),off=s.off.indexOf(new Date(Date.now()-4*60*MIN).getDay())>=0,any=built();
  $("hm-date").textContent=new Date().toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long"});
  TODAY=choose(left>=30?left:5*60);var len=minutes(secondsFor(TODAY)),head,text,go="",lesFirst=false;
  if(!any){head=PLACE[LESSONS[0].key].started?"Carry on where you stopped":"Start with a short story";text="Each lesson is a cartoon of about ten minutes. It stops to ask you things, and getting them wrong is fine. Your flashcards appear here once you've finished one.";lesFirst=true;}
  else if(!due.length){head="Nothing to go over today";text=nextText().replace("Your next card is due","Your cards come back");lesFirst=!!les;}
  else if(left<30){head="That's your cards for today";text="You've done "+minutes(used)+". The rest can wait until tomorrow.";go="Do 5 more minutes";lesFirst=!!les;}
  else if(gap>=GAP){head="Welcome back";text="You haven't lost anything. Here's about "+len+" to pick things up again. The rest will come back a little at a time.";go="Start the cards";}
  else if(off){head="It's your day off";text="Your cards will wait until tomorrow. If you'd like to do some anyway, there's about "+len+".";go="Do them anyway";lesFirst=!!les;}
  else{head="About "+len+" of cards";text=used>30?"You've already done "+minutes(used)+" today.":"Try to remember each answer before you look.";go="Start the cards";}
  $("hm-head").textContent=head;$("hm-text").textContent=text;$("hm-go").hidden=!go;$("hm-go").textContent=go;$("hm-go").className="btn"+(lesFirst?" ghost":"");
  var a=$("hm-lesson"),t=$("hm-then");a.hidden=!lesFirst||!les;t.hidden=lesFirst||!les;
  if(les){var p=PLACE[les.key],what=(p.started?"Carry on with ":"Watch ")+les.name;a.href=les.page;a.textContent=what;t.innerHTML="";t.appendChild(document.createTextNode("Then, if you have time: "));var k=el("a",null,les.name);k.href=les.page;t.appendChild(k);t.appendChild(document.createTextNode(p.started?", from where you stopped.":", about "+les.minutes+" minutes."));}
  if(go&&!lesFirst)$("hm-go").parentNode.insertBefore($("hm-go"),a);else $("hm-go").parentNode.insertBefore(a,$("hm-go"));
  points();lessons();$("hm-deck").hidden=$("hm-set").hidden=!any;if(any){list();bin();settings(s);}}
/* What they got wrong in a lesson and haven't put right since. */
function points(){var ul=$("hm-points"),n=0;ul.innerHTML="";LESSONS.forEach(function(l){var p=PLACE[l.key];if(!p.done)return;l.points.forEach(function(q,i){
    if(n>=4||!q[1].some(function(k){return p.misses[k]&&p.hard[k]!=="got";}))return;n++;
    var li=el("li"),d=el("div");d.appendChild(el("b",null,q[0]));d.appendChild(el("span",null,l.name));li.appendChild(d);var a=el("a","psmall","Watch and try again");a.href=l.page+"#try-"+(i+1);li.appendChild(a);ul.appendChild(li);});});
  $("hm-again").hidden=!n;}
function lessons(){var ul=$("hm-lessons"),nx=nextLesson();ul.innerHTML="";LESSONS.forEach(function(l){var p=PLACE[l.key],li=el("li",nx===l?"next":""),d=el("div"),qs=l.clips.length-1;
  d.appendChild(el("b",null,l.no+". "+l.name));d.appendChild(el("span",null,p.done?"Finished":p.started?"You've done "+p.parts+" of "+qs+" parts":"About "+l.minutes+" minutes"));
  var bar=el("i","bar"),f=el("i");f.style.width=(p.done?100:p.parts/qs*100)+"%";bar.appendChild(f);bar.setAttribute("aria-hidden","true");d.appendChild(bar);li.appendChild(d);
  var a=el("a","psmall",p.done?"Watch again":p.started?"Carry on":"Watch");a.href=l.page;a.setAttribute("aria-label",a.textContent+": "+l.name);li.appendChild(a);ul.appendChild(li);});}
/* Every card, by lesson. Opening one shows its answer, and lets them change it, delete it, or watch where it comes from. */
var OPEN=null;
function list(){var box=$("hm-cards"),q=$("hm-find").value.trim().toLowerCase(),n=0,all=0;box.innerHTML="";
  LESSONS.forEach(function(l){var ul=el("ul","rows cards"),k=0;ALL.forEach(function(c){if(c.lesson!==l.key||!has(c.name)||waiting(c))return;all++;var v=card(c.name),words=v.front.replace(/\{\{|\}\}/g,"")+" "+v.back;if(q&&words.toLowerCase().indexOf(q)<0)return;k++;n++;
      var li=el("li"),b=btn("","row",function(){OPEN=OPEN===c.name?null:c.name;list();var x=box.querySelector('[data-c="'+c.name+'"]');if(x)x.focus();}),ms=BANK[c.name].due-Date.now();b.dataset.c=c.name;b.setAttribute("aria-expanded",String(OPEN===c.name));
      b.appendChild(el("span",null,v.front.replace(BLANK,OPEN===c.name?"$1":"[...]")));b.appendChild(el("em",ms<=0?"now":"",ms<=0?"Today":"In "+span(ms)));li.appendChild(b);
      if(OPEN===c.name){var d=el("div","open");if(v.back)d.appendChild(el("p",null,v.back));var r=el("div","btnrow");r.appendChild(btn("Edit","psmall",function(){browse(c.name);}));r.appendChild(btn("Delete","psmall",function(){BANK[c.name].gone=true;keep([c.name]);OPEN=null;renderHome();}));r.appendChild(btn("Watch where this comes from","psmall",function(){watchClip(c.name);}));d.appendChild(r);li.appendChild(d);}
      ul.appendChild(li);});
    if(k){var det=el("details","all"),s=el("summary",null,l.name+" ("+k+")");det.open=!!q||!!OPEN&&FIND[OPEN].lesson===l.key;det.appendChild(s);det.appendChild(ul);box.appendChild(det);}});
  if(q&&!n)box.appendChild(el("p","count","No card has that in it."));$("hm-count").textContent=all+(all===1?" card":" cards")+" from the lessons you've finished.";}
$("hm-find").addEventListener("input",function(){OPEN=null;list();});
/* Change the wording of one card, then come back to the list. */
var EDITING=null;
function browse(name){EDITING=name;S.queue=[name];S.shown=false;S.rest=false;show("st-review");$("rv-count").textContent="";$("rv-done").style.width=$("rv-back2").style.width="0";$("rv-rest").hidden=true;$("rv-gone").hidden=$("rv-stuck").hidden=true;$("rv-foot").hidden=true;editCard();window.scrollTo(0,0);}
["rv-save","rv-cancel","rv-restore"].forEach(function(id){var was=$(id).onclick;$(id).onclick=function(){if(!EDITING){was();return;}
  if(id==="rv-save"&&!$("rv-front").value.trim())return;if(id!=="rv-cancel")was();OPEN=EDITING;EDITING=null;$("rv-foot").hidden=false;home();var x=document.querySelector('[data-c="'+OPEN+'"]');if(x)x.scrollIntoView({block:"center"});};});
function settings(s){$("hm-min").value=String(s.minutes);var box=$("hm-off");box.innerHTML="";["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].forEach(function(d,i){var n=(i+1)%7,on=s.off.indexOf(n)>=0,b=btn(d,on?"on":"",function(){var s2=study();s2.off=on?s2.off.filter(function(x){return x!==n;}):s2.off.concat(n);store(STUDY_KEY,s2);renderHome();$("hm-off").children[i].focus();});b.setAttribute("aria-pressed",String(on));box.appendChild(b);});}
$("hm-min").onchange=function(){var s=study();s.minutes=+this.value;store(STUDY_KEY,s);renderHome();};
$("hm-go").onclick=function(){if(TODAY.length)startReview(TODAY.slice());else renderHome();};
function home(){show("st-home");renderHome();window.scrollTo(0,0);}
$("dn-home").onclick=home;
/* The three things every page with cards has to say for itself. */
function watchClip(name){var c=FIND[name];location.href=CARDS[c.lesson].page+"#clip-"+(c.clip+1);}
function deckChanged(){if(!$("st-home").hidden){readPlaces();renderHome();}}
function ended(){var n=S.log.length,left=choose(5*60).length,les=nextLesson(),a=$("dn-lesson"),box=$("dn-tired");
  $("dn-head").textContent=n?"That's done":"Stopped for now";$("dn-text").textContent=(n?"You've done "+minutes(doneToday())+" of cards today. ":"")+(left?"There are more if you want them, but they can wait.":nextText());
  a.hidden=!les;if(les){a.href=les.page;a.textContent=(PLACE[les.key].started?"Carry on with ":"Watch ")+les.name;}
  box.innerHTML="";box.hidden=!S.tired.length;if(S.tired.length){box.appendChild(el("p",null,(S.tired.length===1?"One card kept catching you out, so it's":S.tired.length+" cards kept catching you out, so they're")+" resting until tomorrow. Watching that part again might help."));
    S.tired.filter(function(x,i,all){return all.findIndex(function(y){return FIND[y].lesson===FIND[x].lesson&&FIND[y].clip===FIND[x].clip;})===i;}).forEach(function(x){var c=FIND[x];box.appendChild(btn("Watch: "+CARDS[c.lesson].clips[c.clip],"psmall",function(){watchClip(x);}));});}}
/* The picture beside today's words. */
function drawPic(){var cv=$("hm-pic");cv.height=LOW;X=cv.getContext("2d");X.setTransform(1,0,0,1,0,0);X.clearRect(0,0,cv.width,cv.height);X.translate(-150,0);BIG=1;office();leoDesk(1.2,{face:"smile"});}
readPlaces();home();drawPic();watchDeck();
if(document.fonts&&document.fonts.load)document.fonts.load("600 20px Outfit").then(drawPic,function(){});
