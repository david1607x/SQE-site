"use strict";
/* The flashcards: when each one is due, and answering them one at a time. The lessons and the home page share this, so there is one deck.
   A lesson knows only its own cards. The home page knows every lesson's.

   A card's full name is its lesson's name, a slash, and its own id, such as flk2-ledger/core3.
   Each page also has its own watchClip(name), ended() and deckChanged(), for what happens around the cards. */
var MIN=60000,DAY=86400000;
var ALL=[],FIND={};
Object.keys(CARDS).forEach(function(lesson){CARDS[lesson].cards.forEach(function(c){c.lesson=lesson;c.name=lesson+"/"+c.id;ALL.push(c);FIND[c.name]=c;});});
/* The answers so far in this session: which cards are left, the grades given, and what is showing. few: only a few of the cards that are due, so the rest don't join by themselves. */
var S={queue:[],log:[],tired:[],shown:false,open:0,got:[],use:null,few:false,since:0};
function show(id){document.querySelectorAll("section[id^='st-']").forEach(function(s){s.hidden=s.id!==id;});}
/* A new case joins the deck about a week after the lesson, so it isn't listed or counted before then. */
function waiting(c){var m=has(c.name);return !!c.later&&!!m&&m.state==="new"&&m.due>Date.now();}
/* An extra card is only for somebody who got one of its points wrong. */
function needed(c,misses){return !c.needs||c.needs.some(function(k){return misses[k];});}
/* What has been saved about each card: when it's due, how it has gone, and any changes to its wording. */
var BANK={};
function readBank(){var bad=[];BANK={};
  Object.keys(CARDS).forEach(function(lesson){var b=fetchSaved(saveName(lesson,"deck"),function(b){return typeof b==="object"&&!Array.isArray(b);},"We couldn't read your saved flashcards. You'll get a new set when you finish the lesson.")||{};
    Object.keys(b).forEach(function(id){var m=b[id],n=lesson+"/"+id;if(m&&["new","learn","review"].indexOf(m.state)>=0&&isFinite(m.due)&&typeof m.due==="number"&&(m.front==null||typeof m.front==="string")&&(m.back==null||typeof m.back==="string"))BANK[n]=m;else{BANK[n]={state:"new",due:Date.now()};bad.push(n);}});});
  if(bad.length){lost("Some of your saved flashcards couldn't be read, so they've gone back to the original wording and start again as new.");keep(bad);}}
/* Save these cards, or all of them. The site may be open twice, so read what's there now and change only these. */
function keep(names){var by={},ok=true;(names||Object.keys(BANK)).forEach(function(n){var i=n.lastIndexOf("/"),lesson=n.slice(0,i);(by[lesson]=by[lesson]||{})[n.slice(i+1)]=BANK[n];});
  Object.keys(by).forEach(function(lesson){var key=saveName(lesson,"deck"),b=null;try{b=JSON.parse(localStorage.getItem(key));}catch(e){}
    if(!b||typeof b!=="object"||Array.isArray(b))b={};Object.keys(by[lesson]).forEach(function(id){b[id]=by[lesson][id];});ok=store(key,b)&&ok;});return ok;}
function built(){return Object.keys(BANK).length>0;}
/* ---------- cards that change ----------
   Somebody who meets the same figures every time remembers the answer, and not how to work it out. So the first time a card comes up it's as written, and after that it changes.
   sums: the figures to choose from, for each name in the wording, such as {fee}. The first of each is the one that's written. work: the figures that follow from those.
   also: the same card with the fact that decides it changed. ask: the amount the student types, or a list of them, each with its label. slips: what a wrong amount means, by its name.
   Which figures come up depends only on the card and how many times it's been answered, so it's the same card wherever it's shown. */
