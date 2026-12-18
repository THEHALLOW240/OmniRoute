'use strict';
/* PIXEL SHIFT: DRAG RACING — complete game */
const $=id=>document.getElementById(id);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), lerp=(a,b,t)=>a+(b-a)*t;
const fmt$=n=>'$ '+Math.round(n).toLocaleString('en-US');

/* ============ DATA ============ */
const PAINTS=['#e11','#f60','#fa0','#ff0','#0a5','#0af','#36c','#a0f','#fff','#111','#888','#f0a'];
const WHEELS=['Black 5-Spoke','Silver Mesh','Bronze Deep','White Rally','Chrome Split'];
const CARS=[
 {id:0,name:'BAVARIA M3 CLASSIC',sub:'E46-style RWD coupe',price:0,body:'coupe',style:'bmw',hp:333,acc:6.2,top:240,trac:6,wt:1495,gear:7,launch:6,col:'#dfe6f2',gears:[3.8,2.25,1.55,1.19,1.0,0.82],redline:7000},
 {id:1,name:'BAVARIA M4 STREET',sub:'F82-style performance coupe',price:18000,body:'coupe',style:'bmw',hp:425,acc:7.0,top:280,trac:7,wt:1565,gear:8,launch:7,col:'#0af',gears:[4.2,2.7,1.9,1.45,1.14,1.0,0.84],redline:7300},
 {id:2,name:'BAVARIA M3 NEO',sub:'G80-style sports sedan',price:32000,body:'sedan',style:'bmw',hp:510,acc:7.8,top:290,trac:8,wt:1775,gear:9,launch:8,col:'#111',gears:[4.0,2.4,1.65,1.25,1.05,0.86],redline:7200},
 {id:3,name:'INGOLSTADT RS COMPACT',sub:'RS3-style hot hatch',price:24000,body:'hatch',style:'audi',hp:400,acc:7.4,top:250,trac:9,wt:1440,gear:8,launch:9,col:'#e11',gears:[3.5,2.4,1.75,1.3,1.0,0.8,0.67],redline:7000},
 {id:4,name:'INGOLSTADT RS GRAND',sub:'RS7-style grand sedan',price:45000,body:'sedan',style:'audi',hp:600,acc:8.2,top:305,trac:9,wt:1995,gear:9,launch:8,col:'#888',gears:[4.4,2.8,1.9,1.44,1.13,1.0,0.83],redline:6800},
 {id:5,name:'STUTTGART C63',sub:'AMG C63-style luxury coupe',price:38000,body:'coupe',style:'merc',hp:510,acc:7.6,top:290,trac:7,wt:1765,gear:8,launch:7,col:'#fff',gears:[4.4,2.7,1.8,1.35,1.05,0.87,0.72],redline:7200},
 {id:6,name:'STUTTGART E PERFORMANCE',sub:'AMG E63-style executive',price:58000,body:'sedan',style:'merc',hp:612,acc:8.4,top:300,trac:9,wt:1985,gear:9,launch:9,col:'#36c',gears:[4.4,2.7,1.8,1.35,1.05,0.87,0.72],redline:7000},
 {id:7,name:'SHINOBI GT-R',sub:'R35-style AWD supercar',price:75000,body:'super',style:'nissan',hp:565,acc:8.8,top:315,trac:10,wt:1765,gear:9,launch:10,col:'#f0a',gears:[3.83,2.36,1.69,1.31,1.0,0.8],redline:7000},
 {id:8,name:'APEX SUPRA',sub:'A90-style turbo coupe',price:52000,body:'super',style:'toyota',hp:387,acc:7.2,top:260,trac:8,wt:1540,gear:8,launch:8,col:'#fa0',gears:[3.8,2.25,1.6,1.2,1.0,0.78],redline:7400},
 {id:9,name:'LIBERTY V8',sub:'Mustang-style muscle car',price:28000,body:'muscle',style:'ford',hp:460,acc:7.0,top:250,trac:6,wt:1705,gear:7,launch:6,col:'#f60',gears:[3.66,2.43,1.69,1.34,1.0,0.79],redline:6800}];
const UPGS=[
 {k:'engine',n:'ENGINE',d:'+Power & acceleration',base:1200},
 {k:'turbo',n:'TURBO',d:'+Acceleration & top speed',base:1600},
 {k:'tyres',n:'TYRES',d:'+Launch traction, less wheelspin',base:900},
 {k:'gearbox',n:'GEARBOX',d:'+Faster, stronger shifts',base:1100},
 {k:'nos',n:'NOS SYSTEM',d:'+Nitrous capacity & boost',base:2000}];
const MAXUP=5;
const STAGES=[
 {n:'STAGE 1: BEGINNER STREET RACING',evs:[{opp:0,diff:0,dist:201,rew:1500,track:0},{opp:3,diff:0,dist:201,rew:2000,track:0},{opp:1,diff:0,dist:402,rew:2800,track:0}]},
 {n:'STAGE 2: CITY DRAG CHALLENGE',evs:[{opp:9,diff:1,dist:201,rew:3500,track:0},{opp:5,diff:1,dist:402,rew:4500,track:0},{opp:2,diff:1,dist:402,rew:5500,track:1}]},
 {n:'STAGE 3: PERFORMANCE CUP',evs:[{opp:8,diff:1,dist:402,rew:7000,track:1},{opp:4,diff:1,dist:402,rew:8500,track:0},{opp:6,diff:2,dist:402,rew:10000,track:0}]},
 {n:'STAGE 4: ELITE DRAG CHAMPIONSHIP',evs:[{opp:1,diff:2,dist:402,rew:12000,track:1},{opp:7,diff:2,dist:402,rew:15000,track:0},{opp:2,diff:2,dist:402,rew:18000,track:1}]},
 {n:'STAGE 5: LEGENDARY DRAG SERIES',evs:[{opp:6,diff:2,dist:402,rew:22000,track:0},{opp:7,diff:2,dist:402,rew:28000,track:1},{opp:4,diff:2,dist:402,rew:35000,track:0}]}];

/* ============ SAVE ============ */
const DEF=()=>({cash:5000,owned:[0],sel:0,custom:{},upg:{},career:{},pb:{},settings:{music:60,sfx:80,auto:false,shake:true,fx:true}});
let S; try{S=JSON.parse(localStorage.getItem('pixelshift_v1'))||DEF();}catch(e){S=DEF();}
if(!S.cash&&S.cash!==0)S=DEF(); S.settings=Object.assign(DEF().settings,S.settings||{});
function save(){try{localStorage.setItem('pixelshift_v1',JSON.stringify(S));}catch(e){}}
function cust(id){if(!S.custom[id])S.custom[id]={paint:CARS[id].col,wheel:0,spoiler:false};return S.custom[id];}
function upg(id){if(!S.upg[id])S.upg[id]={engine:0,turbo:0,tyres:0,gearbox:0,nos:0};return S.upg[id];}
function eff(id){const c=CARS[id],u=upg(id);
 return{hp:c.hp*(1+u.engine*.06+u.turbo*.05),acc:c.acc*(1+u.engine*.05+u.turbo*.06+u.gearbox*.03),
  top:c.top*(1+u.turbo*.02),trac:clamp(c.trac+u.tyres*.7,0,12),launch:c.launch+u.tyres*.6,
  gear:c.gear+u.gearbox*.3,nosCap:u.nos>0?40+u.nos*22:0,nosPow:u.nos>0?1+u.nos*.12:0,
  gears:c.gears.slice(),redline:c.redline,style:c.style,body:c.body,idle:900};}

/* ============ AUDIO (WebAudio synth) ============ */
let AC=null,engOsc=null,engOsc2=null,engGain=null,engFilter=null,musTimer=null;
function ac(){if(!AC){AC=new (window.AudioContext||window.webkitAudioContext)();}if(AC.state==='suspended')AC.resume();return AC;}
function beep(f,d,type='square',v=.15){if(!S.settings.sfx)return;try{const a=ac(),o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.value=f;g.gain.value=v*(S.settings.sfx/100);o.connect(g);g.connect(a.destination);o.start();g.gain.exponentialRampToValueAtTime(.001,a.currentTime+d);o.stop(a.currentTime+d);}catch(e){}}
function engineStart(){
 try{const a=ac();if(engOsc)return;
  engOsc=a.createOscillator();engOsc.type='sawtooth';engOsc.frequency.value=60;
  engOsc2=a.createOscillator();engOsc2.type='square';engOsc2.frequency.value=122;
  engGain=a.createGain();engGain.gain.value=.05*(S.settings.sfx/100);
  engFilter=a.createBiquadFilter();engFilter.type='lowpass';engFilter.frequency.value=700;engFilter.Q.value=1.1;
  engOsc.connect(engFilter);engOsc2.connect(engFilter);engFilter.connect(engGain);engGain.connect(a.destination);
  engOsc.start();engOsc2.start();
 }catch(e){}
}
/* single source of truth: rpm + redline drive pitch, filter and gain (NOS raises intensity) */
function engineSet(rpm,red,nos){
 if(!engOsc)return;
 const x=clamp(rpm/(red||7000),0,1.25);
 const base=46+x*132;
 try{
  engOsc.frequency.value=base;
  engOsc2.frequency.value=base*2.02;
  engFilter.frequency.value=420+x*2600;
  engGain.gain.value=(.042+x*.016+(nos?.03:0))*(S.settings.sfx/100);
 }catch(e){}
}
function engineStop(){
 if(engOsc){try{engOsc.stop();}catch(e){}engOsc=null;}
 if(engOsc2){try{engOsc2.stop();}catch(e){}engOsc2=null;}
 engGain=null;engFilter=null;
}
function musicStart(){if(musTimer||!S.settings.music)return;const notes=[110,110,131,98,110,110,165,147];let i=0;musTimer=setInterval(()=>{if(S.settings.music>0)beep(notes[i++%notes.length],.22,'triangle',.05*(S.settings.music/100));},240);}
function musicStop(){clearInterval(musTimer);musTimer=null;}
document.addEventListener('pointerdown',()=>{ac();musicStart();},{once:true});

