"use strict";
/* The drawings and people that more than one lesson uses, or that a flashcard needs. A drawing only one lesson uses stays in that lesson, and moves here when a second one wants it. */
/* The time inside a question, when the film is standing still. */
var IDLE=0;

/* =====================================================================
   CARTOON ENGINE  (1280 x 720 logical, 16:9)
   ===================================================================== */
var W=1280,H=720,FLOOR=600,PI=Math.PI,TAU=Math.PI*2;
var C={wall:"#44525f",floor:"#3a4652",panel:"#546371",deep:"#2c3743",line:"#8fa1b2",light:"#eef3f7",muted:"#b7c5d2",
  ink:"#232d3b",soft:"#5b6680",client:"#f0a232",clientDk:"#d1861d",biz:"#2fae9c",bizDk:"#238f80",blue:"#4a78c8",red:"#e0564b",white:"#ffffff",paper:"#fbfaf6",
  brick:"#d9745a",mortar:"#c4634b",sack:"#ecca86",wood:"#b98046",wood2:"#d09a5e",gold:"#f2c458",counter:"#6b7c8c"};
var X=null;
function fnt(w,s,fam){if(fam&&w>600)w=700;return w+" "+s+'px "Outfit", system-ui, -apple-system, "Segoe UI", Arial, sans-serif';}
function cl(x){return x<0?0:x>1?1:x;}
function eio(x){x=cl(x);return x<0.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;}
function P(t,a,b){return eio((t-a)/(b-a));}
function lin(t,a,b){return cl((t-a)/(b-a));}
function L(a,b,k){return a+(b-a)*k;}
function rr(x,y,w,h,r){X.beginPath();X.moveTo(x+r,y);X.arcTo(x+w,y,x+w,y+h,r);X.arcTo(x+w,y+h,x,y+h,r);X.arcTo(x,y+h,x,y,r);X.arcTo(x,y,x+w,y,r);X.closePath();}
function seg(x1,y1,x2,y2){X.beginPath();X.moveTo(x1,y1);X.lineTo(x2,y2);X.stroke();}
function dot(x,y,r){X.beginPath();X.arc(x,y,r,0,TAU);X.fill();}
function bez(a,c,b,k){var u=1-k;return {x:u*u*a[0]+2*u*k*c[0]+k*k*b[0],y:u*u*a[1]+2*u*k*c[1]+k*k*b[1]};}
function wrap(txt,maxW){var words=txt.split(" "),lines=[],cur="";for(var i=0;i<words.length;i++){var tst=cur?cur+" "+words[i]:words[i];if(X.measureText(tst).width>maxW&&cur){lines.push(cur);cur=words[i];}else cur=tst;}if(cur)lines.push(cur);return lines;}
/* On a phone the picture is small, so the words on it are drawn larger. */
var BIG=1;
/* ---------- scenery ---------- */
function tag(x,y,txt,o){o=o||{};var size=(o.size||15)*BIG;X.save();X.globalAlpha*=(o.a==null?1:o.a);
  X.font=fnt(600,size,o.fam||"s");var w=X.measureText(txt).width+(o.padX||22),h=size+14;x=Math.max(w/2+10,Math.min(W-w/2-10,x));
  X.fillStyle=o.bg||C.white;rr(x-w/2,y-h/2,w,h,h/2);X.fill();
  if(o.bd){X.strokeStyle=o.bd;X.lineWidth=2;X.stroke();}
  X.fillStyle=o.fg||C.ink;X.textAlign="center";X.textBaseline="middle";X.fillText(txt,x,y+1);X.restore();}
/* ---------- characters ---------- */
/* Our own flat-shaded cast: big head, small body, one darker side. */
var CAST={
  leo:{skin:"#e9b48f",shade:"#d59a76",hair:"#4a2f22",top:"#3b62a8",topShade:"#2f5190",legs:"#27313f",style:"sweep",tie:"#b8352f"},
  nadia:{skin:"#b97a52",shade:"#a26643",hair:"#1d1720",top:"#d08a24",topShade:"#b47317",legs:"#4a4f66",style:"bun"},
  aunt:{skin:"#c08a63",shade:"#a87450",hair:"#ddd8d2",top:"#7a5a8c",topShade:"#664a76",legs:"#4a4f66",style:"bun",glasses:true},
  seller:{skin:"#f0c4a4",shade:"#dcaa89",hair:"#8a4b2a",top:"#4f7a4a",topShade:"#41663d",legs:"#3a3f55",style:"sweep"},
  clerk:{skin:"#f0c4a4",shade:"#dcaa89",hair:"#a9adb8",top:"#3b3346",topShade:"#2e2838",legs:"#2a2733",style:"short",tie:"#e8edf4"},
  other:{skin:"#8d5a3b",shade:"#7a4b30",hair:"#2a1c17",top:"#b4536b",topShade:"#96435a",legs:"#3a3f55",style:"curls"},
  theo:{skin:"#e2ab84",shade:"#cc9069",hair:"#a5562c",top:"#6a58a6",topShade:"#56478a",legs:"#2f3648",style:"curls",tie:"#f2c458"},
  omar:{skin:"#a86f48",shade:"#935e3b",hair:"#1f1a1c",top:"#3d7ea6",topShade:"#30688a",legs:"#3a3f55",style:"short"},
  grace:{skin:"#6f4630",shade:"#5e3a27",hair:"#1d1615",top:"#c4622d",topShade:"#a65023",legs:"#39404f",style:"long"},
  ben:{skin:"#f2c9ad",shade:"#dfb092",hair:"#d8b26a",top:"#5a7d4c",topShade:"#49683d",legs:"#404a5c",style:"sweep"},
  ruth:{skin:"#edbf9e",shade:"#d8a583",hair:"#6b3b2a",top:"#2f6f86",topShade:"#265b6e",legs:"#444a5e",style:"long",glasses:true},
  elder:{skin:"#efc7a8",shade:"#dbb08f",hair:"#e6e3de",top:"#7c6a52",topShade:"#695942",legs:"#4b4f5c",style:"short",glasses:true},
  small:{skin:"#f0c9a8",shade:"#dcb18d",hair:"#26212b",top:"#8a4f7d",topShade:"#743f69",legs:"#3a3f55",style:"long"},
  friend:{skin:"#d9a07a",shade:"#c58c66",hair:"#33241e",top:"#c0566a",topShade:"#a44759",legs:"#39404f",style:"bun"},
  helen:{skin:"#d8a480",shade:"#c28e6a",hair:"#b9b2b0",top:"#2f5d50",topShade:"#264b41",legs:"#2a2f3a",style:"long"},
  courier:{skin:"#8d5a3b",shade:"#7a4b30",hair:"#231a17",top:"#a8493f",topShade:"#8d3a32",legs:"#39404f",style:"short"},
  builder:{skin:"#e6b08a",shade:"#d09a74",hair:"#5b3a26",top:"#5d7488",topShade:"#4c6073",legs:"#4a4338",style:"short"},
  crook:{skin:"#d9b79c",shade:"#c4a287",hair:"#2a2d36",top:"#4b4f5c",topShade:"#3b3f4a",legs:"#2a2d36",style:"short"},
  expert:{skin:"#7d4f37",shade:"#6b422d",hair:"#2a201d",top:"#2f7d73",topShade:"#256860",legs:"#33404a",style:"curls",glasses:true}};
var SHX=24,SHY=-112;
function blob(x,y,w,h,r,col){X.fillStyle=col;rr(x,y,w,h,r);X.fill();}
/* Everybody watches the money: FOCUS is where it was drawn last, and each pair of eyes follows it. */
var FOCUS=null,NEXTF=null,EYES={};
function gaze(who,x,y,s){var e=EYES[who]||(EYES[who]=[0,0]),tx=0,ty=0;if(FOCUS){tx=Math.max(-1,Math.min(1,(FOCUS[0]-x)/260))*3;ty=Math.max(-1,Math.min(1,(FOCUS[1]-(y-164*s))/220))*3;}
  e[0]+=(tx-e[0])*0.12;e[1]+=(ty-e[1])*0.12;return e;}