function changes(o){return !!(o.sums||o.also);}
function mixed(s){var h=2166136261;for(var i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);h=Math.imul(h^(h>>>13),1540483477);return (h^(h>>>15))>>>0;}
function dealt(o,n){var v={},all=[o].concat(o.also||[]);
  Object.keys(o.sums||{}).forEach(function(k){var l=o.sums[k],at=0;for(var i=1;i<=n;i++)at=(at+1+mixed(o.name+"/"+k+i)%(l.length-1))%l.length;v[k]=l[at];});
  return worded(o,all[n?mixed(o.name+"/"+n)%all.length:0],v,n);}
/* Put the figures into the words. w: which version of the card. */
function worded(o,w,v,n){v.none=0;if(o.work)o.work(v);
  function say(t){return changes(o)&&t?t.replace(/\{(\w+)\}/g,function(all,k){return k in v?money(v[k]):all;}):t;}
  var c={front:say(w.front),back:say(w.back),v:v},ask=w.ask||o.ask,slips=w.slips||o.slips||{};
  if(ask)c.ask=(typeof ask==="string"?[["",ask]]:ask).map(function(a){return {label:a[0],n:v[a[1]]};});
  if(ask)c.slips=Object.keys(slips).map(function(k){return {n:k.split("/").map(function(x){return v[x];}),why:say(slips[k])};});
  /* The five answers change places too, so nobody can learn the letter. */
  if(o.options){c.options=o.options.map(function(x,i){return [say(x[0]),say(x[1]),i===o.a,n?mixed(o.name+"/"+i+"/"+n):i];}).sort(function(a,b){return a[3]-b[3];});c.a=c.options.findIndex(function(x){return x[2];});}
  return c;}
/* Cards somebody had already studied before this began count as seen once. */
function seen(m){return m.seen>=0?Math.floor(m.seen)%200:m.state==="new"?0:1;}
/* One card as it's shown now. If the student has reworded it, it stays as they wrote it. */
function card(id){var o=FIND[id],m=BANK[id],own=m.front!=null||m.back!=null,t=dealt(o,own?0:seen(m));
  return {id:id,lesson:o.lesson,pic:o.pic,v:t.v,clip:o.clip,list:o.list,options:t.options,a:t.a,ask:own?null:t.ask,slips:t.slips,mode:o.list&&(m.mode||(o.list==="steps"?"one":"all")),front:m.front!=null?m.front:t.front,back:m.back!=null?m.back:t.back,edited:own,missed:!!m.missed};}
/* A deleted card stays in the bank, marked as gone, so it can be put back and doesn't return by itself. */
function has(id){return BANK[id]&&!BANK[id].gone?BANK[id]:null;}
/* The cards that are due now. soon: also count cards still being learned that are due within 20 minutes, because a card never comes back before the time on its button. */
function dueIds(soon){var now=Date.now();return ALL.map(function(c){return c.name;}).filter(function(id){var m=has(id);return m&&(m.due<=now||soon&&m.state==="learn"&&m.due<=now+20*MIN);})
  .sort(function(a,b){return BANK[a].due-BANK[b].due;});}
function sortQueue(){var now=Date.now();function rank(id){var m=BANK[id];return m.due>now?2:m.state==="learn"?0:1;}
  S.queue=S.queue.map(function(id,i){return [id,i];}).sort(function(a,b){var x=rank(a[0]),y=rank(b[0]);return x-y||(x===1?a[1]-b[1]:BANK[a[0]].due-BANK[b[0]].due);}).map(function(q){return q[0];});}
/* The buttons say how the student found the card: Forgot, Hard, OK or Easy, which are 0 to 3 here.
   This is what each one would do to a card: it returns the card's next state. A card marked Forgot four times without an OK in between rests until tomorrow, because going round and round isn't helping. */
