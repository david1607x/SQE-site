"use strict";
/* The home page. Today's cards come first, with how long they take, and then the lessons.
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
function renderHome(){var s=study(),left=s.minutes*60-doneToday(),due=dueIds(),off=s.off.indexOf(new Date(Date.now()-4*60*MIN).getDay())>=0,any=built(),go="",when;
  TODAY=choose(left>=30?left:5*60);var many=TODAY.length+(TODAY.length===1?" card":" cards")+", about "+minutes(secondsFor(TODAY));
  if(!any)when="Finish a lesson, and its cards go here.";
  else if(!due.length)when=nextText();
  else if(left<30){when="That's your cards for today.";go="Do 5 more minutes";}
  else if(off){when="It's your day off.";go="Do some anyway";}
  else{when=(away()>=GAP?"Welcome back. ":"")+many;go="Start";}
  $("hm-head").textContent=when;$("hm-go").hidden=!go;$("hm-go").textContent=go;$("hm-go").parentNode.hidden=!any;
  /* The first card is there to see, so it's clear what starting means. */
  $("hm-peek").hidden=!go;$("hm-fc").classList.toggle("plain",!go);if(go){var c=card(TODAY[0]);$("hm-from").textContent=CARDS[c.lesson].name;$("hm-q").textContent=c.front.replace(BLANK,"[...]");}
  lessons();points();$("hm-deck").hidden=!any;if(any){list();bin();}}
/* What they got wrong in a lesson and haven't put right since. */
function points(){var ul=$("hm-points"),n=0;ul.innerHTML="";LESSONS.forEach(function(l){var p=PLACE[l.key];if(!p.done)return;l.points.forEach(function(q,i){
    if(n>=4||!q[1].some(function(k){return p.misses[k]&&p.hard[k]!=="got";}))return;n++;
    var li=el("li"),d=el("div");d.appendChild(el("b",null,q[0]));d.appendChild(el("span",null,l.name));li.appendChild(d);var a=el("a","psmall","Try again");a.href=l.page+"#try-"+(i+1);a.setAttribute("aria-label","Try again: "+q[0]);li.appendChild(a);ul.appendChild(li);});});
  $("hm-again").hidden=!n;}
/* One panel for each lesson. The next one is wider, with a button. */
var PLAY='<svg viewBox="0 0 14 16" aria-hidden="true"><path d="M0 0l14 8L0 16z" fill="currentColor"/></svg>',TICK='<svg viewBox="0 0 15 15" aria-hidden="true"><path d="M2 8l4 4 7-9" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>';
function lessons(){var box=$("hm-lessons"),nx=nextLesson();box.innerHTML="";box.style.setProperty("--cols",LESSONS.map(function(l){return "minmax(0,"+(l===nx?2.35:1)+"fr)";}).join(" "));
  LESSONS.forEach(function(l){var p=PLACE[l.key],next=l===nx,d=el(next?"div":"a","panel"+(next?" next":"")),part=p.parts+" of "+(l.clips.length-1)+" parts done",st=el("span","st"),cv=el("canvas");
    d.appendChild(el("span","no",String(l.no)));d.appendChild(el("h2",null,l.name));
    if(next){if(p.parts){st.textContent=part;d.appendChild(st);}var a=el("a","btn");a.id="hm-lesson";a.href=l.page;a.innerHTML=PLAY;a.appendChild(document.createTextNode((p.started?"Carry on with":"Watch")+" lesson "+l.no));d.appendChild(a);}
    else{d.href=l.page;st.innerHTML=p.done?TICK:PLAY;st.appendChild(document.createTextNode(p.done?"Watched":p.parts?part:l.minutes+" minutes"));d.appendChild(st);}
    cv.setAttribute("aria-hidden","true");cv.dataset.key=l.key;d.appendChild(cv);box.appendChild(d);});
  FRAMES.disconnect();eachPicture(function(cv){FRAMES.observe(cv);});}
/* The pictures are drawn to fit their space, so each one is drawn again whenever that changes. */
function eachPicture(f){Array.prototype.forEach.call($("hm-lessons").querySelectorAll("canvas"),f);}
function picture1(cv){drawTopic(cv,cv.dataset.key,cv.parentNode.classList.contains("next"));}
function pictures(){eachPicture(picture1);}
var FRAMES=new ResizeObserver(function(all){all.forEach(function(e){picture1(e.target);});});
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
/* ---------- the plan ----------
   How much of the course they've done, one stretch of the bar for each lesson, then how long they want each day and which days they have off. */
function plan(){var s=study(),done=0,part=0,bar=$("pl-bar");bar.innerHTML="";
  LESSONS.forEach(function(l){var p=PLACE[l.key],k=p.done?1:p.parts/(l.clips.length-1),d=el("div"),b=el("span"),i=el("i");part+=k;if(p.done)done++;i.style.width=k*100+"%";b.appendChild(i);d.appendChild(b);d.appendChild(el("em",null,String(l.no)));bar.appendChild(d);});
  $("pl-pc").textContent=Math.floor(part/LESSONS.length*100)+"%";$("pl-of").textContent=done+" of "+LESSONS.length+" lessons done";
  choices($("pl-min"),[5,10,15,20,30].map(function(n){return {big:String(n),small:"min",on:n===s.minutes,say:n+" minutes a day",set:function(x){x.minutes=n;}};}));
  choices($("pl-week"),["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"].map(function(d,i){var n=(i+1)%7,off=s.off.indexOf(n)>=0;
    return {big:d.slice(0,3),small:off?"Off":s.minutes+" min",on:!off,say:d+", "+(off?"day off":s.minutes+" minutes"),set:function(x){x.off=off?x.off.filter(function(y){return y!==n;}):x.off.concat(n);}};}));}
function choices(box,all){box.innerHTML="";all.forEach(function(c,i){var b=btn("",c.on?"on":"",function(){var s=study();c.set(s);store(STUDY_KEY,s);plan();box.children[i].focus();});
  b.appendChild(el("b",null,c.big));b.appendChild(el("span",null,c.small));b.setAttribute("aria-pressed",String(c.on));b.setAttribute("aria-label",c.say);box.appendChild(b);});}
/* The plan has its own address, so the browser's Back button leaves it. */
function where(){var on=location.hash==="#plan",was=!$("st-plan").hidden;if(on){readPlaces();plan();show("st-plan");window.scrollTo(0,0);}else if(was)home();
  $("hm-top").hidden=on;$("home").hidden=!on;$("hm-plan").hidden=on;}
window.addEventListener("hashchange",where);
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
readPlaces();home();where();watchDeck();
$("rv-out").onclick=function(){EDITING=null;$("rv-foot").hidden=false;home();};$("hm-peek").onclick=function(){$("hm-go").click();};
/* They're also drawn again when the page goes dark, and when the lettering arrives. */
new MutationObserver(pictures).observe(document.documentElement,{attributes:true,attributeFilter:["data-theme"]});
if(document.fonts&&document.fonts.load)Promise.all([600,700].map(function(w){return document.fonts.load(w+" 20px Outfit");})).then(pictures,function(){});
