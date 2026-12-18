'use strict';
/* PIXEL SHIFT: DRAG RACING — complete game */
const $=id=>document.getElementById(id);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), lerp=(a,b,t)=>a+(b-a)*t;
const fmt$=n=>'$ '+Math.round(n).toLocaleString('en-US');

/* ============ DATA ============ */
const PAINTS=['#e11','#f60','#fa0','#ff0','#0a5','#0af','#36c','#a0f','#fff','#111','#888','#f0a'];
const WHEELS=['Black 5-Spoke','Silver Mesh','Bronze Deep','White Rally','Chrome Split'];
const CARS=[
 {id:0,name:'BAVARIA M3 CLASSIC',sub:'E46-style RWD coupe',price:0,body:'coupe',hp:333,acc:6.2,top:250,trac:6,wt:1495,gear:7,launch:6,col:'#dfe6f2'},
 {id:1,name:'BAVARIA M4 STREET',sub:'F82-style performance coupe',price:18000,body:'coupe',hp:425,acc:7.0,top:280,trac:7,wt:1565,gear:8,launch:7,col:'#0af'},
 {id:2,name:'BAVARIA M3 NEO',sub:'G80-style sports sedan',price:32000,body:'sedan',hp:510,acc:7.8,top:290,trac:8,wt:1775,gear:9,launch:8,col:'#111'},
 {id:3,name:'INGOLSTADT RS COMPACT',sub:'RS3-style hot hatch',price:24000,body:'hatch',hp:400,acc:7.4,top:250,trac:9,wt:1440,gear:8,launch:9,col:'#e11'},
 {id:4,name:'INGOLSTADT RS GRAND',sub:'RS7-style grand sedan',price:45000,body:'sedan',hp:600,acc:8.2,top:305,trac:9,wt:1995,gear:9,launch:8,col:'#888'},
 {id:5,name:'STUTTGART C63',sub:'AMG C63-style luxury coupe',price:38000,body:'coupe',hp:510,acc:7.6,top:290,trac:7,wt:1765,gear:8,launch:7,col:'#fff'},
 {id:6,name:'STUTTGART E PERFORMANCE',sub:'AMG E63-style executive',price:58000,body:'sedan',hp:612,acc:8.4,top:300,trac:9,wt:1985,gear:9,launch:9,col:'#36c'},
 {id:7,name:'SHINOBI GT-R',sub:'R35-style AWD supercar',price:75000,body:'super',hp:565,acc:8.8,top:315,trac:10,wt:1765,gear:9,launch:10,col:'#f0a'},
 {id:8,name:'APEX SUPRA',sub:'A90-style turbo coupe',price:52000,body:'super',hp:387,acc:7.2,top:250,trac:8,wt:1540,gear:8,launch:8,col:'#fa0'},
 {id:9,name:'LIBERTY V8',sub:'Mustang-style muscle car',price:28000,body:'muscle',hp:460,acc:7.0,top:250,trac:6,wt:1705,gear:7,launch:6,col:'#f60'}];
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
  gear:c.gear+u.gearbox*.3,nosCap:u.nos>0?40+u.nos*22:0,nosPow:u.nos>0?1+u.nos*.12:0};}

/* ============ AUDIO (WebAudio synth) ============ */
let AC=null,engOsc=null,engGain=null,musTimer=null;
function ac(){if(!AC){AC=new (window.AudioContext||window.webkitAudioContext)();}if(AC.state==='suspended')AC.resume();return AC;}
function beep(f,d,type='square',v=.15){if(!S.settings.sfx)return;try{const a=ac(),o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.value=f;g.gain.value=v*(S.settings.sfx/100);o.connect(g);g.connect(a.destination);o.start();g.gain.exponentialRampToValueAtTime(.001,a.currentTime+d);o.stop(a.currentTime+d);}catch(e){}}
function engineStart(){try{const a=ac();if(engOsc)return;engOsc=a.createOscillator();engGain=a.createGain();engOsc.type='sawtooth';engOsc.frequency.value=60;engGain.gain.value=.05*(S.settings.sfx/100);const f=a.createBiquadFilter();f.type='lowpass';f.frequency.value=600;engOsc.connect(f);f.connect(engGain);engGain.connect(a.destination);engOsc.start();}catch(e){}}
function engineSet(rpm,hp){if(engOsc)engOsc.frequency.value=55+rpm*.013*(1+(hp||333)/660);}
function engineStop(){if(engOsc){try{engOsc.stop();}catch(e){}engOsc=null;}}
function musicStart(){if(musTimer||!S.settings.music)return;const notes=[110,110,131,98,110,110,165,147];let i=0;musTimer=setInterval(()=>{if(S.settings.music>0)beep(notes[i++%notes.length],.22,'triangle',.05*(S.settings.music/100));},240);}
function musicStop(){clearInterval(musTimer);musTimer=null;}
document.addEventListener('pointerdown',()=>{ac();musicStart();},{once:true});