/* ============ VEHICLE SPRITES — detailed 16-bit pixel art ============ */
function shade(hex,f){const n=parseInt(hex.slice(1),16);let r=(n>>16)&255,g=(n>>8)&255,b=n&255;r=clamp(Math.round(r*f),0,255);g=clamp(Math.round(g*f),0,255);b=clamp(Math.round(b*f),0,255);return`rgb(${r},${g},${b})`;}
function poly(c,pts){c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)c.lineTo(pts[i][0],pts[i][1]);c.closePath();c.fill();}
/* per-body silhouette profiles: [length, beltY, roofY, cabF, roofF, roofR, cabR] */
const PROFILES={
 coupe:{L:158,belt:27,roof:9,cabF:44,roofF:63,roofR:112,cabR:136,doors:1},
 sedan:{L:166,belt:27,roof:7,cabF:40,roofF:60,roofR:130,cabR:152,doors:2},
 hatch:{L:150,belt:27,roof:8,cabF:34,roofF:52,roofR:122,cabR:146,doors:2},
 muscle:{L:162,belt:26,roof:10,cabF:56,roofF:74,roofR:116,cabR:134,doors:1},
 super:{L:158,belt:29,roof:13,cabF:52,roofF:70,roofR:106,cabR:126,doors:1}};
function drawWheel(c,x,y,rot,wIdx){
 const wc=['#17171a','#c9ced6','#b0824a','#ececec','#dfe6ee'][wIdx]||'#17171a';
 c.fillStyle='#0c0c0e';c.beginPath();c.arc(x,y,11.5,0,7);c.fill(); // tyre
 c.fillStyle='#26262b';c.beginPath();c.arc(x,y,9,0,7);c.fill();    // sidewall
 c.fillStyle='#3c3c44';                                              // tread blocks (rotate)
 for(let i=0;i<8;i++){const a=rot+i*.785;c.fillRect(x+Math.cos(a)*10.2-1.2,y+Math.sin(a)*10.2-1.2,2.4,2.4);}
 c.strokeStyle='#d33';c.lineWidth=2.4;c.beginPath();c.arc(x,y,6.4,-2.7,-1.1);c.stroke(); // caliper
 c.fillStyle=wc;c.beginPath();c.arc(x,y,7,0,7);c.fill();            // rim
 c.strokeStyle=shade(wc,.68);c.lineWidth=1.6;
 for(let i=0;i<5;i++){const a=rot+i*1.257;                          // rotating spokes
  c.beginPath();c.moveTo(x+Math.cos(a)*1.7,y+Math.sin(a)*1.7);c.lineTo(x+Math.cos(a)*6.2,y+Math.sin(a)*6.2);c.stroke();}
 c.fillStyle='#e8e8ec';c.beginPath();c.arc(x,y,2,0,7);c.fill();     // hub
}
function drawNose(c,st,L2,belt){
 if(st==='bmw'){ // twin kidney grilles
  c.fillStyle='#0e0e14';c.fillRect(L2-18,31,7.5,9);c.fillRect(L2-9.5,31,7.5,9);
  c.strokeStyle='#cfd4dd';c.lineWidth=1;c.strokeRect(L2-18.5,30.5,8.5,10);c.strokeRect(L2-10,30.5,8.5,10);
  c.fillStyle='#3c4250';c.fillRect(L2-16,32,1,7);c.fillRect(L2-14,32,1,7);c.fillRect(L2-7.5,32,1,7);c.fillRect(L2-5.5,32,1,7);
  c.fillStyle='#ffe98a';c.fillRect(L2-25,30,8,6);                   // twin-round headlight wrap
  c.fillStyle='#fffbe0';c.beginPath();c.arc(L2-21,33,2.1,0,7);c.fill();c.beginPath();c.arc(L2-18,33,1.6,0,7);c.fill();
  c.fillStyle='#101016';c.fillRect(L2-21,43,19,4);                  // lower intake
 }else if(st==='audi'){                                             // single-frame grille
  c.fillStyle='#0d0d13';poly(c,[[L2-20,30],[L2-1,32],[L2-1,42],[L2-20,40]]);
  c.fillStyle='#4a505e';for(let i=0;i<3;i++)c.fillRect(L2-19,32+i*3.1,17,1.3);
  c.fillStyle='#fff6d8';c.fillRect(L2-26,29,10,4);                  // slim headlight
  c.fillStyle='#9fd8ff';c.fillRect(L2-26,34,10,1.6);                // LED strip
  c.fillStyle='#101016';c.fillRect(L2-22,43,15,4.5);
 }else if(st==='merc'){                                             // slat grille + chrome
  c.fillStyle='#111117';c.fillRect(L2-17,31,16,8.5);
  c.fillStyle='#dfe3ea';for(let i=0;i<3;i++)c.fillRect(L2-16,32+i*2.7,14,1.4);
  c.strokeStyle='#e8ebf0';c.lineWidth=1;c.strokeRect(L2-17.5,30.5,17,9.5);
  c.fillStyle='#0e0e14';c.fillRect(L2-25,29,9,7.5);                 // headlight housing
  c.fillStyle='#fff3c8';c.fillRect(L2-24,30.5,7,4);
  c.fillStyle='#cfd4dd';c.fillRect(L2-25,37,8,1.2);                 // chrome trim
  c.fillStyle='#101016';c.fillRect(L2-21,43,19,4);
  c.fillStyle='#dfe3ea';c.fillRect(L2-26,46.5,26,1.6);              // chrome lip
 }else if(st==='nissan'){                                           // intercooler + round lamps
  c.fillStyle='#0d0d12';c.fillRect(L2-23,38,22,8);
  c.fillStyle='#565c6a';c.fillRect(L2-21,40,18,4.5);
  c.fillStyle='#3a3f4a';for(let i=0;i<5;i++)c.fillRect(L2-19+i*3.5,40.5,1,3.5);
  c.fillStyle='#0e0e14';c.fillRect(L2-25,28,11,8);
  c.fillStyle='#ffe98a';c.beginPath();c.arc(L2-21,32,3,0,7);c.fill();c.beginPath();c.arc(L2-15,32,2.3,0,7);c.fill();
 }else if(st==='toyota'){                                           // angular slit grille
  c.fillStyle='#0e0e14';poly(c,[[L2-21,31],[L2-2,33],[L2-2,37.5],[L2-21,35.5]]);
  c.fillStyle='#fff2c8';c.fillRect(L2-25,29,10,4.5);
  c.fillStyle='#ffd76a';c.fillRect(L2-25,33.5,6,2);
  c.fillStyle='#101016';c.fillRect(L2-21,41,19,5.5);
 }else{                                                             // ford: thin grille + tri-bar lamps
  c.fillStyle='#0e0e14';c.fillRect(L2-19,31,18,4.5);
  c.fillStyle='#3c4250';c.fillRect(L2-18,32.4,16,1.2);
  c.fillStyle='#0e0e14';c.fillRect(L2-25,29,10,7.5);
  c.fillStyle='#ffe98a';c.fillRect(L2-24,30.5,2.2,5);c.fillRect(L2-21,30.5,2.2,5);c.fillRect(L2-18,30.5,2.2,5);
  c.fillStyle='#101016';c.fillRect(L2-23,42,21,5);
 }}