function next(m,g){var n={state:m.state,step:m.step||0,ivl:m.ivl||0,ease:m.ease||2.5,again:g===0?(m.again||0)+1:g===1?m.again||0:0},wait;
  if(m.state!=="review"){
    if(g===3){n.state="review";n.ivl=Math.max(4,n.ivl);}
    else if(g===2&&n.step>=1){n.state="review";n.ivl=Math.max(1,n.ivl);}
    else{n.state="learn";n.step=g===2?1:(g===0?0:n.step);wait=g===0?MIN:(g===1?6*MIN:10*MIN);}}
  else if(g===0){n.state="learn";n.step=1;n.ivl=1;n.ease=Math.max(1.3,n.ease-0.2);wait=10*MIN;}
  else{var v=n.ivl;
    if(g===1){n.ivl=Math.max(v+1,Math.round(v*1.2));n.ease=Math.max(1.3,n.ease-0.15);}
    else if(g===2){n.ivl=Math.max(v+2,Math.round(v*n.ease));}
    else{n.ivl=Math.max(v+3,Math.round(v*n.ease*1.3));n.ease+=0.15;}}
  if(n.again>3){n.state="learn";n.step=n.again=0;n.rests=true;wait=DAY;}
  if(wait==null)wait=n.ivl*DAY;n.due=Date.now()+wait;n.wait=wait;return n;}
/* A question with five answers has been marked already, so nobody grades it themselves. A right one comes back in a week or more, and a wrong one tomorrow. */
function tested(m,ok){var v=m.ivl||0,n={state:"review",step:0,ivl:ok?Math.max(7,Math.round(v*2.5)):1,ease:m.ease||2.5,again:0};n.wait=n.ivl*DAY;n.due=Date.now()+n.wait;return n;}
function span(ms){var n=ms<59.5*MIN?[ms/MIN,"min",""]:ms<DAY?[ms/MIN/60,"hour","s"]:[ms/DAY,"day","s"],v=Math.max(1,Math.round(n[0]));return v+" "+n[1]+(v===1?"":n[2]);}
/* Put a lesson's cards in the deck, once it's finished. first: whether each question was right first time. misses: the points they got wrong.
   New cards on those points come first. A card they are already studying keeps the time on its button. */
function addCards(lesson,first,misses){var now=Date.now(),names=[];
  ALL.forEach(function(c){if(c.lesson!==lesson)return;var m=BANK[c.name];
    if(/^q\d+$/.test(c.id)){if(!m){m=BANK[c.name]={state:"new",due:now};names.push(c.name);}
      if(first[c.clip]!==true&&!m.missed){m.missed=true;if(m.state==="new")m.due=Math.min(m.due,now-1);names.push(c.name);}}
    else if(!m&&needed(c,misses)){BANK[c.name]={state:"new",due:now+(c.later?7*DAY:0)};names.push(c.name);}});
  if(names.length)keep(names);}
/* Redraw the counts when the next card falls due, even if the page is left open. */
var DUE=0;
function watchDeck(){clearTimeout(DUE);var now=Date.now(),nx=Infinity;ALL.forEach(function(c){var m=has(c.name);if(m&&m.due>now)nx=Math.min(nx,m.due);});
  if(nx<Infinity)DUE=setTimeout(function(){deckChanged();watchDeck();},Math.min(MIN,nx-now+50));}
/* Somebody coming back to this page may have done some cards on another one. */
function comeBackTo(){if(document.hidden)return;if($("st-review").hidden)readBank();deckChanged();watchDeck();}
document.addEventListener("visibilitychange",comeBackTo);
window.addEventListener("pageshow",function(e){if(e.persisted)comeBackTo();});
function nextText(){var n=dueIds().length,now=Date.now(),nx=Infinity;ALL.forEach(function(c){var m=has(c.name);if(m)nx=Math.min(nx,m.due);});
  if(nx===Infinity)return "There are no cards in your deck.";
  return n?(n===1?"1 card is":n+" cards are")+" ready to study now.":"Your next card is due in "+span(nx-now).replace(/^1 min$/,"1 minute").replace(/min$/,"minutes")+".";}
