"use strict";
/* The pictures on the home page's lesson panels. Each one shows what the lesson is about, so it makes sense before you've watched it.
   small is for an ordinary panel, 300 by 250. wide is for the next lesson's panel, 640 by 390, and has the people in it too.
   Amber is the clients' money and teal is the firm's, as in the lessons. The pictures don't move. */
var PURSE={client:["#ffb54a","#d58a1f","#8a5410"],firm:["#45cdb4","#2a9f8a","#12584b"]};
/* An open box of money: whose it is on the front, and notes sticking out of the top. */
function purse(x,y,w,k,label,notes){var h=w*0.72,c=PURSE[k],i;blob(x-w*0.46,y-h-w*0.11,w*0.92,w*0.2,3,c[2]);
  for(i=0;i<notes;i++){X.save();X.beginPath();X.rect(x-w,y-h-w,w*2,w+4);X.clip();cash(x+(i-(notes-1)/2)*w*0.3,y-h-w*0.1+(i%2)*w*0.05,w/270,"£");X.restore();}
  blob(x-w/2,y-h,w,h,5,c[0]);box(x-w/2,y-h*0.13,w,h*0.13,c[1]);[label,"account"].forEach(function(t,j){fit(t,x,y-h*(0.71-j*0.31),w*0.2,700,"#131c3a","center",w*0.86);});}
/* A thick straight arrow. a and b are the ends, and w is how wide the head is. */
function dart(ax,ay,bx,by,w,col){var n=Math.atan2(by-ay,bx-ax),len=Math.hypot(bx-ax,by-ay);X.save();X.translate(ax,ay);X.rotate(n);
  poly(col,[[0,-w*0.2],[len-w*0.55,-w*0.2],[len-w*0.55,-w*0.5],[len,0],[len-w*0.55,w*0.5],[len-w*0.55,w*0.2],[0,w*0.2]]);X.restore();}
/* A sheet of paper with words in columns. rows are lists of [words, x, which side they line up on]. */
function leaf(x,y,w,h,title,rows,top,gap,size){X.save();X.translate(x,y);blob(6,7,w,h,3,"rgba(19,28,58,.28)");blob(0,0,w,h,3,"#fffdf7");txt(title,w*0.09,top*0.5,size*1.3,700,"#131c3a","left");
  rows.forEach(function(r,i){var ry=top+gap*(i+0.5);if(i)box(w*0.09,ry-gap*0.5,w*0.82,2,"#c9c4b8");r.forEach(function(c){fit(c[0],w*c[1],ry,size,c[3]||600,"#131c3a",c[2]||"left",w*0.5);});});X.restore();}
function page4(x,y,k){leaf(x,y,210*k,230*k,"Ledger",[[["Out",0.6,"right"],["In",0.91,"right"]],[["",0],["£800",0.91,"right"]],[["£200",0.6,"right"]],[["Left",0.09,"left",700],["£600",0.91,"right",700]]],54*k,42*k,25*k);}
function page5(x,y,k){leaf(x,y,190*k,230*k,"Bill",[[["Fees",0.09],["£200",0.91,"right"]],[["VAT",0.09,"left",700],["£40",0.91,"right",700]],[["Total",0.09],["£240",0.91,"right"]]],72*k,48*k,27*k);}
var TOPICS={
 "flk2-client-account":{small:function(){purse(78,238,136,"client","Client",2);purse(224,238,136,"firm","Business",1);},
  wide:function(){purse(106,378,206,"client","Client",2);purse(534,378,206,"firm","Business",1);var h=person(312,{who:"theo",dir:1,s:1.36,y:378,t:1,seed:1,armF:1.9,armB:-0.12});cash(h.f.x+4,h.f.y-8,0.52,"£");}},
 "flk2-money-coming-in":{small:function(ink){purse(172,240,166,"client","Client",0);cash(172,46,0.8,"£");dart(56,44,56,196,58,ink);},
  wide:function(ink){purse(514,378,214,"client","Client",1);var h=person(118,{who:"ruth",dir:1,s:1.42,y:378,t:1,seed:3,armF:1.35,armB:-0.12,face:"smile"});cash(h.f.x+8,h.f.y-8,0.6,"£");dart(306,212,398,212,64,ink);}},
 "flk2-money-going-out":{small:function(ink){purse(172,240,166,"client","Client",0);cash(172,46,0.8,"£");dart(56,196,56,44,58,ink);},
  wide:function(ink){purse(116,378,214,"client","Client",2);var h=person(516,{who:"omar",dir:-1,s:1.42,y:378,t:1,seed:3,armF:1.35,armB:-0.12,face:"smile"});cash(h.f.x-8,h.f.y-8,0.6,"£");dart(236,212,352,212,64,ink);}},
 "flk2-ledger":{small:function(){page4(66,14,1.04);},
  wide:function(){page4(296,8,1.52);person(170,{who:"ben",dir:1,s:1.42,y:378,t:1,seed:4,armF:1.5,armB:-0.12,face:"smile"});}},
 "flk2-bills-and-vat":{small:function(){page5(66,12,1.04);},
  wide:function(){page5(310,12,1.5);person(170,{who:"leo",dir:1,s:1.42,y:378,t:1,seed:4,armF:1.5,armB:-0.12});}}};
/* Draw a panel's picture as big as it will go, standing on the bottom of its space. */
function drawTopic(cv,key,wide){var w=cv.clientWidth,h=cv.clientHeight,v=wide?[640,390]:[300,250];if(!w||!h||!TOPICS[key])return;var r=Math.min(window.devicePixelRatio||1,3),k=Math.min(w/v[0],h/v[1]);
  cv.width=Math.round(w*r);cv.height=Math.round(h*r);X=cv.getContext("2d");X.setTransform(k*r,0,0,k*r,(w-v[0]*k)/2*r,(h-v[1]*k)*r);BIG=1;FOCUS=null;TOPICS[key][wide?"wide":"small"](wide?"#ffffff":getComputedStyle(cv).color);}