function person(x,o){
  var c=CAST[o.who],s=o.s||1,dir=o.dir||1,t=o.t||0,y=o.y==null?FLOOR:o.y,seed=o.seed||0;
  var sw=o.walk==null?0:Math.sin(o.walk)*0.5;
  var aF=o.armF!=null?o.armF:(o.walk!=null?0.1-sw*0.8:0.22);
  var aB=o.armB!=null?o.armB:(o.walk!=null?0.1+sw*0.8:-0.22);
  var bob=o.walk==null?Math.sin(t*2.1+seed)*1.2:-Math.abs(Math.cos(o.walk))*4;
  X.save();X.globalAlpha*=(o.a==null?1:o.a);
  X.fillStyle="rgba(27,35,51,0.14)";X.beginPath();X.ellipse(x,y+3,46*s,7*s,0,0,TAU);X.fill();
  X.translate(x,y);X.scale(s,s);X.lineCap="round";X.lineJoin="round";
  [-1,1].forEach(function(side){var a=side*sw,hx=side*12,fx=hx+dir*Math.sin(a)*42,fy=-48+Math.cos(a)*40;
    X.strokeStyle=c.legs;X.lineWidth=17;seg(hx,-50,fx,fy);
    blob(fx-10+dir*4,fy-4,22,13,6,C.ink);});
  X.translate(0,bob);
  arm(-dir*SHX,aB,dir,c,true);
  /* torso */
  blob(-30,-124,60,82,22,c.top);
  X.save();rr(-30,-124,60,82,22);X.clip();X.fillStyle=c.topShade;X.fillRect(dir>0?-30:8,-124,22,82);X.restore();
  X.fillStyle=C.white;X.beginPath();X.moveTo(-13,-123);X.lineTo(13,-123);X.lineTo(0,-98);X.closePath();X.fill();
  if(c.tie){X.fillStyle=c.tie;X.beginPath();X.moveTo(-5,-120);X.lineTo(5,-120);X.lineTo(8,-84);X.lineTo(0,-72);X.lineTo(-8,-84);X.closePath();X.fill();}
  X.save();if(o.nod)X.translate(0,Math.max(0,Math.sin(t*7))*7*o.nod);if(o.face==="think"){X.translate(0,-120);X.rotate(-dir*0.07);X.translate(0,120);}head(c,dir,t,seed,o.face,gaze(o.who+(o.s<1?"s":""),x,y,s));X.restore();
  arm(dir*SHX,aF,dir,c,false);
  X.restore();
  var ta=(o.tagA==null?1:o.tagA)*(o.a==null?1:o.a);
  if(o.name&&ta>0)tag(x,y-s*236,o.name,{bg:o.tagBg||C.ink,fg:"#fff",size:14,a:ta});
  var by=y+bob*s,hf=handAt(aF,dir),hb=handAt(aB,dir);
  return {f:{x:x+s*(dir*SHX+hf.x),y:by+s*(SHY+hf.y)},b:{x:x+s*(-dir*SHX+hb.x),y:by+s*(SHY+hb.y)}};
}
function head(c,dir,t,seed,face,look){
  var hy=-164;look=look||[0,0];
  if(c.style==="long")blob(-50,hy-44,100,93,30,c.hair);
  if(c.style==="bun"){X.fillStyle=c.hair;dot(-dir*34,hy-30,19);blob(-46,hy-42,92,88,34,c.hair);}
  blob(-42,hy-44,84,92,34,c.skin);
  X.save();rr(-42,hy-44,84,92,34);X.clip();X.fillStyle=c.shade;X.beginPath();X.ellipse(-dir*46,hy+8,24,62,0,0,TAU);X.fill();X.restore();
  X.fillStyle=c.shade;X.beginPath();X.ellipse(-dir*30,hy+6,7,11,0,0,TAU);X.fill();
  X.fillStyle=c.hair;
  if(c.style==="curls"){[[-30,-36,17],[-10,-46,19],[14,-45,19],[33,-32,16],[-40,-18,12]].forEach(function(h){dot(h[0]*dir,hy+h[1],h[2]);});}
  else if(c.style==="short"){blob(-44,hy-48,88,26,14,c.hair);blob(dir>0?-45:31,hy-34,14,34,7,c.hair);}
  else{X.beginPath();X.moveTo(-43*dir,hy+2);X.quadraticCurveTo(-52*dir,hy-54,0,hy-52);X.quadraticCurveTo(50*dir,hy-54,43*dir,hy-20);
    X.quadraticCurveTo(14*dir,hy-20,-2*dir,hy-32);X.quadraticCurveTo(-30*dir,hy-20,-32*dir,hy+2);X.closePath();X.fill();}
  var ex=dir*2+look[0],ex2=dir*27+look[0],ey=hy-2+look[1],blink=((t+seed*1.37)%3.9)<0.14;
  X.strokeStyle=C.ink;X.fillStyle=C.ink;
  [ex,ex2].forEach(function(e){
    if(blink){X.lineWidth=3;seg(e-5,ey,e+5,ey);}else{X.beginPath();X.ellipse(e,ey,4.2,6,0,0,TAU);X.fill();X.fillStyle=C.white;dot(e+dir*1.4,ey-2,1.5);X.fillStyle=C.ink;}
    X.strokeStyle=c.hair;X.lineWidth=4;var up=face==="o"?17:face==="think"&&e===ex2?19:13;seg(e-7,ey-up,e+7,ey-up-(face==="o"?2:1));X.strokeStyle=C.ink;});
  if(c.glasses){X.lineWidth=3;X.beginPath();X.arc(ex,ey,11,0,TAU);X.stroke();X.beginPath();X.arc(ex2,ey,11,0,TAU);X.stroke();seg(ex+dir*11,ey,ex2-dir*11,ey);}
  X.strokeStyle=c.shade;X.lineWidth=4;seg(dir*17,hy+8,dir*20,hy+13);
  X.strokeStyle=C.ink;X.lineWidth=3.5;
  if(face==="o"){X.fillStyle="#5a2a2a";X.beginPath();X.ellipse(dir*14,hy+27,6,8,0,0,TAU);X.fill();}
  else if(face==="talk"){X.fillStyle="#5a2a2a";X.beginPath();X.ellipse(dir*14,hy+26,8,2+6*Math.abs(Math.sin(t*9)*Math.sin(t*4.3+1)),0,0,TAU);X.fill();}
  else if(face==="think"){seg(dir*9,hy+27,dir*20,hy+25);}
  else if(face==="flat"){seg(dir*6,hy+26,dir*22,hy+26);}
  else{X.beginPath();X.arc(dir*14,hy+19,11,0.16*PI,0.84*PI);X.stroke();}
}
/* two-part arm: the upper arm stops a little above horizontal, the forearm carries on, so raised hands sit beside the head */
function elbowAng(a){return a>1.9?1.9:(a<-1.9?-1.9:a);}
function handAt(a,dir){var e=elbowAng(a);return {x:dir*(Math.sin(e)*30+Math.sin(a)*32),y:Math.cos(e)*30+Math.cos(a)*32};}
function arm(x0,a,dir,c,back){var e=elbowAng(a),ex=x0+dir*Math.sin(e)*30,ey=SHY+Math.cos(e)*30,hx=ex+dir*Math.sin(a)*32,hy=ey+Math.cos(a)*32;
  X.strokeStyle=back?c.topShade:c.top;X.lineWidth=16;X.beginPath();X.moveTo(x0,SHY);X.lineTo(ex,ey);X.lineTo(hx,hy);X.stroke();
  X.fillStyle=back?c.shade:c.skin;dot(hx,hy,9);}
/* ---------- props ---------- */
function stamp(x,y,txt,col,k,rot){if(k<=0)return;X.save();X.translate(x,y);X.rotate(rot||-0.18);var sc=L(1.8,1,cl(k));X.scale(sc,sc);X.globalAlpha*=cl(k*2);
  X.font=fnt(700,20,"m");var w=X.measureText(txt).width+22;X.strokeStyle=col;X.lineWidth=4;rr(-w/2,-17,w,34,4);X.stroke();
  X.fillStyle=col;X.textAlign="center";X.textBaseline="middle";X.fillText(txt,0,1);X.restore();}
var CAPFS=28,FULL=false;
function caption(txt,a,key){if(!txt||a<=0)return;X.save();X.globalAlpha*=a;X.textBaseline="middle";
  if(FULL){X.font=fnt(400,CAPFS);var lines=wrap(txt,1180),lh=Math.round(CAPFS*1.3),top=660-(lines.length-1)*lh/2;
    if(lines.length*lh>116){X.fillStyle=C.floor;X.fillRect(0,top-lh/2-8,W,H);}
    X.fillStyle=C.light;X.textAlign="center";lines.forEach(function(l,i){X.fillText(l,W/2,top+i*lh);});}
  else{var parts=key.split("*"),fs=CAPFS>28?48:40,tw;
    do{tw=0;parts.forEach(function(q,i){X.font=fnt(i%2?600:300,fs);tw+=X.measureText(q).width;});if(tw<=1200)break;fs-=2;}while(fs>24);
    var x=W/2-tw/2;X.textAlign="left";
    parts.forEach(function(q,i){X.font=fnt(i%2?600:300,fs);X.fillStyle=i%2?C.white:C.light;X.fillText(q,x,660);x+=X.measureText(q).width;});}
  X.restore();}
/* Amber is client money, green is the firm's own. */
var K={night:"#1d2642",glow:"#28345a",desk:"#161d35",client:"#ffb54a",clientDk:"#e08f24",firm:"#45cdb4",firmDk:"#2a9f8a",plain:"#fdfbf5",bank2:"#b9d0ee",bank:"#a9bff0",bankDk:"#5b7cc4"};
/* ---------- real places ---------- */
var LOW=612,SETS={},TMP=null;
function txt(s,x,y,size,w,col,al){X.fillStyle=col;X.font=fnt(w,size);X.textAlign=al||"center";X.textBaseline="middle";X.fillText(s,x,y);}
function fit(s,x,y,size,w,col,al,max){X.font=fnt(w,size);var k=X.measureText(s).width;txt(s,x,y,k>max?size*max/k:size,w,col,al);}
function gr(y0,y1,a,b){var g=X.createLinearGradient(0,y0,0,y1);g.addColorStop(0,a);g.addColorStop(1,b);return g;}
function box(x,y,w,h,col){X.fillStyle=col;X.fillRect(x,y,w,h);}
function poly(col,p){X.fillStyle=col;X.beginPath();p.forEach(function(q,i){if(i)X.lineTo(q[0],q[1]);else X.moveTo(q[0],q[1]);});X.closePath();X.fill();}
function shade(x,y,rx,ry,a){X.save();X.translate(x,y);X.scale(1,ry/rx);var g=X.createRadialGradient(0,0,0,0,0,rx);g.addColorStop(0,"rgba(30,22,16,"+a+")");g.addColorStop(1,"rgba(30,22,16,0)");X.fillStyle=g;X.fillRect(-rx,-rx,rx*2,rx*2);X.restore();}
function glow(x,y,r,rgb,a){var g=X.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,"rgba("+rgb+","+a+")");g.addColorStop(1,"rgba("+rgb+",0)");X.fillStyle=g;X.fillRect(x-r,y-r,r*2,r*2);}
function rnd(n){var v=Math.sin(n*127.1+3.7)*43758.5;return v-Math.floor(v);}
/* a place is painted once, then reused for every frame */
function place(name,f){var c=SETS[name];if(!c){c=SETS[name]=document.createElement("canvas");c.width=W*2;c.height=LOW*2;var o=X;X=c.getContext("2d");X.scale(2,2);f();X=o;}X.drawImage(c,0,0,W,LOW);}
/* draw something as one flat layer, so it fades without showing its parts */
function layer(a,f){if(a<=0)return;if(a>=1){f();return;}var o=X,m=o.getTransform();if(!TMP)TMP=document.createElement("canvas");
  if(TMP.width!==o.canvas.width||TMP.height!==o.canvas.height){TMP.width=o.canvas.width;TMP.height=o.canvas.height;}
  X=TMP.getContext("2d");X.setTransform(1,0,0,1,0,0);X.clearRect(0,0,TMP.width,TMP.height);X.setTransform(m);f();X=o;X.save();X.setTransform(1,0,0,1,0,0);X.globalAlpha*=a;X.drawImage(TMP,0,0);X.restore();}