/* ---------- how long the cards take ----------
   People have minutes, not cards. So the time each card really takes is kept, by day, and used to say how long the rest will take. A day ends at 4 in the morning. */
var STUDY_KEY="sqe-study";
function dayName(t){var d=new Date((t||Date.now())-4*60*MIN);return d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2);}
function study(){var s=null;try{s=JSON.parse(localStorage.getItem(STUDY_KEY));}catch(e){}if(!s||typeof s!=="object"||Array.isArray(s))s={};
  if(!(s.minutes>0))s.minutes=10;if(!Array.isArray(s.off))s.off=[];if(!s.days||typeof s.days!=="object")s.days={};return s;}
function spent1(sec){var s=study(),d=s.days[dayName()]||(s.days[dayName()]={cards:0,seconds:0});d.cards++;d.seconds=Math.round((d.seconds+sec)*10)/10;
  var names=Object.keys(s.days).sort();while(names.length>60)delete s.days[names.shift()];store(STUDY_KEY,s);}
/* Seconds for one card: their own average over the last two weeks they studied, or 20 until there's enough to go on. */
function perCard(){var s=study(),n=0,t=0;Object.keys(s.days).sort().slice(-14).forEach(function(d){n+=+s.days[d].cards||0;t+=+s.days[d].seconds||0;});return n<15?20:Math.min(60,Math.max(8,t/n));}
/* A new card usually comes up twice. */
function secondsFor(names){var p=perCard();return names.reduce(function(t,n){return t+p*(BANK[n].state==="new"?2:1);},0);}
/* Start a session with these cards, or with everything that's due. */
function startReview(names){var due=dueIds(true);S.few=!!names;S.queue=names||due;if(!S.queue.length)return;sortQueue();S.log=[];S.tired=[];$("rv-gone").hidden=$("rv-stuck").hidden=true;show("st-review");renderCard();window.scrollTo({top:0,behavior:"smooth"});}
function line(cls,text){$("rv-card").appendChild(el("div",cls,text));}
/* The question. Words inside {{ }} are a blank, which is filled in when the answer is shown. */
var BLANK=/\{\{(.+?)\}\}/g;
function face(c,open){var d=el("div","front");c.front.split(BLANK).forEach(function(s,i){d.appendChild(i%2?el("mark",open?"on":"",open?s:"[...]"):document.createTextNode(s));});return d;}
/* A picture with one part covered. The cover comes off when the answer is shown. */
function picture(p,open,v){var cv=el("canvas"),was=[X,BIG],small=Math.min(560,window.innerWidth-60)<420;cv.width=1280;cv.height=p.h*2;cv.setAttribute("role","img");cv.setAttribute("aria-label",(open?p.shown:p.alt).replace(/\{(\w+)\}/g,function(all,k){return money(v[k]);}));
  X=cv.getContext("2d");X.scale(2,2);BIG=small?1.2:1;p.draw(open,v);X=was[0];BIG=was[1];return cv;}
function cover(x,y,w,h,open){X.save();if(open){X.strokeStyle="#2f8a5b";X.lineWidth=4;rr(x+2,y+2,w-4,h-4,10);X.stroke();}else{blob(x,y,w,h,10,"#2b3a67");txt("?",x+w/2,y+h/2+2,Math.min(44,h*0.62),700,"#ffffff");}X.restore();}
/* How the session is going. A new card comes back a few minutes later, so it isn't done the first time it is graded. */
function tally(){var seen={},n=[0,0,0];S.log.forEach(function(x){if(has(x.id))seen[x.id]=true;});S.queue.forEach(function(id){n[seen[id]?1:0]++;});Object.keys(seen).forEach(function(id){if(S.queue.indexOf(id)<0)n[2]++;});return n;}
function progress(){var n=tally(),all=Math.max(1,n[0]+n[1]+n[2]);$("rv-count").textContent=n[0]+n[1]+" left";$("rv-done").style.width=n[2]/all*100+"%";$("rv-back2").style.width=n[1]/all*100+"%";}
/* Everything due has been answered, but some cards come back in a few minutes. Wait for them, with the time showing. */
var REST=0;
function rest(){clearTimeout(REST);if($("st-review").hidden||!S.rest)return;
  var left=Math.ceil((BANK[S.queue[0]].due-Date.now())/1000);if(left<=0){sortQueue();renderCard();return;}
  $("rv-card").innerHTML="";line("front","Next card in "+fmt(left));line("why","You've done every card that's due. The next one will appear by itself.");
  REST=setTimeout(rest,500);}