function drawTail(c,st,L2,spoiler,car){
 if(st==='bmw'){
  c.fillStyle='#0e0e14';c.fillRect(1,28.5,13,8);
  c.fillStyle='#e33';c.fillRect(2,29.5,11,3.5);c.fillRect(2,33,5,3); // L-shape
 }else if(st==='audi'){
  c.fillStyle='#0e0e14';c.fillRect(0,29,16,5.5);
  c.fillStyle='#ff4444';c.fillRect(1,30.3,14,2.8);                   // full-width bar
  c.fillStyle='#8a1414';c.fillRect(1,33.4,14,1);
 }else if(st==='merc'){
  c.fillStyle='#0e0e14';c.fillRect(1,28.5,13,7.5);
  c.fillStyle='#f66';c.fillRect(2,29.5,11,4.8);
  c.strokeStyle='#e8ebf0';c.lineWidth=1;c.strokeRect(1.5,29,12,6.5);
 }else if(st==='nissan'){
  c.fillStyle='#0e0e14';c.fillRect(0,28,15,8.5);
  c.fillStyle='#ff3333';c.beginPath();c.arc(4.5,32,3,0,7);c.fill();c.beginPath();c.arc(11.5,32,3,0,7);c.fill(); // round lamps
  c.fillStyle='#ff8888';c.beginPath();c.arc(4.5,32,1.2,0,7);c.fill();c.beginPath();c.arc(11.5,32,1.2,0,7);c.fill();
 }else if(st==='toyota'){
  c.fillStyle='#0e0e14';c.fillRect(1,28.5,12,7);
  c.fillStyle='#f43';c.fillRect(2,29.5,10,4);
  c.fillStyle='#a22';c.fillRect(2,34,10,1.6);
 }else{
  c.fillStyle='#0e0e14';c.fillRect(1,28,14,8.5);
  c.fillStyle='#f22';c.fillRect(2.5,29,2.6,6.5);c.fillRect(6.5,29,2.6,6.5);c.fillRect(10.5,29,2.6,6.5); // tri-bar
 }
 // exhaust outlets
 c.fillStyle='#cfd4dd';
 if(st==='merc'){c.fillRect(3,43,4.5,3.5);c.fillRect(9.5,43,4.5,3.5);}
 else if(st==='nissan'){c.beginPath();c.arc(8,44,3,0,7);c.fill();}
 else if(st==='toyota'){c.beginPath();c.arc(9,44,2.3,0,7);c.fill();}
 else{c.beginPath();c.arc(6,44,2.3,0,7);c.fill();c.beginPath();c.arc(12.5,44,2.3,0,7);c.fill();}
 c.fillStyle='#111';
 if(st==='merc'){c.fillRect(4,44,2.5,1.6);c.fillRect(10.5,44,2.5,1.6);}
 else if(st==='nissan'){c.beginPath();c.arc(8,44,1.4,0,7);c.fill();}
 else if(st==='toyota'){c.beginPath();c.arc(9,44,1.1,0,7);c.fill();}
 else{c.beginPath();c.arc(6,44,1.1,0,7);c.fill();c.beginPath();c.arc(12.5,44,1.1,0,7);c.fill();}
 // diffuser fins
 c.fillStyle='#2c2f38';for(let i=0;i<4;i++)c.fillRect(3+i*4.5,47,2,4);
 // spoiler / wing
 if(spoiler||(st==='nissan'&&car.body==='super')){
  c.fillStyle='#14141a';c.fillRect(-1,16.5,32,3.5);
  c.fillStyle='#2a2d36';c.fillRect(-1,16.5,32,1);
  c.fillStyle='#14141a';c.fillRect(5,20,3,6);c.fillRect(23,20,3,6);
 }else if(st==='toyota'){c.fillStyle=shade('#000000',1);c.fillRect(2,24,20,3);c.fillStyle='#222';c.fillRect(2,24,20,1);}
}
/* main side-profile sprite (car faces right), anim: {rot,squat,vib} */
function drawCarSideLocal(c,car,paint,wheel,spoiler,anim,dx){
 const P=PROFILES[car.body]||PROFILES.coupe,L=P.L,st=car.style;
 const D=shade(paint,.72),L2=shade(paint,1.28),DK=shade(paint,.48);
 const gy=56,belt=P.belt,roof=P.roof;
 const sq=(anim&&anim.squat)||0,vib=(anim&&anim.vib)||0,rot=(anim&&anim.rot)||0;
 c.fillStyle='rgba(0,0,0,.45)';c.fillRect(dx+7,gy-1,L-14,4);        // shadow
 // ---- body group (moves with suspension)
 c.save();c.translate(dx,sq+vib);
 c.fillStyle=paint;c.fillRect(3,belt,L-6,49-belt);                   // main body
 c.fillStyle=D;c.fillRect(3,45,L-6,4);                               // lower shade
 c.fillStyle=L2;c.fillRect(4,belt,L-8,1.8);                          // top highlight (reflection)
 c.fillStyle=DK;c.fillRect(16,46,L-32,3.5);                          // side skirt
 c.fillStyle=D;c.fillRect(12,36.5,L-26,1.4);                         // character line
 c.fillStyle=L2;c.fillRect(20,31.5,L*0.55,1.8);                      // pixel reflection band
 // wheel arch cutouts
 c.fillStyle=DK;c.beginPath();c.arc(34,46,13.5,Math.PI,2*Math.PI);c.fill();
 c.beginPath();c.arc(L-36,46,13.5,Math.PI,2*Math.PI);c.fill();
 // cabin + glass
 c.fillStyle=paint;poly(c,[[P.cabF,belt+1],[P.roofF,roof],[P.roofR,roof],[P.cabR,belt+1]]);
 c.fillStyle='#9fd8ff';poly(c,[[P.cabF+7,belt-1.5],[P.roofF+5,roof+3],[P.roofR-5,roof+3],[P.cabR-7,belt-1.5]]);
 c.fillStyle='#cfeaff';c.fillRect(P.roofF+5,roof+3,P.roofR-P.roofF-10,2); // glass top light
 const bx=P.cabF+(P.cabR-P.cabF)*0.47;                               // B-pillar
 c.fillStyle='#14181f';c.fillRect(bx,roof+2,3,belt-roof-3.5);
 c.fillStyle='#14181f';c.fillRect(P.cabF+1,belt-3,4,4);              // A-pillar base
 // mirror
 c.fillStyle=paint;c.fillRect(P.cabF-3,belt-6,9,4);
 c.fillStyle='#9fd8ff';c.fillRect(P.cabF+4,belt-5,3,2);
 // doors + handles
 c.fillStyle='rgba(0,0,0,.4)';
 c.fillRect(P.cabF-5,belt,1.6,49-belt-3);
 if(P.doors===2)c.fillRect(bx+18,belt,1.6,49-belt-3);
 c.fillStyle='#d8dce4';c.fillRect(P.cabF+8,32.5,5,2);
 if(P.doors===2)c.fillRect(bx+24,32.5,5,2);
 // front fascia
 c.fillStyle=D;c.fillRect(L-26,40,24,7);                             // front bumper
 c.fillStyle='#101014';c.fillRect(L-27,46.5,27,3);                   // splitter
 drawNose(c,st,L,belt);
 // rear fascia
 c.fillStyle=D;c.fillRect(2,40,20,7);                                // rear bumper
 c.fillStyle='#0d0d12';c.fillRect(0,46,17,4.5);                      // diffuser base
 drawTail(c,st,L,spoiler,car);
 c.restore();
 // ---- wheels (independent of suspension)
 drawWheel(c,dx+34,45,rot,wheel);
 drawWheel(c,dx+L-36,45,rot,wheel);
}
function drawCar(c,car,paint,wheel,spoiler,x,y,s,flip,anim){
 c.save();c.translate(x,y);if(flip)c.scale(-1,1);c.scale(s,s);
 drawCarSideLocal(c,car,paint,wheel,spoiler,anim,0);
 c.restore();
}
/* garage three-quarter views: rear face + receding side / front face + receding side */
function drawCar34(c,car,paint,wheel,spoiler,x,y,s,view,anim){
 const P=PROFILES[car.body]||PROFILES.coupe,L=P.L,st=car.style;
 const D=shade(paint,.72),L2=shade(paint,1.28),DK=shade(paint,.48);
 c.save();c.translate(x,y);c.scale(s,s);
 if(view==='side'){drawCarSideLocal(c,car,paint,wheel,spoiler,anim,0);c.restore();return;}
 if(view==='rear'){
  drawCarSideLocal(c,car,paint,wheel,spoiler,anim,30);              // side recedes right
  // ---- rear face (x0..44)
  c.fillStyle=paint;poly(c,[[4,7],[40,7],[44,27],[0,27]]);
  c.fillStyle='#9fd8ff';poly(c,[[9,10],[35,10],[38,23],[6,23]]);    // rear glass
  c.fillStyle='#cfeaff';c.fillRect(9,10,26,2);
  c.fillStyle=L2;c.fillRect(4,24.5,36,1.6);                          // trunk highlight
  c.fillStyle=paint;c.fillRect(0,26,44,14);
  c.fillStyle=D;c.fillRect(0,40,44,7);
  c.fillStyle='#0d0d12';c.fillRect(0,46,30,5);
  // brand taillights across the rear
  if(st==='bmw'){c.fillStyle='#0e0e14';c.fillRect(2,28,40,8);c.fillStyle='#e33';c.fillRect(3,29,17,4);c.fillRect(24,29,17,4);c.fillRect(3,33,7,3);c.fillRect(34,33,7,3);}
  else if(st==='audi'){c.fillStyle='#0e0e14';c.fillRect(1,29,42,6);c.fillStyle='#ff4444';c.fillRect(2,30.2,40,3);c.fillStyle='#8a1414';c.fillRect(2,33.4,40,1.2);}
  else if(st==='merc'){c.fillStyle='#0e0e14';c.fillRect(2,28,40,8);c.fillStyle='#f66';c.fillRect(3,29,16,5);c.fillRect(25,29,16,5);c.strokeStyle='#e8ebf0';c.lineWidth=1;c.strokeRect(3.5,29.5,15,4.5);c.strokeRect(25.5,29.5,15,4.5);}
  else if(st==='nissan'){c.fillStyle='#0e0e14';c.fillRect(1,28,42,8);c.fillStyle='#ff3333';for(const cx of[7,17,27,37]){c.beginPath();c.arc(cx,32,3.4,0,7);c.fill();}c.fillStyle='#ff8888';for(const cx of[7,17,27,37]){c.beginPath();c.arc(cx,32,1.3,0,7);c.fill();}}
  else if(st==='toyota'){c.fillStyle='#0e0e14';c.fillRect(2,28,40,8);c.fillStyle='#f43';c.fillRect(3,29,16,4.5);c.fillRect(25,29,16,4.5);c.fillStyle='#a22';c.fillRect(3,34,16,1.6);c.fillRect(25,34,16,1.6);}
  else{c.fillStyle='#0e0e14';c.fillRect(2,27.5,40,9);c.fillStyle='#f22';for(let i=0;i<3;i++){c.fillRect(5+i*5,29,3,6.5);c.fillRect(26+i*5,29,3,6.5);}}
  // plate + reflectors
  c.fillStyle='#e8ecf2';c.fillRect(18,36.5,10,5);c.fillStyle='#333';c.fillRect(19.5,38,7,2);
  c.fillStyle='#c22';c.fillRect(4,43,4,2);c.fillRect(36,43,4,2);
  // exhausts
  c.fillStyle='#cfd4dd';
  if(st==='merc'){c.fillRect(4,47,5,3.5);c.fillRect(35,47,5,3.5);}
  else if(st==='nissan'){c.beginPath();c.arc(10,49,3,0,7);c.fill();c.beginPath();c.arc(34,49,3,0,7);c.fill();}
  else{c.beginPath();c.arc(8,48.5,2.6,0,7);c.fill();c.beginPath();c.arc(36,48.5,2.6,0,7);c.fill();}
  // diffuser fins
  c.fillStyle='#2c2f38';for(let i=0;i<6;i++)c.fillRect(3+i*5,46.5,2.5,4.5);
  // wing
  if(spoiler||(st==='nissan'&&car.body==='super')){c.fillStyle='#14141a';c.fillRect(0,17,44,4);c.fillStyle='#2a2d36';c.fillRect(0,17,44,1.2);c.fillStyle='#14141a';c.fillRect(6,21,4,5);c.fillRect(34,21,4,5);}
  // corner highlight (near edge of the side)
  c.fillStyle=L2;c.fillRect(42,27,2,19);
 }else{                                                              // front three-quarter
  drawCarSideLocal(c,car,paint,wheel,spoiler,anim,-30);
  const fx=L-44;                                                     // face overlaps the nose by 14px
  c.fillStyle=paint;poly(c,[[fx+4,7],[fx+40,7],[fx+44,27],[fx,27]]);
  c.fillStyle='#9fd8ff';poly(c,[[fx+9,9],[fx+35,9],[fx+38,22],[fx+6,22]]); // windscreen
  c.fillStyle='#cfeaff';c.fillRect(fx+9,9,26,2);
  c.fillStyle=L2;c.fillRect(fx+4,23.5,36,1.6);                        // hood highlight
  c.fillStyle=paint;c.fillRect(fx,26,44,14);
  c.fillStyle=D;c.fillRect(fx,40,44,7);
  // brand front face
  const cx=fx+22;
  if(st==='bmw'){
   c.fillStyle='#0e0e14';c.fillRect(cx-10,31,8.5,10);c.fillRect(cx+1.5,31,8.5,10);
   c.strokeStyle='#cfd4dd';c.lineWidth=1;c.strokeRect(cx-10.5,30.5,9.5,11);c.strokeRect(cx+1,30.5,9.5,11);
   c.fillStyle='#3c4250';for(let i=0;i<3;i++){c.fillRect(cx-8+i*2.5,32,1,8);c.fillRect(cx+3.5+i*2.5,32,1,8);}
   c.fillStyle='#0e0e14';c.fillRect(fx+2,29,12,7);c.fillRect(fx+30,29,12,7);
   c.fillStyle='#ffe98a';c.beginPath();c.arc(fx+7,32.5,2.6,0,7);c.fill();c.beginPath();c.arc(fx+12,32.5,2,0,7);c.fill();
   c.beginPath();c.arc(fx+37,32.5,2.6,0,7);c.fill();c.beginPath();c.arc(fx+32,32.5,2,0,7);c.fill();
   c.fillStyle='#101016';c.fillRect(fx+4,43,36,4.5);
  }else if(st==='audi'){
   c.fillStyle='#0d0d13';poly(c,[[fx+5,30],[fx+39,30],[fx+37,42],[fx+7,42]]);
   c.fillStyle='#4a505e';for(let i=0;i<3;i++)c.fillRect(fx+7,32+i*3.2,30,1.4);
   c.fillStyle='#fff6d8';c.fillRect(fx+2,29.5,13,4.5);c.fillRect(fx+29,29.5,13,4.5);
   c.fillStyle='#9fd8ff';c.fillRect(fx+2,34.5,13,1.8);c.fillRect(fx+29,34.5,13,1.8);
   c.fillStyle='#101016';c.fillRect(fx+6,44,32,4);
  }else if(st==='merc'){
   c.fillStyle='#111117';c.fillRect(cx-13,31,26,9);
   c.fillStyle='#dfe3ea';for(let i=0;i<3;i++)c.fillRect(cx-12,32.4+i*2.7,24,1.5);
   c.strokeStyle='#e8ebf0';c.lineWidth=1;c.strokeRect(cx-13.5,30.5,27,10);
   c.fillStyle='#0e0e14';c.fillRect(fx+2,29,13,7.5);c.fillRect(fx+29,29,13,7.5);
   c.fillStyle='#fff3c8';c.fillRect(fx+3.5,30.5,10,4.5);c.fillRect(fx+30.5,30.5,10,4.5);
   c.fillStyle='#101016';c.fillRect(fx+5,43,34,4.5);
   c.fillStyle='#dfe3ea';c.fillRect(fx+2,47,40,1.8);
  }else if(st==='nissan'){
   c.fillStyle='#0e0e14';c.fillRect(fx+12,31,20,4);
   c.fillStyle='#0d0d12';c.fillRect(fx+4,38,36,8);
   c.fillStyle='#565c6a';c.fillRect(fx+6,40,32,4.5);
   c.fillStyle='#0e0e14';c.fillRect(fx+2,28.5,14,8);c.fillRect(fx+28,28.5,14,8);
   c.fillStyle='#ffe98a';c.beginPath();c.arc(fx+7,32.5,3.2,0,7);c.fill();c.beginPath();c.arc(fx+13,32.5,2.4,0,7);c.fill();
   c.beginPath();c.arc(fx+37,32.5,3.2,0,7);c.fill();c.beginPath();c.arc(fx+31,32.5,2.4,0,7);c.fill();
  }else if(st==='toyota'){
   c.fillStyle='#0e0e14';poly(c,[[fx+6,31],[fx+38,31],[fx+38,36],[fx+6,36]]);
   c.fillStyle='#fff2c8';c.fillRect(fx+2,29,13,4.5);c.fillRect(fx+29,29,13,4.5);
   c.fillStyle='#ffd76a';c.fillRect(fx+2,33.5,7,2);c.fillRect(fx+31,33.5,7,2);
   c.fillStyle='#101016';c.fillRect(fx+6,41,32,5.5);
  }else{
   c.fillStyle='#0e0e14';c.fillRect(cx-14,32,28,5);
   c.fillStyle='#3c4250';c.fillRect(cx-13,33.4,26,1.4);
   c.fillStyle='#0e0e14';c.fillRect(fx+2,29,13,7.5);c.fillRect(fx+29,29,13,7.5);
   c.fillStyle='#ffe98a';for(let i=0;i<3;i++){c.fillRect(fx+4+i*3.5,30.5,2.4,5);c.fillRect(fx+31+i*3.5,30.5,2.4,5);}
   c.fillStyle='#101016';c.fillRect(fx+5,42,34,5);
   c.fillStyle='#101014';c.fillRect(fx+2,47.5,40,3);                // chin splitter
  }
  // plate + fog lamps
  c.fillStyle='#e8ecf2';c.fillRect(cx-5,43.5,10,4.5);c.fillStyle='#333';c.fillRect(cx-3.5,45,7,1.6);
  c.fillStyle='#ffe98a';c.beginPath();c.arc(fx+6,44.5,1.8,0,7);c.fill();c.beginPath();c.arc(fx+38,44.5,1.8,0,7);c.fill();
  c.fillStyle=L2;c.fillRect(fx,27,2,13);                             // corner highlight
 }
 c.restore();
}