var CALM=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches);
function cam(z,cx,cy,f){if(CALM)z=1.2;X.save();X.beginPath();X.rect(0,0,W,LOW);X.clip();X.translate(W/2,LOW/2);X.scale(z,z);X.translate(-L(W/2,cx,cl(z-1>0?1:0)),-L(LOW/2,cy,cl(z-1>0?1:0)));f();X.restore();}
function windowAt(x,y,w,h,a,b,cols){blob(x-12,y-12,w+24,h+24,6,"#f7f2e9");X.save();X.beginPath();X.rect(x,y,w,h);X.clip();X.fillStyle=gr(y,y+h,a,b);X.fillRect(x,y,w,h);if(cols)cols();X.restore();
  box(x+w/2-4,y,8,h,"#f7f2e9");box(x,y+h*0.45,w,7,"#f7f2e9");}
function planks(y,a,b){X.fillStyle=gr(y,LOW,a,b);X.fillRect(0,y,W,LOW-y);X.strokeStyle="rgba(50,28,14,0.22)";X.lineWidth=2;for(var i=-9;i<24;i++)seg(640+(i-7)*74,y,640+(i-7)*150,LOW);}
var BINDER=["#2f4a72","#7a3036","#3d6650","#8a7a5c","#56607a","#a0623a"];
function paintOffice(){
  X.fillStyle=gr(0,470,"#efe6d8","#d9c9b0");X.fillRect(0,0,W,470);planks(470,"#a87850","#7d5334");box(0,452,W,20,"#f7f2e9");box(0,470,W,4,"rgba(60,40,25,0.25)");
  windowAt(70,66,330,300,"#9fcdeb","#e9f3f6",function(){for(var i=0;i<9;i++){var h=70+rnd(i)*130,x=60+i*42;box(x,366-h,38,h,i%2?"#9fb1c4":"#b4c2d0");for(var r=0;r<h/22-1;r++)for(var c=0;c<2;c++)box(x+7+c*15,366-h+10+r*22,8,11,rnd(i*9+r*3+c)>0.4?"#d7e3ec":"#8799ad");}});
  box(50,378,370,14,"#f7f2e9");shade(235,398,190,14,0.18);
  poly("rgba(255,244,210,0.20)",[[90,612],[330,474],[560,474],[420,612]]);
  /* certificate */
  blob(446,44,124,94,4,"#5b3d28");blob(455,53,106,76,2,"#fbf8f0");[0,1,2].forEach(function(n){box(476,72+n*14,n===2?44:64,4,"#c5bba8");});X.fillStyle="#b8352f";dot(540,112,8);
  /* shelves of client files */
  blob(856,40,374,424,6,"#7a5033");box(870,54,346,396,"#4d311f");
  for(var s=0;s<4;s++){var y=54+s*100;box(870,y+92,346,9,"#8d6040");shade(1043,y+6,170,8,0.4);
    if(s===1){["House sales","Wills","Deposits"].forEach(function(n,i){var x=880+i*110;blob(x,y+10,104,82,4,BINDER[i]);box(x,y+10,9,82,"rgba(0,0,0,0.18)");X.fillStyle="#e4dccb";dot(x+55,y+76,5);});}
    else for(var x=878,i=0;x<1186;i++){var w=20+rnd(s*17+i)*14,h=66+rnd(s*31+i)*18;if(rnd(s*7+i)>0.12){blob(x,y+92-h,w,h,3,BINDER[Math.floor(rnd(s*13+i*5)*6)]);box(x+w-5,y+92-h,5,h,"rgba(0,0,0,0.16)");blob(x+5,y+92-h+12,w-12,20,1,"#efe8da");}x+=w+2;}}
  shade(1043,476,220,16,0.35);
  /* plant on the window sill */
  X.save();X.translate(362,379);X.scale(0.62,0.62);X.translate(-795,-470);
  X.strokeStyle="#4d7d52";X.lineWidth=5;X.lineCap="round";[-46,-26,-6,16,36].forEach(function(d,i){X.beginPath();X.moveTo(795,412);X.quadraticCurveTo(795+d*0.3,330,795+d,290+Math.abs(d)*0.8);X.stroke();X.save();X.translate(795+d,300+Math.abs(d)*0.8);X.rotate(d*0.018);X.fillStyle=i%2?"#5f9a63":"#4f8655";X.beginPath();X.ellipse(0,0,15,44,0,0,TAU);X.fill();X.restore();});
  poly("#c9774d",[[764,408],[826,408],[816,470],[774,470]]);box(760,402,70,12,"#d98a5f");X.restore();
}
function binders(){["House sales","Wills","Deposits"].forEach(function(n,i){var x=880+i*110;blob(x+14,186,82,28,3,"#fbf8f0");txt(n,x+55,201,14,600,"#1d2642");});}
function desk(x,w){shade(x+w/2,606,w*0.62,20,0.45);blob(x+18,446,w-36,158,4,"#6b442b");box(x+18,446,w-36,14,"rgba(0,0,0,0.25)");
  [0,1,2].forEach(function(n){var pw=(w-84)/3;blob(x+30+n*(pw+12),474,pw,112,4,"#7b5135");});
  blob(x,424,w,26,6,"#96653f");box(x+6,426,w-12,5,"rgba(255,255,255,0.18)");}
/* a banded bundle of notes */
function cash(x,y,s,label){if(s<=0.01)return;NEXTF=[x,y];X.save();X.translate(x,y);X.scale(s,s);shade(0,34,70,10,0.3);
  [[-5,9,-0.07],[4,4,0.05],[0,0,0]].forEach(function(o,i){X.save();X.translate(o[0],o[1]);X.rotate(o[2]);blob(-62,-32,124,64,5,i===2?"#a593cf":"#8a78b6");X.strokeStyle="rgba(255,255,255,0.5)";X.lineWidth=2;rr(-56,-26,112,52,3);X.stroke();X.restore();});
  blob(-46,-34,92,72,3,"#fbf8f0");fit(label,0,2,label.length<3?46:BIG>1?27:21,700,"#1d2642","center",86);X.restore();}
function paper(x,y,w,h,title,rot){X.save();X.translate(x,y);X.rotate(rot||0);X.shadowColor="rgba(30,20,10,0.35)";X.shadowBlur=14;X.shadowOffsetY=5;blob(-w/2,-h/2,w,h,4,"#fdfbf5");X.shadowColor="transparent";
  if(title)txt(title,0,-h/2+h*0.17,Math.min(40,h*0.17),700,"#1d2642");X.restore();}