function renderCard(){clearTimeout(REST);if(!S.queue.length)return finish();var c=card(S.queue[0]);S.shown=false;S.since=Date.now();S.rest=BANK[S.queue[0]].due>Date.now();$("rv-rest").hidden=!S.rest;$("rv-foot").hidden=S.rest;
  progress();
  $("rv-card").className="fc";$("rv-card").innerHTML="";line("tag",CARDS[c.lesson].name);$("rv-card").appendChild(face(c));S.open=0;S.got=[];if(c.list&&!S.rest)$("rv-card").appendChild(listed(c));$("rv-show").textContent=c.list?nextItem(c):"Show answer";$("rv-mode").hidden=!c.list||S.rest;$("rv-mode").textContent=c.mode==="one"?"All at once instead":"One at a time instead";if(c.pic&&!S.rest)$("rv-card").appendChild(picture(c.pic,false,c.v));
  $("rv-editor").hidden=true;$("rv-card").hidden=false;$("rv-grades").hidden=true;$("rv-showrow").hidden=!!c.options;$("rv-show").className=c.ask?"psmall":"btn";buttons([0,1,2,3]);if(c.options&&!S.rest)$("rv-card").appendChild(five(c));if(c.ask&&!S.rest)$("rv-card").appendChild(typed(c));$("rv-keys").textContent=c.options?"Keys A to E choose an answer.":c.ask?"Enter checks your answer.":"Space shows the answer. Keys 1 to 4 choose a button.";$("rv-edit").hidden=!!c.options;$("rv-drop").hidden=$("rv-src").hidden=false;if(S.rest){$("rv-showrow").hidden=true;$("rv-card").className="fc rest";rest();}}
/* Show the answer: fill in a blank, uncover a picture, or write it underneath. A long answer has its first sentence in bold. */
/* ---------- questions with five answers, like the exam's ----------
   options are [answer, why it's right or wrong], in the order they're shown, and a is the right one. The student picks one before they see any of the reasons. */
function five(c){var d=el("div","five");c.options.forEach(function(o,i){var b=btn("","",function(){pickFive(i);});b.appendChild(el("b",null,String.fromCharCode(65+i)));b.appendChild(el("span",null,o[0]));d.appendChild(b);});return d;}
function pickFive(i){if(S.shown||S.rest)return;S.shown=true;var c=card(S.queue[0]),ok=i===c.a,box=$("rv-card"),bs=box.querySelectorAll(".five button");
  Array.prototype.forEach.call(bs,function(b,n){b.disabled=true;if(n===i)b.className=ok?"right":"wrong";else if(n===c.a)b.className="right";});
  var why=el("div","fwhy");why.setAttribute("role","status");why.appendChild(el("b",null,ok?"That's right.":"Not quite. It's "+String.fromCharCode(65+c.a)+"."));if(!ok)why.appendChild(el("p",null,String.fromCharCode(65+i)+": "+c.options[i][1]));why.appendChild(el("p",null,(ok?"":String.fromCharCode(65+c.a)+": ")+c.options[c.a][1]));box.appendChild(why);
  buttons([ok?2:0],"Next card");times();}
