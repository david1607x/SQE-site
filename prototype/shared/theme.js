"use strict";
/* Light or dark. The page follows the device until the student presses the button, and then remembers what they chose.
   It's loaded in the head, before anything is drawn, so the page never flashes the wrong colour. */
(function(){
var KEY="sqe-theme",root=document.documentElement,dark=matchMedia("(prefers-color-scheme:dark)");
function chosen(){var t=null;try{t=localStorage.getItem(KEY);}catch(e){}return t==="dark"||t==="light"?t:null;}
function colour(){root.dataset.theme=chosen()||(dark.matches?"dark":"light");}
colour();dark.addEventListener("change",colour);
/* Another page may have changed it, or this one may have come back from the browser's memory. */
window.addEventListener("storage",colour);window.addEventListener("pageshow",colour);
/* The button goes at the top of every page. */
document.addEventListener("DOMContentLoaded",function(){var b=document.createElement("button");b.id="theme";b.type="button";
  b.innerHTML='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M13.8 10.2A6.3 6.3 0 0 1 5.8 2.2 6.3 6.3 0 1 0 13.8 10.2z" fill="currentColor"/></svg><span class="dk">Dark mode</span><span class="lt">Light mode</span>';
  document.querySelector(".site").appendChild(b);});
document.addEventListener("click",function(e){if(!e.target.closest||!e.target.closest("#theme"))return;var t=root.dataset.theme==="dark"?"light":"dark";root.dataset.theme=t;try{localStorage.setItem(KEY,t);}catch(x){}});
})();