/* ============ BACKGROUNDS ============ */
function bgCity(c,cam,W,H,hor){
 const g=c.createLinearGradient(0,0,0,hor);g.addColorStop(0,'#0a1030');g.addColorStop(1,'#1a2a5e');c.fillStyle=g;c.fillRect(0,0,W,hor);
 c.fillStyle='#fff';for(let i=0;i<40;i++){const sx=((i*137-cam*.1)%W+W)%W;c.fillRect(sx,(i*53)%70,2,2);}
 for(let i=0;i<14;i++){const bx=((i*110-cam*.25)%(W+120)+W+120)%(W+120)-60,bh=60+((i*37)%90);
  c.fillStyle=['#131c45','#182257','#0f1738'][i%3];c.fillRect(bx,hor-bh,80,bh);
  c.fillStyle='#ffd76a';for(let wy=0;wy<bh-8;wy+=12)for(let wx=6;wx<72;wx+=14)if((i*7+wy+wx)%3)c.fillRect(bx+wx,hor-bh+wy+4,6,5);}
 // floodlights
 for(let i=0;i<3;i++){const fx=((i*380-cam*.5)%(W+200)+W+200)%(W+200)-100;c.fillStyle='#333';c.fillRect(fx,hor-70,4,70);c.fillStyle='#fff';c.fillRect(fx-12,hor-84,28,14);c.fillStyle='rgba(255,255,200,.12)';c.beginPath();c.moveTo(fx,hor-70);c.lineTo(fx-50,hor);c.lineTo(fx+54,hor);c.fill();}
 // crowd stand + banner
 c.fillStyle='#222a55';c.fillRect(0,hor-46,W,46);
 for(let i=0;i<90;i++){const px=((i*23-cam*.6)%W+W)%W;c.fillStyle=['#f80','#3df','#f0a','#ff0','#0f5'][i%5];c.fillRect(px,hor-40+((i*11)%22),4,5);}
 c.fillStyle='#101736';c.fillRect(0,hor-14,W,14);c.fillStyle='#fa0';c.font='bold 11px monospace';c.fillText('★ PIXEL SHIFT DRAGWAY ★',((W/2-cam*.6)%W+W)%W,hor-3);
}
function bgInd(c,cam,W,H,hor){
 const g=c.createLinearGradient(0,0,0,hor);g.addColorStop(0,'#141428');g.addColorStop(1,'#2a2a3d');c.fillStyle=g;c.fillRect(0,0,W,hor);
 c.fillStyle='#ffd76a';for(let i=0;i<25;i++){const sx=((i*149-cam*.1)%W+W)%W;c.fillRect(sx,(i*41)%60,2,2);}
 for(let i=0;i<8;i++){const bx=((i*200-cam*.3)%(W+240)+W+240)%(W+240)-120;c.fillStyle=['#3a3a4a','#2e2e3e','#44445a'][i%3];c.fillRect(bx,hor-80,180,80);c.fillStyle='#222';for(let wx=10;wx<170;wx+=30)c.fillRect(bx+wx,hor-70,20,16);c.fillStyle='#f80';c.fillRect(bx+20,hor-86,140,5);}
 c.fillStyle='#2a2a35';c.fillRect(0,hor-30,W,30);
 c.fillStyle='#fa0';for(let i=0;i<40;i++){const px=((i*31-cam*.6)%W+W)%W;c.fillRect(px,hor-24+((i*7)%14),5,4);}
 c.fillStyle='#101736';c.fillRect(0,hor-12,W,12);c.fillStyle='#3df';c.font='bold 10px monospace';c.fillText('INDUSTRIAL STRIP — BAY 7',((W/2-cam*.6)%W+W)%W,hor-2);
}
function drawRoad(c,cam,W,hor,H,dist,track,light){
 c.fillStyle='#1c1c26';c.fillRect(0,hor,W,H-hor);
 c.fillStyle='#262633';c.fillRect(0,hor,W,8);
 // lane lines scrolling
 c.fillStyle='#ffd76a';for(let i=0;i<30;i++){const lx=((i*90-cam)%(W+90)+W+90)%(W+90)-45;c.fillRect(lx,hor+52,50,4);}
 c.fillStyle='#fff';for(let i=0;i<30;i++){const lx=((i*90-cam)%(W+90)+W+90)%(W+90)-45;c.fillRect(lx,hor+8,50,3);c.fillRect(lx,H-26,50,3);}
 // distance markers every 50m (world-anchored: screen = world - cam + 160)
 c.fillStyle='#3df';c.font='bold 11px monospace';
 for(let m=50;m<=600;m+=50){const wx=m*8-cam+160;if(wx>-40&&wx<W)c.fillText(m+'m',wx,hor+20);}
 // staging (start) line
 const stx=160-cam;
 if(stx>-20&&stx<W){c.fillStyle='#e8ecff';c.fillRect(stx,hor,5,H-hor);c.fillRect(stx+13,hor,5,H-hor);}
 // finish line (world-anchored, passes the car exactly at the race distance)
 const fx=dist*8-cam+160;
 if(fx>-60&&fx<W){for(let r=0;r*14<H-hor;r++)for(let cc=0;cc<2;cc++){c.fillStyle=(r+cc)%2?'#fff':'#000';c.fillRect(fx+cc*14,hor+r*14,14,14);}}
 // start lights tree (world-anchored just ahead of the staging line)
 const lx=670-cam;
 if(lx>-70&&lx<W+70){
  c.fillStyle='#111';c.fillRect(lx-4,hor-120,8,124);c.fillStyle='#000';c.fillRect(lx-19,hor-172,38,56);
  const cols=['#fa0','#fa0','#fa0','#0f5'];
  cols.forEach((col,i)=>{let lc;
   if(light>=4)lc='#0f5'; else if(light<=0)lc='#f00'; else lc=i<light?col:'#400';
   c.fillStyle=lc;c.beginPath();c.arc(lx-14,hor-160+i*14,5,0,7);c.fill();});
 }
}