/* ---------- cards that want an amount ----------
   The student types it and it's marked. If it's wrong, the card says what that amount was, and comes back with new figures. If it's right, they say how they found it. */
function typed(c){var f=el("form","sum"),say=el("p","hint"),boxes=c.ask.map(function(a){var lab=el("label"),row=el("span"),inp=el("input");if(a.label)lab.appendChild(document.createTextNode(a.label));else inp.setAttribute("aria-label","Amount in pounds");
    inp.inputMode="decimal";inp.autocomplete="off";row.appendChild(document.createTextNode("£"));row.appendChild(inp);row.appendChild(el("i"));lab.appendChild(row);f.appendChild(lab);return inp;});
  say.setAttribute("role","status");f.appendChild(say);f.appendChild(el("button","btn","Check"));
  f.onsubmit=function(e){e.preventDefault();if(S.shown)return;var empty=boxes.filter(function(b){return !b.value.trim();})[0],got=boxes.map(function(b){return pounds(b.value);});
    if(empty){empty.focus();return;}if(got.indexOf(null)>=0){say.textContent="Type a number, such as 250, or 0 for nothing.";return;}
    say.textContent="";var ok=true;boxes.forEach(function(b,i){var y=got[i]===c.ask[i].n;ok=ok&&y;b.disabled=true;b.className=y?"right":"wrong";b.nextSibling.textContent=y?"\u2713":"\u2717";b.nextSibling.setAttribute("aria-label",y?"Right":"Wrong");});
    f.querySelector(".btn").hidden=true;marked(c,ok,got);};
  if(matchMedia("(hover:hover) and (pointer:fine)").matches)setTimeout(function(){if(boxes[0].isConnected)boxes[0].focus({preventScroll:true});},0);return f;}
function marked(c,ok,got){S.shown=true;var why=el("div","fwhy"),slip=c.slips.filter(function(s){return s.n.length===got.length&&s.n.every(function(n,i){return n===got[i];});})[0];why.setAttribute("role","status");
  why.appendChild(el("b",null,ok?"That's right.":"Not quite."));if(!ok&&slip)why.appendChild(el("p",null,slip.why));$("rv-card").appendChild(why);answer(c);buttons(ok?[1,2,3]:[0],ok?"":"Next card");times();}
/* Which of the four buttons to offer. After an answer that's been marked wrong there's only one, and it takes them on. */
function buttons(which,label){var box=$("rv-grades"),one=which.length===1;box.className="grades"+(one?" one":which.length===3?" three":"");
  Array.prototype.forEach.call(box.querySelectorAll("button"),function(b,i){b.hidden=which.indexOf(i)<0;b.classList.remove("rec");b.querySelector(".g").textContent=one?label:["Forgot","Hard","OK","Easy"][i];});}
/* Show them, each with when the card would come back. */
function times(){var id=S.queue[0],box=$("rv-grades"),quiz=!!FIND[id].options;$("rv-showrow").hidden=true;box.hidden=false;
  Array.prototype.forEach.call(box.querySelectorAll("button"),function(b){var g=+b.dataset.g;b.querySelector(".iv").textContent=span((quiz?tested(BANK[id],g>1):next(BANK[id],g)).wait);});
  var go=box.classList.contains("one")&&box.querySelector("button:not([hidden])");if(go)go.focus({preventScroll:true});box.scrollIntoView({block:"nearest"});}
/* ---------- list cards ----------
   The answer has one item on each line. A set can be remembered in any order, so it is shown all at once. Steps have an order, so they come one at a time.
   The student can swap between the two. Once an item is showing, they can tick it if they remembered it, and the ticks suggest a grade. */