function rules(x,y,w,n,gap){for(var i=0;i<n;i++)blob(x,y+i*gap,i===n-1?w*0.6:w,7,3,"#d5cfc2");}
function nameTag(x,y,s,a){if(a>0)tag(x,y,s,{bg:"#fdfbf5",fg:"#1d2642",size:22,a:a});}
function cloud(x,y,s){X.fillStyle="rgba(255,255,255,0.85)";[[0,0,30],[34,-12,38],[74,0,30],[36,8,32]].forEach(function(c){dot(x+c[0]*s,y+c[1]*s,c[2]*s);});}
function tree(x,y,s){box(x-7*s,y-60*s,14*s,60*s,"#6d4a31");[[0,-120,52],[-34,-88,38],[34,-90,40]].forEach(function(c,i){X.fillStyle=i?"#4f8a4c":"#5d9a56";dot(x+c[0]*s,y+c[1]*s,c[2]*s);});X.fillStyle="rgba(255,255,255,0.10)";dot(x-14*s,y-136*s,28*s);}
function paintRoom(){
  X.fillStyle=gr(0,470,"#d8c3a0","#bfa27c");X.fillRect(0,0,W,470);for(var i=0;i<32;i++)box(i*40,0,14,452,"rgba(255,255,255,0.07)");
  X.fillStyle=gr(470,612,"#7f4a48","#613535");X.fillRect(0,470,W,142);box(0,450,W,20,"#f1e8da");
  windowAt(110,76,220,280,"#4a5b8d","#e3a58c",function(){X.fillStyle="#39466f";[0,1,2,3].forEach(function(n){dot(130+n*64,372,46+n%2*14);});});
  [[70,1],[370,-1]].forEach(function(c){X.fillStyle="#8d3b45";X.beginPath();X.moveTo(c[0]-c[1]*22,46);X.lineTo(c[0]+c[1]*66,46);X.quadraticCurveTo(c[0]+c[1]*48,220,c[0]+c[1]*12,390);X.lineTo(c[0]-c[1]*22,390);X.closePath();X.fill();X.strokeStyle="rgba(0,0,0,0.16)";X.lineWidth=4;seg(c[0]+c[1]*16,50,c[0],388);seg(c[0]+c[1]*40,50,c[0]+c[1]*14,380);});box(36,38,368,12,"#5b3d28");
  /* family photographs */
  [[690,90,96,116],[806,70,120,90],[806,176,86,72]].forEach(function(f,n){blob(f[0]-8,f[1]-8,f[2]+16,f[3]+16,3,"#5b3d28");box(f[0],f[1],f[2],f[3],"#efe6d3");for(var k=0;k<(n===1?3:n?1:2);k++){var px=f[0]+f[2]*(k+0.7)/(n===1?3.4:n?1.4:2.4),py=f[1]+f[3]*0.48;X.fillStyle=["#5a6f94","#a5624c","#5f8562"][k];X.beginPath();X.ellipse(px,f[1]+f[3],18,f[3]*0.34,0,PI,TAU);X.fill();X.fillStyle=["#e2b48f","#c08a63","#e9c3a2"][k];dot(px,py,11);}});
  /* armchair */
  shade(1090,574,190,18,0.4);blob(990,250,210,230,44,"#5f7d74");blob(1010,274,170,150,30,"#6c8c82");blob(1000,410,190,96,20,"#7a9b90");blob(956,376,62,176,26,"#547067");blob(1172,376,62,176,26,"#547067");blob(996,488,200,62,10,"#547067");box(978,548,16,22,"#4a3020");box(1196,548,16,22,"#4a3020");
  /* standing lamp */
  box(930,190,8,372,"#4a3a2c");blob(900,556,68,12,6,"#4a3a2c");poly("#f4dfae",[[906,120],[962,120],[990,196],[878,196]]);
}
function paintDesktop(){X.fillStyle=gr(0,LOW,"#a06d45","#7d5031");X.fillRect(0,0,W,LOW);X.lineWidth=2;for(var i=0;i<46;i++){X.strokeStyle="rgba(60,32,14,"+(0.08+rnd(i)*0.14)+")";var y=i*14+rnd(i*3)*10;X.beginPath();X.moveTo(0,y);X.bezierCurveTo(400,y+rnd(i+50)*26-13,800,y+rnd(i+90)*26-13,W,y+rnd(i+7)*12);X.stroke();}
  glow(300,40,620,"255,232,180",0.28);
  X.save();X.translate(1190,100);shade(8,14,108,96,0.4);
  X.fillStyle="#e6dece";dot(0,0,82);X.fillStyle="#f6f1e6";dot(0,0,78);X.strokeStyle="#ded4c2";X.lineWidth=3;X.beginPath();X.arc(0,0,56,0,TAU);X.stroke();
  shade(5,8,64,60,0.35);X.save();X.rotate(2.45);X.save();X.translate(3,-5);shade(60,0,26,12,0.5);X.restore();blob(36,-9,42,18,8,"#b9ad98");blob(36,-7.5,40.5,15,7,"#fffdf8");X.restore();
  X.fillStyle="#fffdf8";dot(0,0,48);X.fillStyle="#d8cdba";dot(0,0,43);var g=X.createRadialGradient(-8,-8,6,0,0,42);g.addColorStop(0,"#7a4a30");g.addColorStop(1,"#4a2817");X.fillStyle=g;dot(0,0,40);X.restore();}
/* x is the middle of the rim. The rim and the base are curved by the same eye level, and the handle has thickness. */
function mug(x,y){var g,w=52,b=43,h=106;
  X.save();X.translate(x,y);X.scale(0.86,0.86);
  shade(6,h+6,78,15,0.5);shade(0,h+4,54,9,0.45);
  /* handle, behind the body */
  X.lineCap="round";X.lineJoin="round";function ear(){X.beginPath();X.moveTo(-w+8,24);X.bezierCurveTo(-w-36,14,-w-34,82,-b+4,78);}
  X.strokeStyle="#c9bfad";X.lineWidth=17;ear();X.stroke();X.strokeStyle="#efe8da";X.lineWidth=12;ear();X.stroke();X.strokeStyle="rgba(255,255,255,0.55)";X.lineWidth=3;X.beginPath();X.moveTo(-w-6,22);X.bezierCurveTo(-w-27,24,-w-27,56,-w-14,68);X.stroke();
  /* body */
  function side(){X.beginPath();X.moveTo(-w,0);X.bezierCurveTo(-w,46,-b-3,h-22,-b,h-8);X.ellipse(0,h-8,b,12,0,PI,0,true);X.bezierCurveTo(b+3,h-22,w,46,w,0);X.closePath();}
  g=X.createLinearGradient(-w,0,w,0);g.addColorStop(0,"#e9e1d2");g.addColorStop(0.28,"#fdfaf3");g.addColorStop(0.62,"#efe8da");g.addColorStop(1,"#c3b8a5");X.fillStyle=g;side();X.fill();
  /* rim, inside wall, coffee */
  X.fillStyle="#fffdf8";X.beginPath();X.ellipse(0,0,w,13,0,0,TAU);X.fill();
  X.save();X.beginPath();X.ellipse(0,0,w-5,10.5,0,0,TAU);X.clip();X.fillStyle="#d8cdba";X.fillRect(-w,-14,w*2,28);
  g=X.createLinearGradient(-w,0,w,0);g.addColorStop(0,"#4a2817");g.addColorStop(0.5,"#6d412a");g.addColorStop(1,"#4a2817");X.fillStyle=g;X.beginPath();X.ellipse(0,6,w-7,9.5,0,0,TAU);X.fill();X.restore();
  X.restore();}
function paintScreen(){
  X.fillStyle=gr(0,540,"#cbbda5","#a9977c");X.fillRect(0,0,W,540);glow(120,160,220,"255,244,214",0.55);glow(1190,120,190,"120,90,60",0.35);
  X.fillStyle=gr(536,612,"#98663f","#7a4f30");X.fillRect(0,536,W,76);box(0,536,W,4,"rgba(255,255,255,0.18)");
  shade(640,572,260,20,0.45);poly("#2b3040",[[590,514],[690,514],[706,566],[574,566]]);blob(520,560,240,14,7,"#363c4f");
  blob(150,18,980,506,20,"#1a1f2c");blob(170,36,940,468,6,"#f3f5fa");box(170,36,940,54,"#2b3a67");txt("Leo's law firm: bank accounts",200,64,25,500,"#ffffff","left");
  mug(1212,486);
}
function table(){shade(560,604,300,18,0.45);poly(gr(446,600,"#efe4cf","#cdbb9c"),[[322,446],[798,446],[812,598],[308,598]]);X.strokeStyle="rgba(120,95,65,0.22)";X.lineWidth=4;for(var i=0;i<9;i++)seg(360+i*50,470,356+i*51,594);blob(312,436,496,22,8,"#f8f0e0");}
function office(){place("office",paintOffice);}
/* one bank account on the screen: rows are [text, amount, how far it has arrived, colour] */
function account(k,top,bal,rows,lit){var x=k==="client"?200:655,w=425,h=488-top;X.save();X.shadowColor="rgba(29,38,66,0.18)";X.shadowBlur=16;X.shadowOffsetY=4;blob(x,top,w,h,14,"#ffffff");X.restore();
  if(lit>0){X.save();X.globalAlpha*=lit;X.strokeStyle=K[k];X.lineWidth=7;rr(x-2,top-2,w+4,h+4,16);X.stroke();X.restore();}
  X.save();rr(x,top,w,h,14);X.clip();box(x,top,w,54,K[k]);X.restore();txt(k==="client"?"Client account":"Business account",x+24,top+28,BIG>1?36:28,600,"#1d2642","left");
  if(bal!=null)txt(bal,x+24,top+98,46,600,"#1d2642","left");
  rows.forEach(function(r,i){if(r[2]<=0)return;var y=top+158+i*52,nw;X.save();X.globalAlpha*=r[2];box(x+24,y-26,w-48,2,"#e4e8f1");X.font=fnt(600,BIG>1?33:26);nw=X.measureText(r[1]).width;fit(r[0],x+24,y,BIG>1?33:24,400,"#3a4664","left",w-60-nw);txt(r[1],x+w-24,y,BIG>1?33:26,600,r[3]||"#1d2642","right");X.restore();});}
function money(v){return "£"+Math.round(v).toString().replace(/\B(?=(\d{3})+$)/g,",");}
function arrow(x1,y1,x2,y2,k,bend,col){if(k<=0)return;X.save();X.strokeStyle=col||"#fff6de";X.lineWidth=8;X.lineCap="round";X.lineJoin="round";X.beginPath();var e;for(var i=0;i<=20;i++){e=bez([x1,y1],[(x1+x2)/2,Math.min(y1,y2)-bend],[x2,y2],i/20*k);if(i)X.lineTo(e.x,e.y);else X.moveTo(e.x,e.y);}X.stroke();
  if(k>0.9){var q=bez([x1,y1],[(x1+x2)/2,Math.min(y1,y2)-bend],[x2,y2],k-0.06);X.translate(e.x,e.y);X.rotate(Math.atan2(e.y-q.y,e.x-q.x));X.beginPath();X.moveTo(-18,-14);X.lineTo(0,0);X.lineTo(-18,14);X.stroke();}X.restore();}