/* ============ RACE ENGINE ============ */
let R=null;
function makeRacer(carId,upgLvl,isAI){
 const e=eff(carId);
 return{car:CARS[carId],e,dist:0,speed:0,gear:1,rpm:e.idle,finished:false,time:0,react:0,
  nos:e.nosCap,nosOn:false,shiftT:0,shiftKick:0,spin:0,isAI,launchT:0,
  wheelRot:0,squat:0,lastGas:false,finishTime:0,exhCd:0,smokeCd:0,confetti:false};
}
function stepRacer(r,dt,gas,brake,shiftReq,nosReq,auto){
 if(r.finished)return;
 r.time+=dt;
 if(r.shiftT>0)r.shiftT-=dt;
 if(r.shiftKick>0)r.shiftKick-=dt;
 const e=r.e, topMs=e.top/3.6, idle=e.idle, red=e.redline, nG=e.gears.length, lastG=nG-1;
 const gearTop=g=>topMs*e.gears[lastG]/e.gears[g-1];
 // manual shift — timing quality gives bonus/penalty (never fully stops the car)
 if(shiftReq&&r.gear<nG&&r.shiftT<=0){
  const z=r.rpm, oldTop=gearTop(r.gear); let bonus=0;
  if(z>=red*.55&&z<=red*.82)bonus=.05; else if(z>red)bonus=-.1; else if(z<red*.55)bonus=-.05;
  r.speed*=(1+bonus*.3);
  r.gear++;
  r.rpm=idle+(z-idle)*(oldTop/gearTop(r.gear));
  r.shiftT=Math.max(.1,.3-e.gear*.022);
  r.shiftKick=.25;
  if(!r.isAI)beep(170,.07,'square',.18);
 }
 if(auto&&r.gear<nG&&r.rpm>red*.92&&r.shiftT<=0){
  const oldTop=gearTop(r.gear);
  r.gear++;r.rpm=idle+(r.rpm-idle)*(oldTop/gearTop(r.gear));
  r.shiftT=.12;r.shiftKick=.2;
 }
 // NOS
 if(nosReq&&r.nos>0&&!r.nosOn){r.nosOn=true;if(!r.isAI)beep(880,.28,'sawtooth',.14);}
 if(r.nosOn){r.nos-=dt*28;if(r.nos<=0){r.nos=0;r.nosOn=false;}}
 // rpm from actual speed through the gearbox (single source of truth)
 const inG=clamp(r.speed/Math.max(gearTop(r.gear),1),0,1);
 const tgt=idle+inG*(red-idle);
 r.rpm=lerp(r.rpm,tgt,dt*(gas?6:3));
 if(r.rpm>red+400)r.rpm=red+400;
 // engine force: rpm power curve, traction cap, aero drag, brake
 let pf=(0.5+0.8*r.rpm/red)*(r.rpm>red?0.78:1);
 if(r.nosOn)pf*=e.nosPow;
 const tracF=0.55+e.trac*.075;
 const cap=6.5+e.launch*.55;
 const launched=r.dist>0||r.launchT>0;
 let a=0;
 if(gas&&launched){
  const desired=pf*(e.hp/1000)*tracF*240/Math.max(r.speed,6);
  a=Math.min(desired,cap);
  if(r.shiftT>0)a*=.45; // brief torque cut during the gear change
  if(e.launch<8&&desired>cap*1.1&&r.speed<12&&r.spin<1){r.spin=.5;if(!r.isAI)beep(240,.1,'sawtooth',.1);} // low-grip cars light up the tyres
 }
 if(r.spin>0){a*=.7;r.spin-=dt*1.4;if(r.spin<0)r.spin=0;}
 a-=0.25+0.00025*r.speed*r.speed;      // rolling + aero drag
 if(!gas)a-=1.2;                        // engine braking on lift
 if(brake&&launched)a-=(11+0.004*r.speed*r.speed);
 r.speed+=a*dt;
 if(r.speed<0)r.speed=0;
 r.speed=clamp(r.speed,0,topMs*1.02);
 r.dist+=r.speed*dt;
 // animation state
 r.wheelRot+=(r.speed+r.spin*7)*dt*0.6;
 const tgtSquat=gas&&launched?clamp(0.8+r.rpm/red*1.8,0,2.6):0;
 r.squat=lerp(r.squat,tgtSquat,dt*8);
 r.lastGas=gas;
 if(R&&r.dist>=R.distTotal&&!r.finished){r.finished=true;r.finishTime=r.time;}
}
function aiControl(r,dt){
 // AI: reaction delay, shift near redline, NOS at 55% distance — same physics as player
 if(R.phase==='count'){return{gas:false,brake:false,shift:false,nos:false};}
 if(r.time<R.aiReact)return{gas:false,brake:false,shift:false,nos:false};
 const shift=r.rpm>r.e.redline*.9&&r.gear<r.e.gears.length&&r.shiftT<=0;
 const nos=r.e.nosCap>0&&r.dist>R.distTotal*.55&&r.nos>0;
 return{gas:true,brake:false,shift,nos};
}

/* ============ SCREENS / UI ============ */
const SCRS=['menu','garage','shop','career','quick','board','settings','race','results'];
function show(id){SCRS.forEach(s=>$('scr-'+s).classList.toggle('hidden',s!==id));if(id==='menu')drawMenuCar();if(id==='garage')drawGarage();if(id==='shop')drawShop();if(id==='career')drawCareer();if(id==='board')drawBoard();}
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{beep(600,.06);show(b.dataset.go);});
$('btnPlay').onclick=()=>{beep(600,.06);const opp=[0,3,5,8,1,9,2,4,6,7][Math.floor(Math.random()*10)];
 startRace({opp,diff:1,dist:201,track:0,rew:1200});};
$('btnSound').onclick=()=>{S.settings.sfx=S.settings.sfx?0:80;save();$('btnSound').textContent=S.settings.sfx?'🔊':'🔇';beep(700,.08);};
function refreshCash(){$('cashVal').textContent=fmt$(S.cash);}
function drawMenuCar(){const c=$('menuCar').getContext('2d');c.clearRect(0,0,960,220);bgCity(c,0,960,220,150);
 drawCar(c,CARS[S.sel],cust(S.sel).paint,cust(S.sel).wheel,cust(S.sel).spoiler,330,118,1.7,false,{rot:0,squat:0,vib:0});}

 /* garage */