function itemsOf(c){return c.back.split("\n").map(function(s){return s.trim();}).filter(Boolean);}
function nextItem(c){return c.mode==="one"?(S.open?"Show the next one":"Show the first one"):"Show the list";}
function listed(c){var its=itemsOf(c),n=S.got.filter(Boolean).length,d=el("div","lst "+c.list),ol=el("ol");
  d.appendChild(el("p","hint",S.shown?(n?"You remembered "+n+" of "+its.length+".":"Tick the ones you remembered."):c.mode==="one"?"Try to say each one before you show it.":"Say all "+(["","one","two","three","four","five","six"][its.length]||its.length)+" to yourself, or write them down"+(c.list==="set"?", in any order.":".")));
  its.forEach(function(s,i){var li=el("li");if(i<S.open){var b=btn(s,"",function(){S.got[i]=!S.got[i];relist();});b.setAttribute("aria-pressed",String(!!S.got[i]));li.appendChild(b);}else li.appendChild(el("span","slot","\u00a0"));ol.appendChild(li);});
  d.appendChild(ol);return d;}
function relist(){var c=card(S.queue[0]),its=itemsOf(c),n=S.got.filter(Boolean).length,at=Array.prototype.indexOf.call($("rv-card").querySelectorAll(".lst button"),document.activeElement);
  $("rv-card").replaceChild(listed(c),$("rv-card").querySelector(".lst"));if(at>=0)$("rv-card").querySelectorAll(".lst button")[at].focus();
  var g=!S.shown||!n?-1:n===its.length?2:n*2>=its.length?1:0;Array.prototype.forEach.call($("rv-grades").querySelectorAll("button"),function(b){b.classList.toggle("rec",+b.dataset.g===g);});}
function swapMode(){var id=S.queue[0],c=card(id);BANK[id].mode=c.mode==="one"?"all":"one";keep([id]);renderCard();}
function reveal(){if(S.shown||S.rest)return;var lc=card(S.queue[0]);if(lc.options)return;
  if(lc.list){$("rv-mode").hidden=true;S.open=lc.mode==="one"?S.open+1:itemsOf(lc).length;S.shown=S.open>=itemsOf(lc).length;relist();$("rv-show").textContent=nextItem(lc);if(!S.shown)return;}
  S.shown=true;var form=$("rv-card").querySelector(".sum");if(form)form.remove();answer(card(S.queue[0]));times();}
/* Write the answer underneath, fill in a blank, or uncover a picture. */
function answer(c){var bk=c.back,cutAt=bk.search(/[.?] /),box=$("rv-card"),old=box.querySelector("canvas");
  if(c.list){}else if(c.front.search(BLANK)>=0){box.replaceChild(face(c,true),box.querySelector(".front"));if(bk)line("note",bk);}
  else{line("back",cutAt>0&&cutAt<62?bk.slice(0,cutAt+1):bk);if(cutAt>0&&cutAt<62)line("why",bk.slice(cutAt+2));}
  if(old)box.replaceChild(picture(c.pic,true,c.v),old);}
/* Delete the card on the screen. Undo puts it back where it was. */
var CUTID=null;
function dropCard(){CUTID=S.queue.shift();BANK[CUTID].gone=true;keep([CUTID]);renderCard();$("rv-gone").hidden=false;}
function undoDrop(){delete BANK[CUTID].gone;keep([CUTID]);S.queue.unshift(CUTID);$("rv-gone").hidden=true;renderCard();}
function grade(g){$("rv-gone").hidden=true;var id=S.queue.shift(),m=BANK[id],quiz=!!FIND[id].options,was={seen:m.seen,state:m.state},n=quiz?tested(m,g>1):next(m,g);
  m.state=n.state;m.step=n.step;m.ivl=n.ivl;m.ease=n.ease;m.due=n.due;m.again=n.again;m.seen=seen(was)+1;keep([id]);spent1(Math.min(quiz||FIND[id].ask?180:60,Math.max(1,(Date.now()-S.since)/1000)));S.log.push({id:id,g:g});if(n.rests)S.tired.push(id);$("rv-stuck").hidden=!n.rests;S.stuck=id;
  if(n.wait<=20*MIN)S.queue.push(id);dueIds().forEach(function(d){if(S.queue.indexOf(d)<0&&(!S.few||BANK[d].state==="learn"))S.queue.push(d);});sortQueue();renderCard();}