function coat(x,y,s,col,dk){X.save();X.translate(x,y);X.scale(s,s);X.strokeStyle="#c9b48c";X.lineWidth=4;X.beginPath();X.arc(0,-12,8,PI,TAU+1.2);X.stroke();
  poly(col,[[-14,0],[14,0],[44,18],[56,150],[34,154],[36,196],[-36,196],[-34,154],[-56,150],[-44,18]]);poly(dk,[[0,18],[36,30],[36,196],[2,196]]);poly(dk,[[-14,0],[0,34],[-22,18]]);poly(col,[[14,0],[0,34],[24,18]]);X.fillStyle="#f3e6c8";[70,104,138].forEach(function(b){dot(-8,b,4);});X.restore();}
function ticket(x,y,s,rot){s*=BIG>1?1.2:1;X.save();X.translate(x,y);X.rotate(rot);X.scale(s,s);X.shadowColor="rgba(20,10,20,0.45)";X.shadowBlur=8;X.shadowOffsetY=3;blob(-46,-29,92,58,8,"#ffe09a");X.shadowColor="transparent";X.strokeStyle="#c08a2e";X.lineWidth=2.5;X.setLineDash([6,5]);rr(-40,-23,80,46,5);X.stroke();X.setLineDash([]);txt("42",0,2,36,700,"#1d2642");X.restore();}
function paintCloak(){X.fillStyle=gr(0,470,"#4f3b52","#392a40");X.fillRect(0,0,W,470);for(var i=0;i<17;i++)box(i*80,0,2,452,"rgba(255,255,255,0.05)");planks(470,"#8d6444","#61402a");box(0,452,W,20,"#d8c3a0");
  blob(420,34,300,72,8,"#5b3d28");blob(428,42,284,56,5,"#f0dcae");txt("Cloakroom",570,71,36,600,"#3a2a40");
  box(430,150,810,10,"#c9a35c");[[440,150],[1226,150]].forEach(function(p){box(p[0]-4,110,8,46,"#c9a35c");});
  [["#4a6580","#3b536c"],["#6d6f78","#585a64"],["#56745f","#455f4e"],null,null,["#8a6a4a","#72563a"],["#39466b","#2d3858"]].forEach(function(c,n){if(c)coat(492+n*114,172,1.05,c[0],c[1]);});
  glow(570,60,300,"255,222,160",0.22);glow(1080,60,300,"255,222,160",0.22);}
function paintCourt(){X.fillStyle=gr(0,430,"#8cc4e6","#eaf4f6");X.fillRect(0,0,W,430);X.fillStyle="#a9cba0";X.beginPath();X.ellipse(1010,440,480,90,0,0,TAU);X.fill();tree(820,430,1);tree(1010,424,0.8);tree(1225,430,1.15);
  X.fillStyle=gr(400,560,"#8cc06c","#659f51");X.fillRect(0,408,W,152);
  box(60,170,580,310,"#ddd3bf");for(var r=0;r<11;r++)box(60,196+r*26,580,2,"rgba(110,92,66,0.14)");poly("#cbbfa6",[[36,172],[350,56],[664,172]]);poly("#e6ddcb",[[92,160],[350,68],[608,160]]);box(36,170,628,16,"#f1eadb");box(60,186,580,44,"#d3c7af");txt("Court",350,209,34,600,"#3b3426");
  box(296,272,108,208,"#5a3a26");box(304,280,44,200,"#6f4a31");box(352,280,44,200,"#6f4a31");X.fillStyle="#d9b25a";dot(341,384,4);dot(359,384,4);
  [82,186,456,560].forEach(function(x){X.fillStyle=gr(230,480,"#f7f1e4","#e2d8c3");X.fillRect(x+8,240,42,232);box(x+36,240,14,232,"rgba(110,92,66,0.16)");box(x,230,58,14,"#f4eddd");box(x,466,58,14,"#e9dfca");});
  [0,1,2].forEach(function(n){box(40-n*16,480+n*16,620+n*32,16,["#e8dfcd","#d8cdb6","#c8bca3"][n]);});
  box(0,528,W,84,"#c7c0b4");box(0,528,W,6,"#e4ded2");X.strokeStyle="rgba(80,74,66,0.22)";X.lineWidth=2;for(var i=0;i<12;i++)seg(i*118,534,i*118-28,612);}
/* Leo beside a list of the main points. rows are [words, how far in, how far ticked], and cards is how far the flashcards have come up. */
function board(it,title,rows,cards,o){o=o||{};place("meeting",paintMeeting);person(200,{who:"leo",dir:1,s:1.65,y:604,t:it,seed:1,armF:o.arm==null?0.6:o.arm});nameTag(200,206,"Leo",1);
  txt(title,796,84,40,600,"#1d2642");rows.forEach(function(r,i){var n=rows.length,y=(n>4?142:152)+i*(n>4?48:n>3?58:72),k=eio(r[1]),d=cl(r[2]);if(k<=0)return;X.save();X.globalAlpha*=k;blob(420,y-(n>4?21:25),752,n>4?42:50,12,"#ffffff");X.fillStyle=d>0?"#2f8a5b":"#c3cce0";dot(452,y,17);
    if(d>0){X.strokeStyle="#fff";X.lineWidth=5;X.lineCap="round";X.lineJoin="round";X.beginPath();X.moveTo(444,y+1);X.lineTo(444+6*Math.min(1,d*2),y+1+6*Math.min(1,d*2));if(d>0.5)X.lineTo(450+12*(d*2-1),y+7-14*(d*2-1));X.stroke();}
    else txt(String(i+1),452,y+1,20,700,"#1d2642");fit(r[0],486,y+1,30*Math.min(BIG,1.15),500,"#1d2642","left",672);X.restore();});
  if(cards>0)[-1,1,0].forEach(function(d,i){X.save();X.translate(796+d*92*cards,L(700,506,eio(cards)));X.rotate(d*0.1*cards);X.shadowColor="rgba(20,28,50,0.4)";X.shadowBlur=16;X.shadowOffsetY=6;blob(-88,-62,176,124,14,"#ffffff");X.shadowColor="transparent";if(i===2){txt("?",0,4,64,700,"#2b3a67");}else rules(-56,-24,112,3,24);X.restore();});}
/* ---------- timing: every move is cued to a spoken word ---------- */
function bare(w){return w.toLowerCase().replace(/^[^a-z0-9£]+|[^a-z0-9]+$/g,"");}
/* Seconds into a recording when a word starts. n picks a later use of the same word. */
function said(name,text,word,n){var ws=text.split(/\s+/),i;for(i=0;i<ws.length;i++)if(bare(ws[i])===bare(word)&&!(n&&--n))return WORDS[name][i];throw new Error("No word "+word+" in "+name);}
/* For one clip: a(line, seconds or word) is a time; p(line, seconds or word, length) eases from 0 to 1 there. */
function cues(i,t){function a(k,s,n){var c=CAPS[i][k-1];return c[0]+(typeof s==="string"?said("c"+(i+1)+"-"+k,c[2],s,n)-0.1:s);}
  return {a:a,p:function(k,s,d,n){var b=a(k,s,n);return P(t,b,b+(d||0.5));}};}
/* Play a list of [start, draw] scenes, fading from one to the next. */
function scenes(t,list){var n=0;list.forEach(function(v,i){if(t>=v[0])n=i;});var f=lin(t,list[n][0],list[n][0]+0.35);
  X.save();X.beginPath();X.rect(0,0,W,LOW);X.clip();if(f<1&&n)list[n-1][1]();layer(n?eio(f):1,list[n][1]);X.restore();box(0,LOW,W,H-LOW,K.desk);}
function leoDesk(it,o){o=o||{};var h=person(640,{who:"leo",dir:o.dir||-1,s:1.6,y:570,t:it,seed:1,armF:o.f==null?0.7:o.f,armB:o.b==null?-0.7:o.b,face:o.face});desk(390,500);return h;}
/* the bill, waiting on Leo's desk. It stays in view because it decides the answer. */
function tray(k){if(k<=0)return;X.save();X.globalAlpha*=k;X.translate(800,424);paper(0,-46,96,86,null);txt("Bill",0,-66,26,700,"#1d2642");poly("#39476f",[[-76,-38],[76,-38],[68,2],[-68,2]]);fit("Not sent",0,-17,BIG>1?30:25,600,"#ffffff","center",128);X.restore();}
function visitor(it,who,arm,o){o=o||{};return person(o.x||225,{who:who,dir:o.dir||1,s:1.6,y:604,t:it,seed:o.seed||2,armF:arm,face:o.face});}
function label(x,y,s,k,a){if(a>0)tag(x,y,s,{bg:k==="no"?"#b8352f":K[k],fg:k==="no"?"#fff":"#1d2642",size:26,padX:32,a:a});}
/* money moving from one place to another along a curve */
function pay(from,to,k,s,amt,lift){var q=bez(from,[(from[0]+to[0])/2,Math.min(from[1],to[1])-(lift==null?90:lift)],to,k);cash(q.x,q.y,s,amt);}
function bill(x,y,s,title,amt){if(s<=0.01)return;X.save();X.translate(x,y);X.scale(s,s);X.rotate(-0.02);paper(0,0,150,190,null);txt(title,0,-62,30,700,"#1d2642");rules(-52,-34,104,3,18);if(amt){box(-52,28,104,2,"#d5cfc2");txt(amt,0,58,34,700,"#1d2642");}X.restore();}
function stamped(x,y,s,word,k,col){if(k<=0)return;X.save();X.translate(x,y);X.scale(s,s);stamp(0,0,word,col||"#b8352f",k,-0.2);X.restore();}
/* a sheet comparing two cases: what is drawn on it, and the verdict underneath */
function sheet(x,a,title,draw,k,verdict,v){if(a<=0)return;layer(a,function(){paper(x,322,480,392,null);txt(title,x,172,34,600,"#1d2642");draw(x,322);});label(x,466,verdict,k,v);}
/* A desk planner with a column for each day, so the student can see what came first.
   evs are [column, "bill" or "cash", amount, how far in, words underneath] */