let gIdx=S.sel,gView='side';
function drawGarage(){
 const car=CARS[gIdx],cu=cust(gIdx),owned=S.owned.includes(gIdx);
 $('carName').textContent=car.name+' — '+car.sub;
 const c=$('garageCar').getContext('2d');c.clearRect(0,0,960,300);bgCity(c,0,960,300,210);
 // large detailed preview — side / rear three-quarter / front three-quarter
 const P=PROFILES[car.body]||PROFILES.coupe,s=2.05,gy=178;
 let px;
 if(gView==='side')px=(960-P.L*s)/2;
 else if(gView==='rear')px=(960-(P.L+30)*s)/2;
 else px=(960-(P.L+60)*s)/2+30*s;
 drawCar34(c,car,cu.paint,cu.wheel,cu.spoiler,px,gy,s,gView,{rot:0,squat:0,vib:0});
 $('viewSide').classList.toggle('sel',gView==='side');
 $('viewRear').classList.toggle('sel',gView==='rear');
 $('viewFront').classList.toggle('sel',gView==='front');
 const e=eff(gIdx);
 $('carStats').innerHTML=`<b>PRICE:</b> ${fmt$(car.price)} &nbsp; <b>OWNED:</b> ${owned?'YES':'NO'}<br>
  <b>HP:</b> ${Math.round(e.hp)} &nbsp; <b>ACCEL:</b> ${e.acc.toFixed(1)}/10 &nbsp; <b>TOP:</b> ${Math.round(e.top)} km/h<br>
  <b>TRACTION:</b> ${e.trac.toFixed(1)}/10 &nbsp; <b>LAUNCH:</b> ${e.launch.toFixed(1)}/10 &nbsp; <b>WEIGHT:</b> ${car.wt}kg &nbsp; <b>GEARBOX:</b> ${e.gear.toFixed(1)}/10<br>
  <b>NOS:</b> ${e.nosCap?Math.round(e.nosCap)+'% charge':'NOT FITTED'} &nbsp; <b>UPGRADES:</b> ${Object.values(upg(gIdx)).reduce((a,b)=>a+b,0)}/25`;
 $('paintRow').innerHTML='<span>PAINT:</span>'+PAINTS.map(p=>`<button class="swatch ${cu.paint===p?'sel':''}" style="background:${p}" data-p="${p}"></button>`).join('');
 $('paintRow').querySelectorAll('.swatch').forEach(b=>b.onclick=()=>{cu.paint=b.dataset.p;save();drawGarage();beep(500,.05);});
 $('wheelRow').innerHTML='<span>WHEELS:</span>'+WHEELS.map((w,i)=>`<button class="wheelOpt ${cu.wheel===i?'sel':''}" data-w="${i}">${w}</button>`).join('');
 $('wheelRow').querySelectorAll('.wheelOpt').forEach(b=>b.onclick=()=>{cu.wheel=+b.dataset.w;save();drawGarage();beep(500,.05);});
 $('spoilerChk').checked=cu.spoiler;
 $('buyCarBtn').disabled=owned; $('buyCarBtn').textContent=owned?'OWNED ✓':'BUY '+fmt$(car.price);
 $('selectCarBtn').disabled=!owned||S.sel===gIdx; $('selectCarBtn').textContent=S.sel===gIdx?'ACTIVE ✓':'SELECT';
 $('garageMsg').textContent='';
}
$('prevCar').onclick=()=>{gIdx=(gIdx+9)%10;drawGarage();beep(400,.05);};
$('nextCar').onclick=()=>{gIdx=(gIdx+1)%10;drawGarage();beep(400,.05);};
$('viewSide').onclick=()=>{gView='side';drawGarage();beep(500,.05);};
$('viewRear').onclick=()=>{gView='rear';drawGarage();beep(500,.05);};
$('viewFront').onclick=()=>{gView='front';drawGarage();beep(500,.05);};
$('spoilerChk').onchange=e=>{cust(gIdx).spoiler=e.target.checked;save();drawGarage();};
$('buyCarBtn').onclick=()=>{const car=CARS[gIdx];if(S.cash<car.price){$('garageMsg').textContent='❌ INSUFFICIENT FUNDS — race to earn SHIFT CASH!';beep(150,.2);return;}
 S.cash-=car.price;S.owned.push(gIdx);S.sel=gIdx;save();refreshCash();drawGarage();$('garageMsg').textContent='✅ PURCHASED! '+car.name;beep(880,.15);};
$('selectCarBtn').onclick=()=>{S.sel=gIdx;save();drawGarage();beep(700,.08);};
$('shopFromGarage').onclick=()=>show('shop');

/* shop */
function upgCost(u,lvl){return Math.round(u.base*(lvl+1)*(1+lvl*.4));}
function drawShop(){
 $('shopCar').textContent='UPGRADING: '+CARS[S.sel].name;
 const u=upg(S.sel);
 $('shopList').innerHTML=UPGS.map(U=>{const lvl=u[U.k],maxed=lvl>=MAXUP,cost=maxed?0:upgCost(U,lvl);
  return`<div class="upg"><div class="info"><b>${U.n}</b> — ${U.d}<br><span class="pips">${'●'.repeat(lvl)}${'○'.repeat(MAXUP-lvl)}</span> LEVEL ${lvl}/${MAXUP}</div>
  <button class="buy" data-k="${U.k}" ${maxed||S.cash<cost?'disabled':''}>${maxed?'MAXED ✓':'BUY '+fmt$(cost)}</button></div>`;}).join('');
 $('shopList').querySelectorAll('button').forEach(b=>b.onclick=()=>{const U=UPGS.find(x=>x.k===b.dataset.k),lvl=u[U.k],cost=upgCost(U,lvl);
  if(S.cash<cost){$('shopMsg').textContent='❌ INSUFFICIENT FUNDS';return;}
  S.cash-=cost;u[U.k]++;save();refreshCash();drawShop();$('shopMsg').textContent='✅ '+U.n+' upgraded to level '+u[U.k]+' — performance improved!';beep(880,.15);});
 $('shopMsg').textContent='';
}

/* career */
function drawCareer(){
 let h='';
 STAGES.forEach((st,si)=>{const unlocked=si===0||STAGES[si-1].evs.every((_,ei)=>S.career[(si-1)+'-'+ei]);
  h+=`<div class="ev ${unlocked?'':'locked'}"><h3>${st.n} ${unlocked?'':'🔒'}</h3>`;
  st.evs.forEach((ev,ei)=>{const done=S.career[si+'-'+ei];
   h+=`<div class="row"><span>Race ${ei+1}: vs ${CARS[ev.opp].name} · ${ev.dist===201?'1/8':'1/4'} mile · ${ev.track?'Industrial':'Neon City'} · Reward ${fmt$(ev.rew)} ${done?'✅':''}</span>
   <button data-si="${si}" data-ei="${ei}" ${unlocked?'':'disabled'}>${done?'REPLAY':'RACE'}</button></div>`;});
  h+='</div>';});
 $('careerList').innerHTML=h;
 $('careerList').querySelectorAll('button').forEach(b=>b.onclick=()=>{const ev=STAGES[+b.dataset.si].evs[+b.dataset.ei];
  startRace({opp:ev.opp,diff:ev.diff,dist:ev.dist,track:ev.track,career:b.dataset.si+'-'+b.dataset.ei,rew:ev.rew,aiNos:+b.dataset.si>=1});});
}

/* leaderboard */
function drawBoard(){
 const rows=Object.entries(S.pb).sort((a,b)=>a[1]-b[1]);
 $('boardList').innerHTML=rows.length?rows.map(([k,v],i)=>`<div class="ev"><b>#${i+1}</b> ${k} — <b>${v.toFixed(2)}s</b></div>`).join(''):'<p class="hint">No personal bests yet — set one in a race!</p>';
}

/* settings */
function syncSettings(){$('setMusic').value=S.settings.music;$('setSfx').value=S.settings.sfx;$('setAuto').checked=S.settings.auto;$('setShake').checked=S.settings.shake;$('setFx').checked=S.settings.fx;$('btnSound').textContent=S.settings.sfx?'🔊':'🔇';}
$('setMusic').oninput=e=>{S.settings.music=+e.target.value;save();};
$('setSfx').oninput=e=>{S.settings.sfx=+e.target.value;save();syncSettings();};
$('setAuto').onchange=e=>{S.settings.auto=e.target.checked;save();};
$('setShake').onchange=e=>{S.settings.shake=e.target.checked;save();};
$('setFx').onchange=e=>{S.settings.fx=e.target.checked;save();};
$('resetSave').onclick=()=>{if(confirm('Reset ALL save data? This cannot be undone.')){S=DEF();save();refreshCash();syncSettings();$('setMsg').textContent='✅ Save reset.';}};

/* quick race options */
let qDist=402,qTrack=0,qDiff=1,qNos=false;
document.querySelectorAll('#scr-quick .opt').forEach(b=>b.onclick=()=>{
 const grp=b.parentElement;grp.querySelectorAll('.opt').forEach(x=>x.classList.remove('sel'));b.classList.add('sel');
 if('dist' in b.dataset)qDist=+b.dataset.dist; if('track' in b.dataset)qTrack=+b.dataset.track; if('diff' in b.dataset)qDiff=+b.dataset.diff; beep(500,.05);});
$('quickNos').onchange=e=>qNos=e.target.checked;
$('startQuick').onclick=()=>{const opp=[0,3,5,8,1,9,2,4,6,7][Math.floor(Math.random()*10)];
 startRace({opp,diff:qDiff,dist:qDist,track:qTrack,aiNos:qNos,rew:qDist===201?1200:2000});};