/* ============ CAR SPRITE (detailed pixel side-view) ============ */
function shade(hex,f){const n=parseInt(hex.slice(1),16);let r=(n>>16)&255,g=(n>>8)&255,b=n&255;r=clamp(Math.round(r*f),0,255);g=clamp(Math.round(g*f),0,255);b=clamp(Math.round(b*f),0,255);return`rgb(${r},${g},${b})`;}
function drawCar(c,car,paint,wheel,spoiler,x,y,s,flip){
 c.save();c.translate(x,y);if(flip)c.scale(-1,1);c.scale(s,s);
 const P=paint,D=shade(paint,.72),L=shade(paint,1.25),dk='#0a0a12';
 const B={coupe:[0,0,150,26],sedan:[0,0,158,26],hatch:[0,0,138,28],muscle:[0,0,152,28],super:[0,0,150,22]}[car.body];
 const W=car.body==='hatch'?138:car.body==='sedan'?158:150;
 // shadow
 c.fillStyle='rgba(0,0,0,.45)';c.fillRect(4,44,W-8,7);
 // body lower
 c.fillStyle=P;c.fillRect(2,26,W-4,18);
 c.fillStyle=D;c.fillRect(2,40,W-4,4);
 c.fillStyle=L;c.fillRect(2,26,W-4,3);
 // cabin / roof per body
 c.fillStyle=P;
 if(car.body==='coupe'){c.fillRect(38,10,64,16);c.fillRect(30,18,80,8);}
 else if(car.body==='sedan'){c.fillRect(34,8,84,18);c.fillRect(26,18,100,8);}
 else if(car.body==='hatch'){c.fillRect(30,8,70,18);c.fillRect(22,18,86,8);}
 else if(car.body==='muscle'){c.fillRect(40,12,58,14);c.fillRect(32,18,76,8);}
 else{c.fillRect(42,12,56,12);c.fillRect(34,18,82,8);}
 // windows
 c.fillStyle='#9fd8ff';c.fillRect(42,12,26,10);c.fillRect(72,12,24,10);
 c.fillStyle='#5aa0d0';c.fillRect(42,12,26,3);c.fillRect(72,12,24,3);
 if(car.body==='sedan'||car.body==='hatch'){c.fillStyle='#9fd8ff';c.fillRect(100,12,14,10);}
 // details: lights, grille, trim, door lines, exhaust
 c.fillStyle='#ffe98a';c.fillRect(W-8,29,6,4); // headlight
 c.fillStyle='#f33';c.fillRect(3,29,5,4); // taillight
 c.fillStyle=dk;c.fillRect(W-10,36,8,4); // grille
 c.fillStyle='rgba(0,0,0,.35)';c.fillRect(66,26,2,18);c.fillRect(40,26,2,18); // door seams
 c.fillStyle='#ccc';c.fillRect(58,30,4,2);c.fillRect(80,30,4,2); // handles
 c.fillStyle='#555';c.fillRect(6,42,10,3);c.fillRect(W-16,42,10,3); // exhausts
 if(car.body==='muscle'){c.fillStyle=dk;c.fillRect(20,28,26,3);} // hood scoop
 if(car.body==='super'){c.fillStyle=dk;c.fillRect(8,20,22,4);} // rear wing base
 if(spoiler){c.fillStyle=dk;c.fillRect(2,14,4,10);c.fillRect(0,12,20,4);c.fillStyle=L;c.fillRect(0,12,20,1);}
 // wheels
 const wc=['#222','silver','bronze','white','chrome'][wheel]||'#222';
 const wy=44,wx1=26,wx2=W-30;
 for(const wx of[wx1,wx2]){
  c.fillStyle='#0a0a0a';c.beginPath();c.arc(wx,wy,11,0,7);c.fill();
  c.fillStyle=wc;c.beginPath();c.arc(wx,wy,7,0,7);c.fill();
  c.fillStyle='#888';c.beginPath();c.arc(wx,wy,2.5,0,7);c.fill();
  c.fillStyle=wc;for(let i=0;i<5;i++){const a=i*1.256;c.fillRect(wx+Math.cos(a)*4-1,wy+Math.sin(a)*4-1,2,2);}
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
const GEARS=[3.4,2.3,1.65,1.25,0.98,0.78,0.62];
let R=null;
function makeRacer(carId,upgLvl,isAI){
 const e=eff(carId);
 return{car:CARS[carId],e,dist:0,speed:0,gear:1,rpm:900,finished:false,time:0,react:0,
  nos:e.nosCap,nosOn:false,shiftT:0,spin:0,isAI,shiftQ:0,launchT:0};
}
function stepRacer(r,dt,gas,shiftReq,nosReq,auto){
 if(r.finished)return;
 r.time+=dt;
 if(r.shiftT>0)r.shiftT-=dt;
 // gear shift — timing quality gives bonus/penalty
 if(shiftReq&&r.gear<7&&r.shiftT<=0){
  const z=r.rpm; let bonus=0;
  if(z>=5800&&z<=6800)bonus=.06; else if(z>7200)bonus=-.12; else if(z<4500)bonus=-.06;
  r.speed*=(1+bonus*.3); r.shiftT=Math.max(.12,.35-r.e.gear*.02); r.gear++; r.rpm=4200;
  if(!r.isAI)beep(180,.08,'square',.2);
 }
 if(auto&&r.gear<7&&r.rpm>6900&&r.shiftT<=0){r.gear++;r.rpm=4500;r.shiftT=.15;}
 // NOS
 if(nosReq&&r.nos>0&&!r.nosOn){r.nosOn=true;if(!r.isAI)beep(900,.3,'sawtooth',.15);}
 if(r.nosOn){r.nos-=dt*28;if(r.nos<=0){r.nos=0;r.nosOn=false;}}
 // physics: rpm-based power curve / speed, per-gear speed ranges
 const topMs=r.e.top/3.6;
 const gearTop=topMs*(GEARS[6]/GEARS[r.gear-1]);
 const inGear=clamp(r.speed/Math.max(gearTop,1),0,1);
 r.rpm=lerp(r.rpm,900+inGear*6400,dt*4);
 if(gas&&(r.dist>0||r.launchT>0)){
  let pw=clamp(.4+r.rpm/6500*.8,0,1.25);
  if(r.rpm>7200)pw*=.85; // redline inefficiency
  if(r.nosOn)pw*=r.e.nosPow;
  let a=pw*(r.e.hp/1000)*(.55+r.e.trac*.075)*170/Math.max(r.speed,8);
  if(r.shiftT>0)a*=.35;
  // launch wheelspin — poor launch traction = more spin
  if(r.speed<8&&r.spin<1&&Math.random()<(1-clamp(r.e.launch/10,0,1))*.05){
   r.spin=.6;if(!r.isAI)beep(260,.12,'sawtooth',.12);
  }
  if(r.spin>0){a*=.55;r.spin-=dt*1.5;if(r.spin<0)r.spin=0;}
  r.speed+=a*dt;
 }
 r.speed=clamp(r.speed,0,topMs*1.05);
 r.dist+=r.speed*dt;
 if(r.dist>=R.distTotal&&!r.finished){r.finished=true;r.finishTime=r.time;}
}
function aiControl(r,dt){
 // AI: reaction delay, shift at 6200-6800, NOS at 55% distance
 if(R.phase==='count'){return{gas:false,shift:false,nos:false};}
 const react=R.aiReact;
 if(r.time<react)return{gas:false,shift:false,nos:false};
 const shift=r.rpm>6300+Math.sin(r.time*3)*200&&r.gear<7;
 const nos=r.e.nosCap>0&&r.dist>R.distTotal*.55&&r.nos>0;
 return{gas:true,shift,nos};
}

/* ============ SCREENS / UI ============ */
const SCRS=['menu','garage','shop','career','quick','board','settings','race','results'];
function show(id){SCRS.forEach(s=>$('scr-'+s).classList.toggle('hidden',s!==id));if(id==='menu')drawMenuCar();if(id==='garage')drawGarage();if(id==='shop')drawShop();if(id==='career')drawCareer();if(id==='board')drawBoard();}
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{beep(600,.06);show(b.dataset.go);});
$('btnPlay').onclick=()=>{beep(600,.06);const opp=[0,3,5,8,1,9,2,4,6,7][Math.floor(Math.random()*10)];
 startRace({opp,diff:1,dist:201,track:0,rew:1200});};
$('btnSound').onclick=()=>{S.settings.sfx=S.settings.sfx?0:80;save();$('btnSound').textContent=S.settings.sfx?'🔊':'🔇';beep(700,.08);};
function refreshCash(){$('cashVal').textContent=fmt$(S.cash);}
function drawMenuCar(){const c=$('menuCar').getContext('2d');c.clearRect(0,0,960,220);bgCity(c,0,960,220,150);drawCar(c,CARS[S.sel],cust(S.sel).paint,cust(S.sel).wheel,cust(S.sel).spoiler,320,118,1.7);}

/* garage */
let gIdx=S.sel;
function drawGarage(){
 const car=CARS[gIdx],cu=cust(gIdx),owned=S.owned.includes(gIdx);
 $('carName').textContent=car.name+' — '+car.sub;
 const c=$('garageCar').getContext('2d');c.clearRect(0,0,960,300);bgCity(c,0,960,300,210);drawCar(c,car,cu.paint,cu.wheel,cu.spoiler,340,186,2.05);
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
addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='Escape'&&R)togglePause();if(['Space','ArrowUp'].includes(e.code))e.preventDefault();});
addEventListener('keyup',e=>keys[e.code]=false);
function bindTouch(id,down,up){const el=$(id);el.addEventListener('pointerdown',e=>{e.preventDefault();down();});el.addEventListener('pointerup',up);el.addEventListener('pointerleave',up);}
let tGas=false,tNos=false;
bindTouch('tGas',()=>tGas=true,()=>tGas=false);
bindTouch('tNos',()=>tNos=true,()=>tNos=false);
$('tShift').addEventListener('pointerdown',e=>{e.preventDefault();if(R)R.shiftReq=true;});
$('pauseBtn').onclick=()=>togglePause();
$('resumeBtn').onclick=()=>togglePause();
$('quitBtn').onclick=()=>{endRaceCleanup();show('menu');};
function togglePause(){if(!R||R.phase==='done')return;R.paused=!R.paused;$('pauseOv').classList.toggle('hidden',!R.paused);if(R.paused)engineStop();else engineStart();}
function endRaceCleanup(){engineStop();if(R)R.raf&&cancelAnimationFrame(R.raf);R=null;$('pauseOv').classList.add('hidden');}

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
  aiReact:[.55,.35,.18][cfg.diff]+Math.random()*.15,paused:false,cfg,falseStart:false,shiftReq:false,raf:0,last:performance.now(),cam:0};
 $('countTxt').textContent='READY...';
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
  if(idx!==R.countStep){R.countStep=idx;$('countTxt').textContent=steps[idx];beep(idx===4?880:440,.18);}
  // false start: gas before GO
  const gas=keys['Space']||keys['KeyW']||tGas;
  if(gas&&idx<4&&!R.falseStart){R.falseStart=true;p.react+=.5;p.spin=1;$('countTxt').textContent='⚠ FALSE START!';beep(150,.3);}
  if(idx>=4){R.phase='race';$('countTxt').textContent='GO!';setTimeout(()=>{if(R)$('countTxt').textContent='';},700);p.launchT=1;o.launchT=1;}
  p.rpm=900+Math.sin(now/90)*120; o.rpm=900;
 } else if(R.phase==='race'){
  const gas=keys['Space']||keys['KeyW']||tGas;
  if(gas&&p.react===0&&p.dist===0)p.react=p.time;
  const shift=R.shiftReq||keys['ShiftLeft']||keys['KeyE']; R.shiftReq=false;
  const nos=keys['KeyN']||tNos;
  stepRacer(p,dt,gas,shift,nos,S.settings.auto);
  if(p.dist>0)p.launchT=1;
  const ai=aiControl(o,dt);
  stepRacer(o,dt,ai.gas,ai.shift,ai.nos,false);
  engineSet(p.rpm,p.e.hp);
  if(p.finished&&o.finished||p.finished&&o.dist>0&&p.time>o.time+3||o.finished&&p.time>o.time+3)finishRace();
  if(p.time>30)finishRace();
 }
 render(dt);
}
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
 // cars: player lower lane (fixed), opponent moves with the distance delta
 const py=hor+150,oy=hor+55;
 const bob=S.settings.fx&&p.speed>1?Math.sin(performance.now()/40)*1:0;
 const ox=420+(o.dist-p.dist)*8;
 drawCar(c,o.car,cust(R.cfg.opp).paint,0,false,ox,oy-52,1.35);
 drawCar(c,p.car,cust(S.sel).paint,cust(S.sel).wheel,cust(S.sel).spoiler,420,py-52+bob,1.35);
 // smoke on launch
 if(S.settings.fx&&p.spin>0){c.fillStyle='rgba(220,220,230,.5)';for(let i=0;i<6;i++)c.fillRect(430-i*8,py-8,14,8);}
 if(S.settings.fx&&p.nosOn){c.fillStyle='rgba(80,180,255,.8)';c.fillRect(408,py-16,16,6);}
 // HUD top
 $('hudPos').textContent='POS '+(p.dist>=o.dist?'1/2':'2/2');
 $('hudDist').textContent=Math.min(Math.round(p.dist),R.distTotal)+'m / '+R.distTotal+'m';
 $('hudTime').textContent=p.time.toFixed(2)+'s';
 $('hudOpp').textContent='OPP '+Math.round(o.dist)+'m';
 // dashboard
 drawDash(c,p,W,H);
 c.restore();
}
function drawDash(c,p,W,H){
 // NOS bar — top right, below the DOM HUD, away from the cars
 const cap=p.e.nosCap||1;
 c.fillStyle='rgba(5,8,25,.9)';c.fillRect(W-236,44,226,26);
 c.strokeStyle='#3df';c.lineWidth=2;c.strokeRect(W-236,44,226,26);
 c.fillStyle='#fff';c.font='bold 10px monospace';c.textAlign='left';
 c.fillText(p.e.nosCap?'NOS':'NO NOS',W-230,61);
 c.fillStyle='#222';c.fillRect(W-166,50,150,14);
 c.fillStyle=p.nosOn?'#0af':'#36c';c.fillRect(W-166,50,150*clamp(p.nos/cap,0,1),14);
 // gear + speed — bottom left
 c.fillStyle='#0a0d20';c.fillRect(14,H-104,246,94);
 c.strokeStyle='#3df';c.lineWidth=3;c.strokeRect(14,H-104,246,94);
 c.fillStyle='#fff';c.textAlign='center';
 c.font='bold 42px monospace';c.fillText(p.gear===1&&p.speed<1?'N':p.gear,78,H-52);
 c.font='bold 11px monospace';c.fillText('GEAR',78,H-30);
 c.font='bold 42px monospace';c.fillText(Math.round(p.speed*3.6),196,H-52);
 c.font='bold 11px monospace';c.fillText('KM/H',196,H-30);
 // tachometer — bottom right (clear of the cars which end at x≈622)
 const cx=W-124,cy=H-70;
 c.fillStyle='#0a0d20';c.fillRect(cx-96,cy-66,192,128);
 c.strokeStyle='#3df';c.lineWidth=3;c.strokeRect(cx-96,cy-66,192,128);
 // zones: green ideal / yellow approach / orange near-limit / red excessive
 c.lineWidth=9;
 const zones=[[0,3000,'#0f5'],[3000,5800,'#ff0'],[5800,6800,'#fa0'],[6800,8500,'#f00']];
 zones.forEach(([a,b,col])=>{c.strokeStyle=col;c.beginPath();c.arc(cx,cy+16,44,Math.PI*.85+(a/8500)*Math.PI*1.3,Math.PI*.85+(b/8500)*Math.PI*1.3);c.stroke();});
 c.fillStyle='#fff';c.font='bold 11px monospace';c.textAlign='center';
 for(let i=0;i<=8;i++){const a=Math.PI*.85+(i/8)*Math.PI*1.3;c.fillText(i,cx+Math.cos(a)*32,cy+16+Math.sin(a)*32+4);}
 const na=Math.PI*.85+clamp(p.rpm/8500,0,1)*Math.PI*1.3;
 c.strokeStyle='#f44';c.lineWidth=4;c.beginPath();c.moveTo(cx,cy+16);c.lineTo(cx+Math.cos(na)*40,cy+16+Math.sin(na)*40);c.stroke();
 c.fillStyle='#fff';c.font='bold 10px monospace';c.fillText('RPM x1000',cx,cy+50);
 c.font='bold 13px monospace';c.fillText(Math.round(p.rpm),cx,cy-44);
 // shift indicator light (green zone 5800-6800)
 if(p.rpm>5800&&p.gear<7){c.fillStyle=Math.floor(performance.now()/120)%2?'#f00':'#611';c.fillRect(cx-34,cy-64,68,15);c.fillStyle='#fff';c.font='bold 10px monospace';c.fillText('SHIFT!',cx,cy-52);}
 c.textAlign='left';
}

/* init */
refreshCash();syncSettings();show('menu');

/* test/debug hook */
window.__PS={get R(){return R;},get S(){return S;},set S(v){S=v;},CARS,eff,upgCost,startRace,
 forcePlayerFinish(){if(R)R.player.dist=R.distTotal;},forceOppFinish(){if(R)R.opp.dist=R.distTotal;}};
