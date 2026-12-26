"use strict";
/* Only in a private copy made with tools/site.py --sample, and never on the real site.
   A new visitor has no flashcards yet, so there'd be nothing to look at. This marks three lessons as watched, with their cards due, and offers a way back to their own place, which is kept. */
(function(){
var DAY=864e5,KEY="sqe-sample",state=localStorage.getItem(KEY),mine=Object.keys(localStorage).some(function(k){return /-deck$/.test(k);});
function ours(){return Object.keys(localStorage).filter(function(k){return /^flk2-|^sqe-study$/.test(k);});}
function fill(){var now=Date.now(),was={};ours().forEach(function(k){was[k]=localStorage.getItem(k);});localStorage.setItem(KEY+"-kept",JSON.stringify(was));
  [["flk2-bills-and-vat",["core5","q1","core8","case2"]],["flk2-client-account",["q1","core1","q3","core7"]],["flk2-money-coming-in",["q2","core1","extra4","q3"]]].forEach(function(l,n){var deck={};
    l[1].concat(["q2","q4","core2","core3","core4","core6"]).forEach(function(id,i){if(!deck[id])deck[id]={state:i<4?"review":"new",due:now-DAY*(4-Math.min(i,3))+n*1000,ivl:3,ease:2.5};});
    localStorage.setItem(l[0]+"-deck",JSON.stringify(deck));
    localStorage.setItem(l[0]+"-progress",JSON.stringify({g:1,far:9999,started:true,solved:[true,true,true,true,true],first:[true,true,true,true],tries:[1,1,1,1],mid:[true,true,true],misses:{},hard:{},wrong:{}}));});
  localStorage.setItem(KEY,"full");}
if(!state&&!mine)fill();
document.addEventListener("DOMContentLoaded",function(){if(localStorage.getItem(KEY)!=="full")return;var p=document.createElement("p"),b=document.createElement("button");p.className="kept";p.style.marginBottom="16px";p.textContent="Preview: three lessons are marked as watched, so there are cards to try. ";b.textContent="Clear the preview";
  b.onclick=function(){ours().forEach(function(k){localStorage.removeItem(k);});var was=JSON.parse(localStorage.getItem(KEY+"-kept")||"{}");Object.keys(was).forEach(function(k){localStorage.setItem(k,was[k]);});localStorage.setItem(KEY,"done");location.reload();};p.appendChild(b);document.getElementById("st-home").prepend(p);});
})();