function planner(days,evs){place("desktop",paintDesktop);var x=80,y=66,w=1010,h=486,c=w/days.length,xs=[];
  X.save();X.shadowColor="rgba(30,20,10,0.4)";X.shadowBlur=20;X.shadowOffsetY=8;blob(x,y,w,h,14,"#fdfbf5");X.restore();
  X.save();rr(x,y,w,h,14);X.clip();box(x,y,w,72,"#2b3a67");
  days.forEach(function(d,i){if(i%2===0)box(x+i*c,y+72,c,h-72,"#edf1f8");if(i)box(x+i*c-1,y+72,2,h-72,"#cdd6e6");fit(days.length>3&&BIG>1?d.slice(0,3):d,x+(i+0.5)*c,y+38,BIG>1?40:32,600,"#ffffff","center",c-14);});X.restore();
  evs.forEach(function(e){xs.push(x+(e[0]+0.5)*c);});
  if(evs[1]){var hw=Math.min(120,c/2-6);arrow(xs[0]+hw+4,306,xs[1]-hw-16,306,cl(evs[1][3]*1.4),0,"#2b3a67");}
  X.save();X.beginPath();X.rect(0,0,W,LOW);X.clip();
  evs.forEach(function(e,i){if(e[3]<=0)return;var ey=L(-170,306,e[3]);
    if(e[1]==="bill")bill(xs[i],ey,Math.min(1.45,c/172),"Bill",e[2]);else cash(xs[i],ey,Math.min(1.8,c/146),e[2]);
    if(e[4])tag(xs[i],498,e[4],{bg:"#2b3a67",fg:"#fff",size:c<250?23:26,padX:c<250?20:32,a:lin(e[3],0.9,1)});});X.restore();}
var WEEK=["Monday","Tuesday","Wednesday","Thursday","Friday"];
/* ---------- Theo at the accounts screen ---------- */
function paintMeeting(){X.fillStyle=gr(0,470,"#e6ebe8","#cfd8d3");X.fillRect(0,0,W,470);planks(470,"#a87850","#7d5334");box(0,452,W,20,"#f7f2e9");box(0,470,W,4,"rgba(60,40,25,0.25)");
  windowAt(48,60,250,290,"#9fcdeb","#e9f3f6",function(){for(var i=0;i<7;i++){var h=70+rnd(i+20)*120;box(40+i*42,350-h,38,h,i%2?"#9fb1c4":"#b4c2d0");}});
  poly("rgba(255,244,210,0.18)",[[70,612],[250,474],[430,474],[330,612]]);shade(796,404,420,16,0.3);blob(366,24,860,372,18,"#1a1f2c");blob(382,40,828,340,6,"#f3f5fa");}
/* Two small pictures used to compare cases: what came first, and whether an expert has been paid. */
function first(x,y,moneyFirst,amt){var m=moneyFirst?-110:110;cash(x+m,y,0.85,amt);bill(x-m,y,0.82,"Bill","");arrow(x-44,y,x+34,y,1,0,"#2b3a67");}
var INKY="#1d2642",GREY="#3a4664",ALERT="#b8352f",GOOD="#2f8a5b";
/* a tick or a cross, drawn as if by hand */
function mark(x,y,s,ok,k){if(k<=0)return;X.save();X.translate(x,y);X.scale(s,s);X.fillStyle=ok?GOOD:ALERT;dot(0,0,34*Math.min(1,k*1.6));X.strokeStyle="#fff";X.lineWidth=8;X.lineCap="round";X.lineJoin="round";X.globalAlpha*=cl(k*2-0.6);
  X.beginPath();if(ok){X.moveTo(-15,1);X.lineTo(-4,13);X.lineTo(16,-12);}else{X.moveTo(-12,-12);X.lineTo(12,12);X.moveTo(12,-12);X.lineTo(-12,12);}X.stroke();X.restore();}
/* an amount on its way to a page. s is its size; sub is the word above or below the amount. */
function chit(x,y,s,amt,sub,col,rot){if(s<=0.01)return;NEXTF=[x,y];X.save();X.translate(x,y);X.rotate(rot||0);X.scale(s,s);X.shadowColor="rgba(20,28,50,0.45)";X.shadowBlur=18;X.shadowOffsetY=6;blob(-125,-48,250,96,14,"#ffffff");X.shadowColor="transparent";X.strokeStyle=col||"#b9c4dc";X.lineWidth=4;rr(-125,-48,250,96,14);X.stroke();
  if(sub){txt(amt,0,-12,42,700,INKY);fit(sub,0,26,25*Math.min(BIG,1.2),400,GREY,"center",226);}else txt(amt,0,2,46,700,INKY);X.restore();}
/* Theo, with something on the screen behind him. */
function theoAt(it,draw,o){o=o||{};place("meeting",paintMeeting);draw();
  person(200,{who:"theo",dir:1,s:1.65,y:604,t:it,seed:6,armF:o.arm==null?0.5:o.arm,face:o.face,nod:o.nod});nameTag(200,206,"Theo, trainee",1);
  if(o.note)tag(796,428,o.note,{bg:"#fdfbf5",fg:INKY,size:28,padX:36});}
/* Shaking slightly, for a figure that can't be right. */
function wobble(s){return s>0&&s<0.6?Math.sin(s*42)*7*(1-s/0.6):0;}
/* ---------- drawn for this lesson ---------- */
function hop(a,b,k,lift){return bez(a,[(a[0]+b[0])/2,(a[1]+b[1])/2-(lift||0)*2],b,k);}
function panels(o){["client","firm"].forEach(function(k){if(o.only&&o.only!==k)return;var x=k==="client"?400:812,v=o[k]||["",""];blob(x,56,380,308,12,"#ffffff");X.save();rr(x,56,380,308,12);X.clip();box(x,56,380,60,K[k]);X.restore();
    if(o.lit===k){X.strokeStyle=K[k+"Dk"];X.lineWidth=7;rr(x,56,380,308,12);X.stroke();}fit(k==="client"?"Client account":"Business account",x+22,88,36,600,INKY,"left",340);txt(v[0],x+22,166,54,600,INKY,"left");fit(v[1],x+22,222,30,400,GREY,"left",340);});}
function letter(x,y,s,to,hot,rot){if(s<=0.01)return;X.save();X.translate(x,y);X.rotate(rot||0);X.scale(s,s);paper(0,0,200,250,null);txt("Dear "+to,-80,-88,25,600,INKY,"left");rules(-80,-58,160,3,20);if(hot>0){X.save();X.globalAlpha*=hot;blob(-88,10,176,44,5,"#ffe3b0");X.restore();}blob(-80,20,160,8,3,hot>0?"#b98a3c":"#d5cfc2");blob(-80,36,112,8,3,hot>0?"#b98a3c":"#d5cfc2");rules(-80,74,160,2,20);X.restore();}
function sign(x,y,w,k){if(k<=0)return;X.save();X.beginPath();X.rect(x-6,y-40,w*k+6,70);X.clip();X.strokeStyle="#2b3a67";X.lineWidth=4;X.lineCap="round";X.beginPath();X.moveTo(x,y);X.bezierCurveTo(x+w*0.15,y-44,x+w*0.24,y+24,x+w*0.36,y-10);X.bezierCurveTo(x+w*0.46,y-34,x+w*0.54,y+16,x+w*0.66,y-8);X.bezierCurveTo(x+w*0.76,y-24,x+w*0.86,y+6,x+w-6,y-10);X.stroke();X.restore();}
function week(x,y,w,h,now,o){o=o||{};var c=w/5;X.save();rr(x,y,w,h,10);X.clip();box(x,y,w,h,"#ffffff");box(x,y,w,46,"#2b3a67");WEEK.forEach(function(d,i){if(i%2===0)box(x+i*c,y+46,c,h-46,"#edf1f8");fit(d.slice(0,3),x+(i+0.5)*c,y+24,BIG>1?30:26,600,"#ffffff","center",c-10);});
    if(o.from>0){X.globalAlpha*=0.5;box(x+(now+0.5)*c,y+h-34,c*3*o.from,12,ALERT);}X.restore();
  if(o.today)fit("Today",x+(now+0.5)*c,y+46+(h-46)*0.42,26,600,INKY,"center",c*0.64);if(o.ring){X.strokeStyle=K.clientDk;X.lineWidth=6;X.beginPath();X.ellipse(x+(now+0.5)*c,y+46+(h-46)*0.42,c*0.42,Math.min(40,(h-46)*0.3),0,0,TAU*o.ring);X.stroke();}}
