"use strict";
/* What every page uses: finding things on the page, and saving in this browser. Loaded first. */
/* Each lesson's flashcards are in cards/, one file for each lesson. They add themselves here, under the name the lesson saves with. */
var CARDS={};
var $=function(id){return document.getElementById(id);};
function fmt(x){var m=Math.floor(x/60),s=Math.floor(x%60);return m+":"+(s<10?"0":"")+s;}
function el(t,cls,txt){var e=document.createElement(t);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e;}
function btn(txt,cls,fnc){var b=el("button",cls,txt);b.onclick=fnc;return b;}
/* Read an amount such as 250, £1,800 or 12.50. Anything that could be read two ways, such as 6,50, gives null, so the student is asked to check it. */
function pounds(s){s=s.trim().replace(/^£\s*/,"");return /^(\d+|\d{1,3}((,\s?|\s)\d{3})+)(\.\d{1,2})?$/.test(s)?+s.replace(/[,\s]/g,""):null;}
/* The name something is saved under, such as flk2-ledger-progress. Never change these: people would lose their place. A review copy saves under its own name. */
function saveName(lesson,what){return (window.SAVE_AS||lesson)+"-"+what;}
/* Narration is one recorded file per caption, made by tools/narrate.py. */
/* ---------- saving ----------
   Everything is kept in this browser. If a save fails, the page says so. */
function store(key,val){var ok=true;try{localStorage.setItem(key,JSON.stringify(val));}catch(e){ok=false;}$("p-unsaved").hidden=ok;return ok;}
/* Read something saved earlier. If it is damaged, keep a copy, say so, and start fresh. */
function lost(what){$("p-lost").textContent=what;$("p-lost").hidden=false;}
function fetchSaved(key,ok,what){var raw=null,v;try{raw=localStorage.getItem(key);}catch(e){}if(raw==null)return null;
  try{v=JSON.parse(raw);}catch(e){}if(v&&ok(v))return v;
  try{localStorage.setItem(key+"-damaged",raw);}catch(e){}lost(what);return null;}