function editCard(){var c=card(S.queue[0]);$("rv-gone").hidden=true;$("rv-tip").hidden=!c.list&&c.front.search(BLANK)<0&&!changes(FIND[c.id]);$("rv-tip").textContent=changes(FIND[c.id])?"If you change this card, it stays as you write it. Its figures won't change any more.":c.list?"Put each item of the answer on its own line.":"The words inside {{ }} are hidden until you show the answer.";$("rv-front").value=c.front;$("rv-back").value=c.back;
  $("rv-editor").hidden=false;$("rv-card").hidden=true;$("rv-showrow").hidden=true;$("rv-grades").hidden=true;$("rv-edit").hidden=$("rv-drop").hidden=$("rv-src").hidden=$("rv-mode").hidden=true;}
function saveCard(){var id=S.queue[0],o=FIND[id],was=card(id),f=$("rv-front").value.trim(),b=$("rv-back").value.trim();
  if(!f||!b&&f.search(BLANK)<0)return;
  if(changes(o)){if(f!==was.front||b!==was.back){BANK[id].front=f;BANK[id].back=b;}keep([id]);renderCard();return;}
  if(f===o.front)delete BANK[id].front;else BANK[id].front=f;if(b===o.back)delete BANK[id].back;else BANK[id].back=b;keep([id]);renderCard();}
function restoreCard(){var id=S.queue[0],m=BANK[id];delete m.front;delete m.back;keep([id]);renderCard();}
function finish(){show("st-done");window.scrollTo({top:0,behavior:"smooth"});ended();watchDeck();}
/* Cards the student has deleted, with a way back. */
function bin(){var old=ALL.filter(function(c){return BANK[c.name]&&BANK[c.name].gone;}),ul=$("cd-old");ul.innerHTML="";$("cd-bin").hidden=!old.length;$("cd-binned").textContent="Deleted cards ("+old.length+")";
  old.forEach(function(c){var li=el("li");li.appendChild(el("span",null,card(c.name).front.replace(BLANK,"[...]")));li.appendChild(btn("Put back","psmall",function(){delete BANK[c.name].gone;keep([c.name]);deckChanged();}));ul.appendChild(li);});}
$("rv-later").onclick=function(){S.rest=false;finish();};$("rv-show").onclick=reveal;
$("rv-edit").onclick=editCard;$("rv-mode").onclick=swapMode;$("rv-src").onclick=function(){watchClip(S.queue[0]);};$("rv-look").onclick=function(){watchClip(S.stuck);};$("rv-drop").onclick=dropCard;$("rv-undo").onclick=undoDrop;$("rv-save").onclick=saveCard;$("rv-cancel").onclick=renderCard;$("rv-restore").onclick=restoreCard;
document.addEventListener("keydown",function(e){if($("st-review").hidden||!$("rv-editor").hidden||e.target.tagName==="INPUT")return;
  if(e.target.closest&&e.target.closest(".lst")&&(e.key===" "||e.key==="Enter"))return;
  var fc=S.queue.length&&FIND[S.queue[0]];if(fc&&fc.options){var k="abcde".indexOf(e.key.toLowerCase());if(k>=0&&e.key.length===1&&!e.metaKey&&!e.ctrlKey)pickFive(k);return;}
  if(e.key===" "&&!S.shown){e.preventDefault();reveal();}else if(S.shown&&e.key>="1"&&e.key<="4"&&!$("rv-grades").children[+e.key-1].hidden){grade(+e.key-1);}});
Array.prototype.forEach.call($("rv-grades").querySelectorAll("button"),function(b){b.addEventListener("click",function(){grade(parseInt(b.dataset.g,10));});});
readBank();