function envelope(x,y,s,rot){X.save();X.translate(x,y);X.rotate(rot||0);X.scale(s,s);X.shadowColor="rgba(30,20,10,0.35)";X.shadowBlur=12;X.shadowOffsetY=4;blob(-88,-54,176,108,6,"#fbf4e4");X.shadowColor="transparent";X.strokeStyle="#d9c7a3";X.lineWidth=4;X.beginPath();X.moveTo(-86,-50);X.lineTo(0,10);X.lineTo(86,-50);X.stroke();X.fillStyle="#fbf4e4";dot(0,8,25);X.lineWidth=3;X.beginPath();X.arc(0,8,25,0,TAU);X.stroke();txt("£",0,10,34,700,INKY);X.restore();NEXTF=[x,y];}
function paintHouse(){
  X.fillStyle=gr(0,420,"#7fbfe8","#e6f4f8");X.fillRect(0,0,W,420);
  X.fillStyle="#a5c9a0";X.beginPath();X.ellipse(260,430,460,110,0,0,TAU);X.fill();X.fillStyle="#8dba84";X.beginPath();X.ellipse(1000,440,520,120,0,0,TAU);X.fill();
  tree(90,424,1.15);tree(560,420,0.95);tree(1215,424,1.2);
  X.fillStyle=gr(400,560,"#86bd66","#5f9a4c");X.fillRect(0,404,W,160);
  poly("#cfc3ad",[[878,470],[952,470],[1010,566],[820,566]]);
  box(0,556,W,56,"#c4bfb6");box(0,556,W,7,"#e2ddd3");X.strokeStyle="rgba(80,74,66,0.25)";X.lineWidth=2;for(var i=0;i<12;i++)seg(i*118,563,i*118-22,612);
  /* the house */
  shade(915,474,270,18,0.35);box(1040,60,46,90,"#a35a40");box(1034,54,58,12,"#8a4933");
  box(720,196,390,276,"#bf7254");X.strokeStyle="rgba(255,235,220,0.28)";X.lineWidth=1.5;for(var r=0;r<23;r++){var y=196+r*12;seg(720,y,1110,y);for(var b=0;b<17;b++){var bx=720+b*24+(r%2)*12;if(bx<1110)seg(bx,y,bx,y+12);}}
  poly("#4f586b",[[690,200],[770,84],[1060,84],[1140,200]]);X.strokeStyle="rgba(255,255,255,0.10)";for(r=1;r<7;r++)seg(690+r*11.5,200-r*16.6,1140-r*11.5,200-r*16.6);box(690,196,450,9,"#f4efe6");
  function win(x,y){box(x-8,y-8,100,96,"#f7f3ea");X.fillStyle=gr(y,y+80,"#5f7f9b","#a9c6d8");X.fillRect(x,y,84,80);poly("#f3e6d2",[[x,y],[x+26,y],[x+14,y+80],[x,y+80]]);poly("#f3e6d2",[[x+84,y],[x+58,y],[x+70,y+80],[x+84,y+80]]);box(x+39,y,6,80,"#f7f3ea");box(x,y+36,84,5,"#f7f3ea");box(x-12,y+88,108,9,"#e6dfd2");}
  win(750,226);win(996,226);win(750,356);win(996,356);
  box(868,328,94,144,"#f7f3ea");box(878,340,74,132,"#24506f");box(888,352,24,44,"#1c4059");box(918,352,24,44,"#1c4059");box(888,408,24,52,"#1c4059");box(918,408,24,52,"#1c4059");X.fillStyle="#e2b953";dot(944,412,4);poly("#4f586b",[[852,330],[978,330],[958,300],[872,300]]);box(860,470,110,8,"#ddd5c6");
  [[722,142],[968,142]].forEach(function(h){for(var i=0;i<8;i++){X.fillStyle=i%2?"#4c8348":"#5a9554";dot(h[0]+i*20,462,18);}});
  /* sold sign */
  box(642,330,10,176,"#efe9dd");blob(566,326,160,74,4,"#fdfbf5");box(566,326,160,12,"#c0392f");txt("SOLD",646,370,38,700,"#c0392f");
}
function court(x,y,s,a){if(a<=0)return;X.save();X.globalAlpha*=a==null?1:cl(a);shade(x,y+2,128*s,12,0.35);X.translate(x,y);X.scale(s,s);box(-120,-16,240,16,"#c9c1b2");box(-108,-30,216,14,"#d9d2c5");box(-96,-128,192,98,"#efe9dd");
  for(var i=0;i<5;i++){var c=-84+i*42;box(c-9,-128,18,98,"#dcd4c6");box(c-9,-128,6,98,"#f8f4ea");}box(-14,-88,28,58,"#5b4334");box(-106,-144,212,18,"#d9d2c5");poly("#e6dfd2",[[-114,-144],[0,-196],[114,-144]]);poly("#cfc7b8",[[-84,-149],[0,-186],[84,-149]]);txt("Court",0,-162,24,700,"#5b5344");X.restore();}
/* A cell is some words, or [words, how far in, colour]. */
function cell(c,x,y,size,w,al,max){if(!c)return;var q=typeof c==="string"?[c]:c,a=q[1]==null?1:cl(q[1]);if(a<=0||!q[0])return;X.save();X.globalAlpha*=a;fit(q[0],x,y,size*BIG,w,q[2]||INKY,al,max);X.restore();}
/* A column heading that can turn over to show a second word. */
function heading(c,x,y,al,max){var k=Math.cos(PI*cl(c.k||0));X.save();X.translate(0,y);X.scale(1,Math.max(0.03,Math.abs(k)));cell([k<0?c.h2:c.h,c.a],x,0,24,600,al,max);X.restore();}
/* One page. cols are {h: heading, h2 and k: what it turns over to, w: width, text: true for words, a: how far in, lit: colour of the band behind it}.
   rows are {c: cells, a: how far in, shake: pixels}. It gives back the middle of any cell and the box of any column. */
function record(o){var hh=o.hh||60,ch=o.ch||50,rh=o.rh||62,n=o.lines||o.rows.length,h=hh+ch+n*rh+10,xs=[],x=o.x;
  o.cols.forEach(function(c){xs.push(x);x+=c.w;});
  X.save();X.shadowColor="rgba(20,28,50,0.35)";X.shadowBlur=16;X.shadowOffsetY=5;blob(o.x,o.y,o.w,h,10,"#fdfbf5");X.restore();
  X.save();rr(o.x,o.y,o.w,h,10);X.clip();box(o.x,o.y,o.w,hh,o.tint);box(o.x,o.y+hh,o.w,ch,"#e9edf6");
  o.cols.forEach(function(c,i){if(c.lit){X.save();X.globalAlpha*=c.lit[1];box(xs[i],o.y+hh,c.w,h-hh,c.lit[0]);X.restore();}
    if(i&&c.a!==0){X.save();X.globalAlpha*=c.a==null?1:c.a;box(xs[i]-1,o.y+hh,2,h-hh,"#d3dae8");X.restore();}
    heading(c,c.text?xs[i]+18:xs[i]+c.w-18,o.y+hh+ch/2+1,c.text?"left":"right",c.w-26);});
  for(var i=0;i<n;i++)box(o.x,o.y+hh+ch+(i+1)*rh,o.w,1.5,"#e3e7f0");
  o.rows.forEach(function(r,j){var y=o.y+hh+ch+(j+0.5)*rh+1;X.save();X.globalAlpha*=r.a==null?1:cl(r.a);
    r.c.forEach(function(c,i){var k=o.cols[i];cell(c,(k.text?xs[i]+18:xs[i]+k.w-18)+(i===r.c.length-1?r.shake||0:0),y,27,i===r.c.length-1&&!k.text&&!o.even?700:k.text?400:600,k.text?"left":"right",k.w-28);});X.restore();});
  X.restore();
  fit(o.title,o.x+20,o.y+hh/2+1,30*Math.min(BIG,1.2),600,INKY,"left",o.w-(o.right?300:40));
  if(o.right)cell(o.right,o.x+o.w-20,o.y+hh/2+1,24,600,"right",270);
  return {mid:function(i,j){return [xs[i]+o.cols[i].w/2,o.y+hh+ch+(j+0.5)*rh];},col:function(i){return [xs[i],o.y+hh,o.cols[i].w,h-hh];},h:h};}