/* ============ RACE FLOW ============ */
const keys={};
const isFormEl=e=>{const t=e&&e.target&&e.target.tagName;return t==='INPUT'||t==='TEXTAREA'||t==='SELECT';};
addEventListener('keydown',e=>{
 if(isFormEl(e))return;                       // never hijack typing / sliders in menus
 keys[e.code]=true;
 if(e.code==='Escape'&&R)togglePause();
 if(R&&R.phase!=='done'&&!R.paused&&['Space','ArrowUp','ArrowDown','KeyW','KeyS'].includes(e.code))e.preventDefault();
});
addEventListener('keyup',e=>{keys[e.code]=false;});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;tGas=tBrake=tNos=false;});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&R&&R.phase!=='done'&&!R.paused)togglePause();});
function bindTouch(id,down,up){
 const el=$(id);if(!el)return;
 el.addEventListener('pointerdown',e=>{e.preventDefault();down();});
 el.addEventListener('pointerup',up);
 el.addEventListener('pointercancel',up);      // iOS/Android interruption → never stick
 el.addEventListener('pointerleave',up);
 el.addEventListener('contextmenu',e=>e.preventDefault());
}
let tGas=false,tBrake=false,tNos=false;
bindTouch('tGas',()=>tGas=true,()=>tGas=false);
bindTouch('tBrake',()=>tBrake=true,()=>tBrake=false);
bindTouch('tNos',()=>tNos=true,()=>tNos=false);
$('tShift').addEventListener('pointerdown',e=>{e.preventDefault();if(R)R.shiftReq=true;});
$('tShift').addEventListener('contextmenu',e=>e.preventDefault());
$('pauseBtn').onclick=()=>togglePause();
$('resumeBtn').onclick=()=>togglePause();
$('quitBtn').onclick=()=>{endRaceCleanup();show('menu');};
function togglePause(){if(!R||R.phase==='done')return;R.paused=!R.paused;$('pauseOv').classList.toggle('hidden',!R.paused);if(R.paused)engineStop();else engineStart();}
function endRaceCleanup(){engineStop();if(R)R.raf&&cancelAnimationFrame(R.raf);R=null;$('pauseOv').classList.add('hidden');}

/* ============ PARTICLE EFFECTS (lightweight, capped) ============ */
function addPart(p){if(R&&R.parts.length<80)R.parts.push(p);}
function spawnParticles(dt){
 if(!R)return;
 const cars=[
  {r:R.player,gas:R.player.lastGas,ex:431,ey:458,wx:466,wy:459},
  {r:R.opp,gas:R.opp.lastGas,ex:431+(R.opp.dist-R.player.dist)*8+11,ey:361,wx:466+(R.opp.dist-R.player.dist)*8,wy:362}];
 for(const c of cars){
  const r=c.r;
  r.exhCd-=dt;
  if(!r.finished&&(c.gas||r.speed<2)&&r.exhCd<=0){
   r.exhCd=c.gas?.08:.32;
   addPart({t:'puff',x:c.ex,y:c.ey,vx:-16-Math.random()*12-r.speed*.15,vy:-5-Math.random()*5,life:.55,max:.55,r:2+Math.random()*2});
  }
  if(r.nosOn){
   addPart({t:'flame',x:c.ex-2,y:c.ey,vx:-70-Math.random()*50,vy:(Math.random()-.5)*12,life:.16,max:.16,r:3+Math.random()*3});
  }
  if(r.spin>0&&Math.random()<.65){
   addPart({t:'smoke',x:c.wx+Math.random()*12-4,y:c.wy+4,vx:-34-Math.random()*28,vy:-11-Math.random()*13,life:.85,max:.85,r:4+Math.random()*4});
  }
 }
 // motion / update
 const ps=R.parts;
 for(let i=ps.length-1;i>=0;i--){
  const q=ps[i];q.life-=dt;
  if(q.life<=0){ps.splice(i,1);continue;}
  q.x+=q.vx*dt;q.y+=q.vy*dt;
  if(q.t==='smoke'){q.r+=dt*15;q.vy*=.96;}
  else if(q.t==='puff'){q.r+=dt*6;}
  else if(q.t==='conf'){q.vy+=dt*260;q.vx*=.99;}
 }
}
function spawnConfetti(x,y){
 const cols=['#f44','#4f4','#4af','#ff4','#f4f','#fff'];
 for(let i=0;i<22;i++)addPart({t:'conf',x,y,vx:(Math.random()-.5)*160,vy:-90-Math.random()*110,life:1.3+Math.random()*.5,max:1.8,c:cols[i%cols.length]});
}
function drawParts(c){
 if(!R)return;
 for(const q of R.parts){
  const a=clamp(q.life/q.max,0,1);
  if(q.t==='puff'){c.fillStyle=`rgba(190,190,205,${(.35*a).toFixed(3)})`;c.beginPath();c.arc(q.x,q.y,q.r,0,7);c.fill();}
  else if(q.t==='smoke'){c.fillStyle=`rgba(215,215,225,${(.42*a).toFixed(3)})`;c.beginPath();c.arc(q.x,q.y,q.r,0,7);c.fill();}
  else if(q.t==='flame'){c.fillStyle=a>.5?`rgba(130,205,255,${a.toFixed(3)})`:`rgba(255,165,60,${a.toFixed(3)})`;c.fillRect(q.x-q.r/2,q.y-q.r/2,q.r,q.r*1.5);}
  else{c.fillStyle=q.c;c.fillRect(q.x,q.y,3,3);}
 }
}

function startRace(cfg){
 if(R&&R.raf)cancelAnimationFrame(R.raf);
 show('race'); ac(); engineStart();
 const player=makeRacer(S.sel,0,false);
 const opp=makeRacer(cfg.opp,0,true);
 // scale opponent by difficulty (same physics rules, stat multipliers)
 const dm=[.82,1,1.14][cfg.diff];
 opp.e.hp*=dm;opp.e.acc*=dm;opp.e.top*=dm*.99;opp.e.trac*=Math.sqrt(dm);
 if(cfg.aiNos&&opp.e.nosCap===0){opp.e.nosCap=60;opp.e.nosPow=1.25;opp.nos=60;}
 R={player,opp,distTotal:cfg.dist,track:cfg.track||0,phase:'count',countT:0,countStep:0,
  aiReact:[.55,.35,.18][cfg.diff]+Math.random()*.15,paused:false,cfg,falseStart:false,shiftReq:false,raf:0,last:performance.now(),cam:0,parts:[],pBrake:false};
 setCountText('READY...');
 beep(440,.15);
 loop();
}
function loop(){
 if(!R)return;
 R.raf=requestAnimationFrame(loop);
 const now=performance.now();let dt=Math.min((now-R.last)/1000,.05);R.last=now;
 if(R.paused)return;
 const p=R.player,o=R.opp;
 if(R.phase==='count'){
  R.countT+=dt;
  const steps=['READY...','3...','2...','1...','GO!'];
  const idx=Math.min(4,Math.floor(R.countT/.8));
  if(idx!==R.countStep){R.countStep=idx;setCountText(steps[idx]);beep(idx===4?880:440,.18);}
  // false start: gas before GO
  const gas=keys['Space']||keys['KeyW']||keys['ArrowUp']||tGas;
  if(gas&&idx<4&&!R.falseStart){R.falseStart=true;p.react+=.5;p.spin=1;setCountText('⚠ FALSE START!');beep(150,.3);}
  if(idx>=4){R.phase='race';setCountText('GO!');setTimeout(()=>{if(R)$('countTxt').textContent='';},700);p.launchT=1;o.launchT=1;}
  // idle rev-building animation
  p.rpm=p.e.idle+Math.sin(now/90)*140+idx*620; o.rpm=o.e.idle;
  engineSet(p.rpm,p.e.redline,false);
 } else if(R.phase==='race'){
  const gas=keys['Space']||keys['KeyW']||keys['ArrowUp']||tGas;
  const brake=keys['KeyS']||keys['ArrowDown']||tBrake;
  if(gas&&p.react===0&&p.dist===0)p.react=p.time;
  const shift=R.shiftReq||keys['ShiftLeft']||keys['KeyE']; R.shiftReq=false;
  const nos=keys['KeyN']||tNos;
  R.pBrake=brake;
  stepRacer(p,dt,gas,brake,shift,nos,S.settings.auto);
  if(p.dist>0)p.launchT=1;
  const ai=aiControl(o,dt);
  stepRacer(o,dt,ai.gas,ai.brake,ai.shift,ai.nos,false);
  engineSet(p.rpm,p.e.redline,p.nosOn);
  if(p.finished&&o.finished||p.finished&&o.dist>0&&p.time>o.time+3||o.finished&&p.time>o.time+3)finishRace();
  if(p.time>30)finishRace();
  if(p.finished&&!p.confetti){p.confetti=true;spawnConfetti(470,440);}
 }
 spawnParticles(dt);
 render(dt);
}
function setCountText(t){const el=$('countTxt');el.textContent=t;el.classList.remove('pop');void el.offsetWidth;el.classList.add('pop');}
function finishRace(){
 if(R.phase==='done')return; R.phase='done';
 const p=R.player,o=R.opp;
 const pWin=p.finished&&(!o.finished||p.finishTime<=o.finishTime);
 const pTime=p.finished?p.finishTime:99,oTime=o.finished?o.finishTime:99;
 const distName=R.distTotal===201?'1/8 MILE':'1/4 MILE';
 const pbKey=distName+' — '+CARS[S.sel].name;
 const isPB=p.finished&&(!S.pb[pbKey]||pTime<S.pb[pbKey]);
 if(isPB)S.pb[pbKey]=pTime;
 let reward=R.cfg.rew||1500; if(pWin)reward=Math.round(reward*1.6); if(p.react<.25&&p.finished)reward+=300; if(isPB)reward+=500;
 if(R.cfg.career&&pWin){S.career[R.cfg.career]=true;reward+=R.cfg.rew||0;}
 S.cash+=reward; save(); refreshCash();
 engineStop(); beep(pWin?880:220,.4);
 $('resTitle').textContent=pWin?'🏆 VICTORY!':'😞 DEFEAT';
 $('resTitle').className=pWin?'victory':'';
 $('resBody').innerHTML=`<b>WINNER:</b> ${pWin?'YOU':'OPPONENT'}<br>
  <b>YOUR TIME:</b> ${p.finished?pTime.toFixed(2)+'s':'DNF'} ${isPB?'⭐ NEW PERSONAL BEST!':''}<br>
  <b>OPPONENT:</b> ${o.finished?oTime.toFixed(2)+'s':'DNF'} (${CARS[R.cfg.opp].name})<br>
  <b>REACTION:</b> ${p.react.toFixed(2)}s ${R.falseStart?'(false start penalty)':''}<br>
  <b>TRAP SPEED:</b> ${Math.round(p.speed*3.6)} km/h<br>
  <b>CASH EARNED:</b> <span style="color:#5f5">+${fmt$(reward)}</span><br>
  <b>BALANCE:</b> ${fmt$(S.cash)}`;
 show('results');
 if(R&&R.raf)cancelAnimationFrame(R.raf);
}
$('resRetry').onclick=()=>startRace(R?R.cfg:{opp:0,diff:1,dist:402,track:0,rew:1500});
$('resCont').onclick=()=>show(R&&R.cfg.career?'career':'menu');
$('resMenu').onclick=()=>show('menu');

