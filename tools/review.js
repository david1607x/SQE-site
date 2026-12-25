/* ---------- the owner's review copy ----------
   tools/bundle.py --review puts this inside the lesson's own script, so it can use the player. The student's page never has it.
   REVIEW is the list in plan/changes/, with the old wording added. Each change says what to play:
   lines ["1-1","1-2"], question 0 to 3, mid 0 to 2 (the surprise questions), clip 1 to 5, cards [ids], or show "skip". */
(function(){
var ALL=[],SEG=null,NOW=-1,RUN=false,SEEN={},SEEN_KEY=saveName(LESSON.key,"deck")+"-seen-"+REVIEW.since;
try{SEEN=JSON.parse(localStorage.getItem(SEEN_KEY)||"{}")||{};}catch(e){}
/* Everything counts as watched, so nothing is locked and no question comes up unless it was asked for. */
function free(){V.solved=CHS.map(function(){return true;});V.first=CHS.map(function(){return true;});V.mid=MIDS.map(function(){return true;});V.rt=0;V.look=true;V.far=TOTAL;MISSES={};}
function at(id){var p=id.split("-");return [p[0]-1,p[1]-1];}
/* What to play, as [from, to], with its questions switched back on. Each one starts a line early, so it's clear what is going on. */
function span(p){var i,c,k,a,b;
  if(p.lines){a=at(p.lines[0]);b=at(p.lines[1]||p.lines[0]);return [ST[a[0]]+CAPS[a[0]][a[1]][0],ST[b[0]]+CAPS[b[0]][b[1]][1]+0.12];}
  if(p.mid!=null){k=MIDS[p.mid];V.mid[p.mid]=V.solved[k.clip]=false;return [ST[k.clip]+CAPS[k.clip][Math.max(0,k.line-2)][0],midTime(p.mid)+0.02];}
  if(p.question!=null){i=p.question;c=CAPS[i];V.solved[i]=false;V.tries[i]=0;return [ST[i]+c[c.length-2][0],ST[i+1]];}
  i=p.clip-1;if(p.ask){if(QS[i])V.solved[i]=false;MIDS.forEach(function(m,n){if(m.clip===i)V.mid[n]=false;});}
  return [ST[i],i===CHS.length-1?TOTAL-0.002:ST[i+1]];}
function leave(){stop();closeQ();unload();SEG=null;$("p-nope").hidden=true;}
/* Play one change. go is the list's own number for it, or -1 for a whole clip. */
function run(p,no,name){leave();NOW=no;free();stage(0);
  if(p.cards){var names=p.cards.map(function(id){return LESSON.key+"/"+id;});BANK={};names.forEach(function(n){BANK[n]={state:"new",due:Date.now()-1};});keep();S.queue=names;S.log=[];stage(2);show("st-review");renderCard();done(no);base(name,true);$("st-review").scrollIntoView({block:"start",behavior:"smooth"});return;}
  show("st-watch");V.started=true;
  if(p.show){V.g=ST[1]+CAPS[1][0][0]+2;paint();$("p-nope").hidden=false;setTimeout(function(){$("p-nope").hidden=true;},5000);done(no);base(name,true);view();return;}
  var s=span(p);SEG={from:s[0],to:s[1],no:no,name:name};V.g=s[0]+0.001;paint();view();base(name,false);play(true);}
function done(no){if(no>=0){SEEN[no]=true;try{localStorage.setItem(SEEN_KEY,JSON.stringify(SEEN));}catch(e){}}list();}
setInterval(function(){if(!SEG||V.atQ>=0)return;
  if(V.g<SEG.from-1||V.g>SEG.to+1){SEG=null;RUN=false;free();$("rvb").hidden=true;return;}
  if(V.g<SEG.to-0.004)return;
  var s=SEG;SEG=null;stop();closeQ();unload();V.g=Math.min(s.to,TOTAL)-0.004;free();paint();done(s.no);base(s.name,true);
  if(RUN&&s.no+1<ALL.length)setTimeout(function(){if(RUN&&!SEG)go(s.no+1);},1300);else RUN=false;},40);
function go(n){run(ALL[n].play,n,ALL[n].title);}
/* The bar at the bottom of the window: which change this is, and where to go from here. */
function base(name,over){var b=$("rvb");b.innerHTML="";b.hidden=false;
  b.appendChild(el("span",null,(NOW>=0?"Change "+(NOW+1)+" of "+ALL.length+": ":"")+name));
  if(over&&NOW>=0&&!ALL[NOW].play.show)b.appendChild(btn("Play it again","quiet",function(){RUN=false;go(NOW);}));
  if(NOW>=0&&NOW+1<ALL.length)b.appendChild(btn("Next change","",function(){go(NOW+1);}));
  b.appendChild(btn("Back to the list","quiet",function(){RUN=false;leave();free();show("st-watch");stage(0);paint();b.hidden=true;$("rvw").scrollIntoView({block:"start",behavior:"smooth"});}));}
function list(){var box=$("rv-list"),n=0,open={};Array.prototype.forEach.call(box.querySelectorAll("details"),function(d){open[d.dataset.n]=d.open;});box.innerHTML="";
  REVIEW.groups.forEach(function(g){box.appendChild(el("h3",null,g.name));var ul=el("ul");box.appendChild(ul);
    g.items.forEach(function(x){var no=n++,li=el("li",no===NOW?"now":""),t=el("div"),h=el("b",null,x.title);if(SEEN[no])h.appendChild(el("span","seen","Seen"));t.appendChild(h);t.appendChild(el("p",null,x.what));li.appendChild(t);
      li.appendChild(btn(x.play.show||x.play.cards?"Show":"Play","",function(){RUN=false;go(no);}));
      if(x.was){var d=el("details");d.dataset.n=no;d.open=!!open[no];d.appendChild(el("summary",null,"Read the old and new words"));x.was.forEach(function(w){["Before","Now"].forEach(function(k,j){var p=el("p");p.appendChild(el("b",null,k+": "));p.appendChild(document.createTextNode(w[j]||"Nothing here."));d.appendChild(p);});});li.appendChild(d);}
      ul.appendChild(li);});});}
REVIEW.groups.forEach(function(g){ALL=ALL.concat(g.items);});
(function(){var w=document.querySelector(".wrap"),b=el("section","rvw"),c=el("div","rvclips"),lab=el("label"),tick=el("input"),bar=el("div","rvbase");document.body.classList.add("rvpad");
  b.id="rvw";bar.id="rvb";bar.hidden=true;bar.setAttribute("role","status");
  b.appendChild(el("h2",null,REVIEW.title));b.appendChild(el("p",null,"This copy is only for you. Nothing is locked, and it doesn't touch your place or your flashcards in the real lesson."));
  b.appendChild(el("h3",null,"Play a whole clip"));b.appendChild(c);
  CHS.forEach(function(h,i){c.appendChild(btn((i+1)+". "+h.title,"quiet",function(){RUN=false;run({clip:i+1,ask:tick.checked},-1,"Clip "+(i+1)+", "+h.title);}));});
  tick.type="checkbox";tick.checked=true;lab.appendChild(tick);lab.appendChild(document.createTextNode("Ask me the questions too"));b.appendChild(lab);
  b.appendChild(el("h3",null,"What's changed "+REVIEW.about));var all=btn("Play every change in a row","",function(){RUN=true;go(0);}),r=el("div","rvclips");r.appendChild(all);b.appendChild(r);
  var l=el("div");l.id="rv-list";b.appendChild(l);w.insertBefore(b,w.firstChild);document.body.appendChild(bar);})();
free();V.started=true;V.g=0;list();paint();
window.__review={list:ALL,go:go,seen:function(){return SEEN;}};
})();