/* The whole page, with both halves: client money on the left, the firm's own money on the right. last is the heading of the last column. open goes from 0 to 1 as the right half unfolds. */
var DUAL=[234,140,140,195,140,140,195];
function dual(o){var x0=48,y0=o.y||36,w=1184,hh=50,sh=46,ch=44,rh=o.rh||56,n=o.lines||o.rows.length,op=o.open==null?1:o.open,h=hh+sh+ch+n*rh+8,xs=[],x=x0,half=DUAL[0]+DUAL[1]+DUAL[2]+DUAL[3],heads=["What happened","Debit","Credit","What's left","Debit","Credit",o.last||"To come back"],show=o.names==null?1:o.names;
  DUAL.forEach(function(d){xs.push(x);x+=d;});
  function part(from,to){var px=xs[from],pw=(to<6?xs[to+1]:x0+w)-px;
    X.save();X.beginPath();X.rect(px-(from?0:20),y0-20,pw+(from?20:20),h+44);X.clip();X.shadowColor="rgba(20,28,50,0.35)";X.shadowBlur=16;X.shadowOffsetY=5;blob(from?px-30:px,y0,from?pw+30:pw+(op>0?30:0),h,10,"#fdfbf5");X.shadowColor="transparent";
    X.beginPath();X.rect(px,y0,pw,h);X.clip();rr(from?px-30:px,y0,from?pw+30:pw+(op>0?30:0),h,10);X.clip();
    box(px,y0,pw,hh,"#2b3a67");box(px,y0+hh,pw,sh,"#dfe5f2");box(px,y0+hh+sh,pw,ch,"#e9edf6");
    [["client",1,"Client side"],["firm",4,"Business side"]].forEach(function(s){if(s[1]<from||s[1]>to)return;var sx=xs[s[1]],sw=DUAL[1]+DUAL[2]+DUAL[3];X.save();X.globalAlpha*=show;box(sx,y0+hh,sw,sh,K[s[0]]);X.restore();
      if(o.lit&&o.lit[0]===s[0]&&o.lit[1]>0){X.save();X.globalAlpha*=o.lit[1]*0.24;box(sx,y0+hh+sh,sw,h,K[s[0]]);X.restore();}
      cell([s[2],show],sx+sw/2,y0+hh+sh/2+1,26,600,"center",sw-20);});
    if(o.col&&o.col[0]>=from&&o.col[0]<=to){X.save();X.globalAlpha*=0.4*o.col[1];box(xs[o.col[0]],y0+hh+sh,DUAL[o.col[0]],h,K[o.col[0]>3?"firm":"client"]);X.restore();}
    for(var i=from;i<=to;i++){if(i)box(xs[i]-1,y0+hh+(i===1||i===4?0:sh),i===4?4:2,h,i===4?"#9aa8c4":"#d3dae8");
      cell(heads[i],i?xs[i]+DUAL[i]-12:xs[i]+16,y0+hh+sh+ch/2+1,i?23:22,600,i?"right":"left",DUAL[i]-20);}
    for(var j=0;j<n;j++)box(px,y0+hh+sh+ch+(j+1)*rh,pw,1.5,"#e3e7f0");
    o.rows.forEach(function(r,j){var y=y0+hh+sh+ch+(j+0.5)*rh+1;X.save();X.globalAlpha*=r.a==null?1:cl(r.a);
      for(var i=from;i<=to;i++)cell(r.c[i],i?xs[i]+DUAL[i]-12+(i%3===0?r.shake||0:0):xs[i]+16,y,26,i%3===0&&i?700:i?600:400,i?"right":"left",DUAL[i]-(i?20:28));X.restore();});
    if(!from)fit(o.title,x0+18,y0+hh/2+1,29*Math.min(BIG,1.2),600,"#ffffff","left",600);
    X.restore();}
  X.save();X.translate((1-op)*(w-half)/2,0);part(0,3);
  if(op>0){X.save();X.translate(xs[4],0);X.scale(op,1);X.translate(-xs[4],0);part(4,6);if(op<1){X.save();X.globalAlpha*=0.35*(1-op);box(xs[4],y0,w-half,h,"#1d2642");X.restore();}X.restore();}
  X.restore();
  return {mid:function(i,j){return [xs[i]+DUAL[i]/2,y0+hh+sh+ch+(j+0.5)*rh];},col:function(i){return [xs[i],y0+hh+sh,DUAL[i],h-hh-sh];}};}
/* ---------- the room where the pages are shown ---------- */
/* The page is on the big screen. The people underneath act out what is being written down. */
function paintWall(){X.fillStyle=gr(0,540,"#e6ebe8","#cfd8d3");X.fillRect(0,0,W,540);planks(536,"#a87850","#7d5334");box(0,522,W,14,"#f7f2e9");box(0,536,W,4,"rgba(60,40,25,0.25)");
  shade(640,386,620,14,0.3);blob(24,14,1232,364,18,"#1a1f2c");blob(36,26,1208,340,8,"#dfe5f2");}
function wall(){place("wall",paintWall);}
function stand(it,who,x,o){o=o||{};var h=person(x,{who:who,dir:o.dir||1,s:0.82,y:604,t:it,seed:o.seed||x*0.01,armF:o.f,armB:o.b,face:o.face,nod:o.nod,walk:o.walk,a:o.a});if(o.name)nameTag(x,403,o.name,o.nameA==null?1:o.nameA);return h;}
/* the two bank accounts, on a sideboard */
var BANKAT={client:[700,500],firm:[1060,500]};
function banks(lit,has){has=has||{};var one=has.only,x0=one?880:520;shade(x0+(1240-x0)/2,606,(1240-x0)*0.54,14,0.4);blob(x0,556,1240-x0,48,6,"#7a5033");box(x0+6,560,1228-x0,5,"rgba(255,255,255,0.18)");
  ["client","firm"].forEach(function(k){if(one&&k!==one)return;var x=BANKAT[k][0]-160;box(x+140,544,40,14,"#1a1f2c");blob(x,396,320,152,12,"#1a1f2c");blob(x+8,404,304,136,6,"#f3f5fa");box(x+8,404,304,46,K[k]);
    if(lit===k){X.strokeStyle=K[k+"Dk"];X.lineWidth=6;rr(x-1,395,322,154,13);X.stroke();}
    fit(k==="client"?"Client account":"Business account",x+160,428,28*BIG,600,INKY,"center",290);if(has[k])cash(BANKAT[k][0]-72,BANKAT[k][1]-4,0.95,has[k]);});}
function sheetBox(x,w,title,tint,hot){X.save();X.shadowColor="rgba(20,28,50,0.35)";X.shadowBlur=14;X.shadowOffsetY=4;blob(x,44,w,300,10,"#fdfbf5");X.restore();X.save();rr(x,44,w,300,10);X.clip();box(x,44,w,60,tint);X.restore();
  if(hot>0){X.save();X.globalAlpha*=hot;X.strokeStyle=tint===K.bank?K.bankDk:K.clientDk;X.lineWidth=7;rr(x-2,42,w+4,304,12);X.stroke();X.restore();}fit(title,x+w/2,75,29*Math.min(BIG,1.2),600,INKY,"center",w-24);}
/* Two records next to each other, each with a debit and a credit column. where is "wood" or "wall" or "theo". */
function two(o){var s=o.small,w=s?396:570,y=o.y||(s?56:44),out=[];
  [o.l,o.r].forEach(function(r,i){if(!r||r.a<=0){out.push(null);return;}var x=s?(i?806:390):(i?662:48),cw=s?198:165,cs=r.c||[{},{}];X.save();X.globalAlpha*=r.a==null?1:cl(r.a);
    var cols=(s?[]:[{h:r.what||"What happened",w:w-2*cw,text:true}]).concat([{h:r.h?r.h[0]:"Debit",h2:"Debit",k:cs[0].k,w:cw,lit:cs[0].lit},{h:r.h?r.h[1]:"Credit",h2:"Credit",k:cs[1].k,w:cw,lit:cs[1].lit}]);
    out.push(record({x:x,y:y,w:w,title:r.t,tint:r.tint,cols:cols,rows:r.rows.map(function(q){return {a:q.a,c:s?q.c.slice(1):q.c};}),lines:o.lines,rh:o.rh,hh:s?56:60,even:true}));X.restore();});return out;}
/* ---------- used by the ledger lesson and the bills lesson ---------- */
function paintBoards(){X.fillStyle=gr(0,LOW,"#a06d45","#7d5031");X.fillRect(0,0,W,LOW);X.lineWidth=2;for(var i=0;i<46;i++){X.strokeStyle="rgba(60,32,14,"+(0.08+rnd(i)*0.14)+")";var y=i*14+rnd(i*3)*10;X.beginPath();X.moveTo(0,y);X.bezierCurveTo(400,y+rnd(i+50)*26-13,800,y+rnd(i+90)*26-13,W,y+rnd(i+7)*12);X.stroke();}glow(300,40,620,"255,232,180",0.28);}
/* brass scales on Leo's desk. l and r are [words, amount, how far in]; the beam tips towards the heavier side. */
function scales(l,r){var tip=0.13*(r[2]-l[2]),bx=640,by=128;shade(640,424,150,12,0.4);blob(560,402,160,24,8,"#a97f33");blob(576,390,128,16,6,"#c9a35c");box(632,140,16,254,"#c9a35c");box(632,140,5,254,"#e6c988");
  X.save();X.translate(bx,by);X.rotate(tip);blob(-300,-8,600,16,8,"#c9a35c");blob(-300,-8,600,6,3,"#e6c988");X.restore();X.fillStyle="#a97f33";dot(bx,by,17);X.fillStyle="#e6c988";dot(bx-3,by-3,8);
  [[-1,l],[1,r]].forEach(function(q){var ex=bx+q[0]*290*Math.cos(tip),ey=by+q[0]*290*Math.sin(tip),py=ey+196;X.strokeStyle="#8a6a30";X.lineWidth=3;seg(ex,ey,ex-110,py);seg(ex,ey,ex+110,py);X.fillStyle="#c9a35c";X.beginPath();X.ellipse(ex,py,128,18,0,0,PI);X.fill();X.fillStyle="#e6c988";X.beginPath();X.ellipse(ex,py,128,8,0,0,TAU);X.fill();
    var k=q[1][2];if(k>0){X.save();X.globalAlpha*=cl(k*3);chit(ex,py-46-(1-k)*120,0.86,q[1][1],q[1][0],null);X.restore();}});}
/* ---------- the pages used in this lesson ---------- */
var MONEYCOLS=function(o){o=o||{};return [{h:"Date",w:182,text:true,a:o.date},{h:"What happened",w:392,text:true,a:o.what},{h:"Money out",h2:o.short?"Debit":"Debit (DR)",k:o.d,w:200,a:o.out,lit:o.litD},{h:"Money in",h2:o.short?"Credit":"Credit (CR)",k:o.c,w:200,a:o.in_,lit:o.litC},{h:"What's left",w:210,a:o.left,lit:o.litL}];};