/* ============ RACE RENDER ============ */
function render(dt){
 const c=$('raceCv').getContext('2d'),W=960,H=540,hor=300;
 const p=R.player,o=R.opp;
 // camera anchored on the player: screen = world - cam + 160 (player rear at x=420)
 const camTarget=p.dist*8-260;
 R.cam=lerp(R.cam,camTarget,dt*5);
 const cam=R.cam;
 const shake=S.settings.shake&&p.nosOn?Math.random()*3:0;
 c.save();c.translate(shake,shake);
 (R.track?bgInd:bgCity)(c,cam,W,H,hor);
 drawRoad(c,cam,W,hor,H,R.distTotal,R.track,R.phase==='count'?R.countStep:4);
 const py=hor+150,oy=hor+55;
 const ox=420+(o.dist-p.dist)*8;
 const now=performance.now();
 // speed-dependent motion lines (subtle, lightweight)
 if(S.settings.fx&&p.speed>28){
  const n=Math.min(9,Math.floor((p.speed-25)/5)+1);
  c.strokeStyle=`rgba(255,255,255,${clamp((p.speed-25)/90,.08,.26).toFixed(3)})`;c.lineWidth=2;
  for(let i=0;i<n;i++){
   const sy=hor+26+((i*61+Math.floor(now/9))%(H-hor-60));
   const sx=((i*173-cam*1.7)%(W+260)+W+260)%(W+260)-130;
   c.beginPath();c.moveTo(sx,sy);c.lineTo(sx+18+p.speed*.35,sy);c.stroke();
  }
 }
 // headlight beams (idle + racing — illuminate the road ahead)
 const beamLen=110+Math.min(p.speed,60)*2.6;
 const noseY1=py-52+30*1.35, noseY2=oy-52+30*1.35;
 c.fillStyle='rgba(255,248,200,.075)';
 poly(c,[[420+150*1.35,noseY1-3],[420+150*1.35+beamLen,noseY1+26],[420+150*1.35+beamLen,noseY1+58],[420+150*1.35,noseY1+9]]);
 poly(c,[[ox+150*1.35,noseY2-3],[ox+150*1.35+beamLen,noseY2+26],[ox+150*1.35+beamLen,noseY2+58],[ox+150*1.35,noseY2+9]]);
 // cars: player lower lane (fixed), opponent moves with the distance delta — full animation state
 const vibP=(R.phase==='count'||p.speed<1)&&!p.finished?Math.sin(now/42)*0.55:0;
 const vibO=(R.phase==='count'||o.speed<1)&&!o.finished?Math.sin(now/42+2)*0.55:0;
 const animO={rot:o.wheelRot,squat:o.squat,vib:vibO};
 const animP={rot:p.wheelRot,squat:p.squat,vib:vibP};
 drawCar(c,o.car,cust(R.cfg.opp).paint,0,false,ox,oy-52,1.35,false,animO);
 drawCar(c,p.car,cust(S.sel).paint,cust(S.sel).wheel,cust(S.sel).spoiler,420,py-52,1.35,false,animP);
 drawParts(c);
 // NOS activation flash indicator above the car
 if(S.settings.fx&&p.nosOn){c.fillStyle=Math.floor(now/90)%2?'rgba(120,210,255,.95)':'rgba(60,140,255,.9)';c.fillRect(470,py-96,74,16);c.fillStyle='#fff';c.font='bold 11px monospace';c.textAlign='center';c.fillText('NOS!',507,py-84);c.textAlign='left';}
 // HUD top
 $('hudPos').textContent='POS '+(p.dist>=o.dist?'1/2':'2/2');
 $('hudDist').textContent=Math.min(Math.round(p.dist),R.distTotal)+'m / '+R.distTotal+'m';
 $('hudTime').textContent=p.time.toFixed(2)+'s';
 $('hudOpp').textContent='OPP '+Math.round(o.dist)+'m';
 // dashboard
 drawDash(c,p,W,H,R.pBrake);
 c.restore();
}
function drawDash(c,p,W,H,brake){
 const red=p.e.redline,maxR=red*1.15,nG=p.e.gears.length;
 // NOS bar — top right, below the DOM HUD, away from the cars
 const cap=p.e.nosCap||1;
 c.fillStyle='rgba(5,8,25,.9)';c.fillRect(W-236,44,226,26);
 c.strokeStyle=p.nosOn&&Math.floor(performance.now()/100)%2?'#fff':'#3df';c.lineWidth=2;c.strokeRect(W-236,44,226,26);
 c.fillStyle='#fff';c.font='bold 10px monospace';c.textAlign='left';
 c.fillText(p.nosOn?'NOS ACTIVE!':(p.e.nosCap?'NOS':'NO NOS'),W-230,61);
 c.fillStyle='#222';c.fillRect(W-166,50,150,14);
 c.fillStyle=p.nosOn?'#0af':'#36c';c.fillRect(W-166,50,150*clamp(p.nos/cap,0,1),14);
 // gear + speed — bottom left
 c.fillStyle='#0a0d20';c.fillRect(14,H-104,246,94);
 c.strokeStyle='#3df';c.lineWidth=3;c.strokeRect(14,H-104,246,94);
 c.fillStyle=p.shiftKick>0?'#5f5':'#fff';c.textAlign='center';
 c.font='bold 42px monospace';c.fillText(p.gear===1&&p.speed<1?'N':p.gear,78,H-52);
 c.font='bold 11px monospace';c.fillStyle='#fff';c.fillText('GEAR',78,H-30);
 c.font='bold 42px monospace';c.fillText(Math.round(p.speed*3.6),196,H-52);
 c.font='bold 11px monospace';c.fillText('KM/H',196,H-30);
 // brake indicator
 if(brake){c.fillStyle='#f33';c.fillRect(196-40,H-26,80,14);c.fillStyle='#fff';c.font='bold 10px monospace';c.fillText('BRAKING',196,H-15);}
 // tachometer — bottom right (clear of the cars which end at x≈622)
 const cx=W-124,cy=H-70;
 c.fillStyle='#0a0d20';c.fillRect(cx-96,cy-66,192,128);
 c.strokeStyle='#3df';c.lineWidth=3;c.strokeRect(cx-96,cy-66,192,128);
 // zones scaled to this car's redline: green ideal / yellow approach / orange limit / red excessive
 c.lineWidth=9;
 const zones=[[0,red*.55,'#0f5'],[red*.55,red*.82,'#ff0'],[red*.82,red,'#fa0'],[red,maxR,'#f00']];
 zones.forEach(([a,b,col])=>{c.strokeStyle=col;c.beginPath();c.arc(cx,cy+16,44,Math.PI*.85+(a/maxR)*Math.PI*1.3,Math.PI*.85+(b/maxR)*Math.PI*1.3);c.stroke();});
 c.fillStyle='#fff';c.font='bold 11px monospace';c.textAlign='center';
 for(let i=0;i<=Math.floor(maxR/1000);i++){const a=Math.PI*.85+(i*1000/maxR)*Math.PI*1.3;
  if(i*1000<=maxR+50)c.fillText(i,cx+Math.cos(a)*32,cy+16+Math.sin(a)*32+4);}
 const na=Math.PI*.85+clamp(p.rpm/maxR,0,1)*Math.PI*1.3;
 c.strokeStyle='#f44';c.lineWidth=4;c.beginPath();c.moveTo(cx,cy+16);c.lineTo(cx+Math.cos(na)*40,cy+16+Math.sin(na)*40);c.stroke();
 c.fillStyle='#fff';c.font='bold 10px monospace';c.fillText('RPM x1000',cx,cy+50);
 c.font='bold 13px monospace';c.fillText(Math.round(p.rpm),cx,cy-44);
 // shift indicator: lights up in the power band (green zone top → redline)
 if(p.rpm>red*.82&&p.gear<nG){c.fillStyle=Math.floor(performance.now()/120)%2?'#f00':'#611';c.fillRect(cx-34,cy-64,68,15);c.fillStyle='#fff';c.font='bold 10px monospace';c.fillText('SHIFT!',cx,cy-52);}
 c.textAlign='left';
}

/* init */
refreshCash();syncSettings();show('menu');

/* test/debug hook */
window.__PS={get R(){return R;},get S(){return S;},set S(v){S=v;},CARS,PROFILES,eff,upgCost,startRace,
 makeRacer,step:stepRacer,drawCar,drawCar34,
 get input(){return{tGas,tBrake,tNos};},
 forcePlayerFinish(){if(R)R.player.dist=R.distTotal;},forceOppFinish(){if(R)R.opp.dist=R.distTotal;}};
