'use strict';
/* ========= Modo Ilha, em 2,5D =========
   Um anel de casas em volta de um vulcão. Cada rodada tem duas fases: todos andam no mapa (dado, casas especiais, moedas,
   lojinha, troféu) e depois cada equipe joga uma Cartinha de 5 palavras; os acertos viram moedas.
   O mapa é um canvas com câmera em perspectiva (inclinada, que orbita o peão): nada de 3D de verdade, só projeção.
   Depende de app.js e map.js (S, cfg, IC, ico, KEYS, CATS, tcs, sn, initial, beep, vib, rnd, shuffle, $, esc, anim, tween, RMQ, PIPS,
   rng, show, modal, closeModal, toast, turnScreen, save, fanfare, buzzer, drawerName, nextDrawer, list5, history, winScreen). */
Object.assign(IC,{
 coin:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.2"/>',
 hourglass:'<path d="M7 3h10M7 21h10M8 3c0 5 4 5 4 9s-4 4-4 9M16 3c0 5-4 5-4 9s4 4 4 9"/>',
 spiral:'<path d="M12 12a1.6 1.6 0 013.2 0 3.2 3.2 0 01-6.4 0 4.8 4.8 0 019.6 0 6.4 6.4 0 01-12.8 0"/>',
 shield:'<path d="M12 3l7 3v5c0 5-3 8.5-7 10-4-1.5-7-5-7-10V6l7-3z"/>',
 island:'<path d="M3 20h18M6 20c0-4 2.5-6.5 6-6.5s6 2.5 6 6.5"/><path d="M12 13.5V6.5M12 6.5C10 4.5 7.5 4.5 6 5.5M12 6.5c2-2 4.5-2 6-1"/>',
 steal:'<path d="M5 12h13M13 6.5l5.5 5.5-5.5 5.5"/>',
 dice2:'<rect x="3" y="7" width="11" height="11" rx="2.5"/><rect x="10" y="3" width="11" height="11" rx="2.5"/>',
 globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>'
});
const IW={Rx:250,Ry:205,D:650};
const ITEMS={
 double:{n:'Dado duplo',d:'Rola dois dados neste turno.',p:5,i:'dice2'},
 hourglass:{n:'Ampulheta',d:'+15 segundos no próximo desafio.',p:4,i:'hourglass'},
 curse:{n:'Praga',d:'Um rival faz o próximo desafio com uma regra extra.',p:5,i:'spiral'},
 shield:{n:'Escudo',d:'Anula a próxima casa ruim.',p:4,i:'shield'}};
const ITEMK=['double','hourglass','curse','shield'];
const TILEI={
 coin:{n:'Moedas',d:'Ganha 3 moedas.'},
 lose:{n:'Perda',d:'Perde 3 moedas.'},
 luck:{n:'Surpresa',d:'Sorteia um prêmio ou um azar.'},
 curse:{n:'Praga',d:'O próximo desafio da equipe vem com uma regra extra.'},
 shop:{n:'Lojinha',d:'Abre a lojinha, só quando o peão para nela.'},
 steal:{n:'Roubo',d:'Rouba até 5 moedas de um rival.'},
 lava:{n:'Lava',d:'Perde 2 moedas (5 no evento do vulcão).'},
 plain:{n:'Caminho',d:'Casa sem efeito.'},
 start:{n:'Largada',d:'Ganha 2 moedas ao chegar aqui.'}};
const TILEC={coin:'t1',lose:'t0',luck:'warn',curse:'t4',shop:'t2',steal:'ink',lava:'cO',plain:'card',start:'ink'};
const TILEON={coin:'paper',lose:'ink',luck:'ink',curse:'paper',shop:'ink',steal:'paper',lava:'ink',plain:'ink',start:'paper'};
const BAD={lose:1,curse:1,lava:1};
const TROPHY=20;
const HAND={
 desenho:['Desenhe com a mão que você não usa para escrever.','Desenhe sem tirar a caneta do papel.','Desenhe olhando para o outro lado.','Desenhe só com linhas retas.'],
 mimica:['Faça a mímica sem usar os braços.','Faça a mímica só com o rosto.','Faça a mímica de costas para a equipe.','Faça a mímica em câmera lenta.']};
const IG={};
const wrapN=(a,N)=>((a%N)+N)%N;

/* ---- geometria do anel e da ilha ---- */
function islGeo(N){
 if(IG[N])return IG[N];
 const P=u=>{const t=2*Math.PI*u/N,r=1+.06*Math.sin(3*t)+.04*Math.sin(5*t+1);return{x:IW.Rx*r*Math.sin(t),y:IW.Ry*r*Math.cos(t),t}};
 const g={N,P,tiles:Array.from({length:N},(_,i)=>P(i)),dense:Array.from({length:N*6+1},(_,j)=>P(j/6))};
 return IG[N]=g}
const shoreR=t=>1.42*(1+.05*Math.sin(2*t+.5)+.03*Math.sin(5*t));
const shorePt=(t,s)=>({x:IW.Rx*shoreR(t)*s*Math.sin(t),y:IW.Ry*shoreR(t)*s*Math.cos(t)});
function islTiles(N,seed,shop){
 const R=rng(seed),W=[['coin',.27],['plain',.16],['lose',.09],['luck',.12],['curse',.08],['shop',shop?.08:0],['steal',.09],['lava',.11]];
 const bag=[];W.forEach(([k,w])=>{for(let i=0;i<Math.round(w*(N-1));i++)bag.push(k)});
 while(bag.length<N-1)bag.push('coin');while(bag.length>N-1)bag.pop();
 for(let i=bag.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]]}
 const out=['start'].concat(bag);
 for(let i=1;i<N;i++){let tries=0;
  const bad=()=>out[i]===out[i-1]||(i>1&&out[i]===out[i-2]&&out[i]!=='plain')||(out[i]==='shop'&&out.slice(Math.max(1,i-4),i).includes('shop'));
  while(bad()&&tries++<30){const j=1+Math.floor(R()*(N-1));if(j===i)continue;const t=out[i];out[i]=out[j];out[j]=t}}
 return out}
function islTrophySpot(I,from){
 const N=I.N,c=[];for(let i=1;i<N;i++){const d=Math.min(wrapN(i-from,N),wrapN(from-i,N));if(d>=6&&i!==from)c.push(i)}
 return c.length?c[rnd(c.length)]:1+rnd(N-1)}

/* ---- mundo: decoração fixa a partir da semente ---- */
let W3=null;const RINGS={};
function islWorld(){
 const I=S.isl;if(W3&&W3.key===I.seed+':'+I.N)return W3;
 const g=islGeo(I.N),R=rng(I.seed^0x9e3779b1),decor=[];
 const blocked=g.tiles.filter((q,k)=>I.tiles[k]==='shop').map(q=>({x:q.x*.78,y:q.y*.78}));
 const near=(x,y)=>{let m=1e9;for(const p of g.dense){const d=Math.hypot(p.x-x,p.y-y);if(d<m)m=d}return m};
 const add=(k,x,y,s)=>decor.push({k,x,y,s});
 const place=(k,count,smin,smax,r0,r1,margin)=>{let n=0,tries=0;
  while(n<count&&tries++<count*40){const t=R()*Math.PI*2,r=r0+R()*(r1-r0),sh=shoreR(t)*.84,x=IW.Rx*r*sh*Math.sin(t),y=IW.Ry*r*sh*Math.cos(t);
   if(near(x,y)<margin||blocked.some(b=>Math.hypot(b.x-x,b.y-y)<62))continue;
   if(decor.some(d=>Math.hypot(d.x-x,d.y-y)<(k==='flower'?14:34)))continue;
   add(k,x,y,smin+R()*(smax-smin));n++}};
 place('tree',14,.9,1.3,.5,.8,58);place('bush',9,.8,1.15,.5,.85,52);place('rock',7,.8,1.2,.5,.9,50);
 place('tree',9,.9,1.25,1.04,1.18,66);place('palm',13,.95,1.25,1.12,1.5,70);place('rock',5,.8,1.2,1.12,1.5,56);
 place('flower',44,.8,1.2,.45,1.25,34);place('pole',5,1,1,.55,1.3,58);
 const gs=[];for(let i=0;i<46;i++)gs.push({x:(R()-.5)*1800,y:(R()-.5)*1500,ph:R()*6.28});
 return W3={key:I.seed+':'+I.N,decor,marks:gs,boats:[{x:-520,y:300,ph:0},{x:560,y:-250,ph:2}]}}

/* ---- renderizador 2,5D ---- */
const R3={on:false,id:0,cv:null,c:null,W:0,H:0,dpr:1,col:{},mode:'follow',follow:null,t:0,last:0,lastDraw:0,dirty:true,cut:true,rate:4.5,
 cam:{wx:0,wy:0,yaw:0,zoom:1,phi:.82,oy:0},goal:{wx:0,wy:0,yaw:0,zoom:1,phi:.82,oy:0},pOver:{},floats:[],count:null,panelH:0,drag:null};
let K=null;
function r3Colors(){const cs=getComputedStyle(document.documentElement);
 const o={};['ink','paper','card','paper-2','line','warn','muted','t0','t1','t2','t3','t4','t5','t0-on','t1-on','t2-on','t3-on','t4-on','t5-on','cO','sea1','sea2','sand','sand2','grass','grass2','stone','volc','volc2','trunk','dirt','z2b','z3b','z1b'].forEach(n=>o[n]=cs.getPropertyValue('--'+n).trim());R3.col=o}
function r3Fit(){
 const cv=R3.cv;if(!cv)return;const r=cv.getBoundingClientRect(),d=Math.min(2,window.devicePixelRatio||1)*(R3.q||1);
 R3.W=Math.max(1,r.width);R3.H=Math.max(1,r.height);R3.dpr=d;cv.width=Math.round(R3.W*d);cv.height=Math.round(R3.H*d);R3.dirty=true;r3Goals();R3.cut=true}
const angDiff=(a,b)=>{let d=a-b;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;return d};
function r3PawnWorld(ti){
 const I=S.isl,g=islGeo(I.N),o=R3.pOver[ti],u=o?o.u:S.teams[ti].pos;return g.P(u)}
function r3Goals(){
 const g=R3.goal,W=R3.W,H=R3.H,vis=H-R3.panelH;
 if(R3.mode==='follow'&&R3.follow!=null&&S&&S.isl){
  const p=r3PawnWorld(R3.follow);g.wx=p.x;g.wy=p.y;g.yaw=Math.atan2(p.x/IW.Rx,p.y/IW.Ry);g.zoom=W/330;g.phi=.80;g.oy=vis*.66}
 else if(R3.mode==='over'){g.wx=0;g.wy=0;g.zoom=Math.min(W/700,vis/560);g.phi=1.0;g.oy=vis*.54+14;if(R3.yawTo!=null)g.yaw=R3.yawTo}
 else if(R3.mode==='free'){g.wx=0;g.wy=0;g.zoom=Math.min(W/700,vis/560);g.phi=.95;g.oy=vis*.54+14}}
function r3Step(dt){
 r3Goals();const c=R3.cam,g=R3.goal,a=R3.cut?1:1-Math.exp(-dt*R3.rate);let ch=false;
 ['wx','wy','zoom','phi','oy'].forEach(k=>{const d=g[k]-c[k];if(Math.abs(d)>1e-3){c[k]+=d*a;ch=true}});
 const dy=angDiff(g.yaw,c.yaw);if(Math.abs(dy)>1e-3){c.yaw+=dy*a;ch=true}
 R3.cut=false;return ch}
function r3Prep(){
 const c=R3.cam,ca=Math.cos(c.yaw),sa=Math.sin(c.yaw);
 K={ca,sa,sp:Math.sin(c.phi),cp:Math.cos(c.phi),fx:c.wx*ca-c.wy*sa,fy:c.wx*sa+c.wy*ca,zd:c.zoom*IW.D,ox:R3.W/2,oy:c.oy}}
function P3(X,Y,Z){
 Z=Z||0;const x=X*K.ca-Y*K.sa-K.fx,y=X*K.sa+Y*K.ca-K.fy,dep=IW.D-y*K.cp-Z*K.sp,k=K.zd/dep;
 return{x:K.ox+x*k,y:K.oy+(y*K.sp-Z*K.cp)*k,k,d:dep}}
const lw=k=>Math.max(1.2,Math.min(3.2,2.3*k));
function poly(c,pts,fill,stroke,w){c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.lineWidth=w||2;c.strokeStyle=stroke;c.lineJoin='round';c.stroke()}}
function ball(c,x,y,r,fill,ink){c.beginPath();c.arc(x,y,r,0,6.2832);c.fillStyle=fill;c.fill();if(ink){c.strokeStyle=ink;c.stroke()}}

/* sprites: (x,y) é a base no chão, u é pixels por unidade de mundo */
function sTree(c,x,y,u){const C=R3.col;c.lineWidth=lw(u);c.strokeStyle=C.ink;
 c.fillStyle=C.trunk;c.beginPath();c.rect(x-3.5*u,y-19*u,7*u,20*u);c.fill();c.stroke();
 ball(c,x,y-38*u,18*u,C.z2b,C.ink);ball(c,x-12*u,y-27*u,12*u,C.z2b,C.ink);ball(c,x+12*u,y-28*u,11*u,C.z2b,C.ink);
 ball(c,x-4*u,y-44*u,7*u,C.grass2,null)}
function sPalm(c,x,y,u){const C=R3.col;c.lineCap='round';c.strokeStyle=C.ink;c.lineWidth=lw(u)+7*u;
 c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+9*u,y-24*u,x+3*u,y-50*u);c.stroke();
 c.strokeStyle=C.trunk;c.lineWidth=7*u;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+9*u,y-24*u,x+3*u,y-50*u);c.stroke();
 const tx=x+3*u,ty=y-50*u;c.lineWidth=lw(u);c.strokeStyle=C.ink;
 [-2.7,-2.1,-1.5,-.9,-.4,.1].forEach((a,i)=>{const dx=Math.cos(a),dy=Math.sin(a);
  c.beginPath();c.moveTo(tx,ty);c.quadraticCurveTo(tx+dx*20*u,ty+dy*20*u-13*u,tx+dx*34*u,ty+dy*30*u+7*u);c.quadraticCurveTo(tx+dx*18*u,ty+dy*16*u-3*u,tx,ty);
  c.fillStyle=i%2?C.z2b:C.grass;c.fill();c.stroke()});
 ball(c,tx,ty+1*u,4*u,C.trunk,C.ink)}
function sBush(c,x,y,u){const C=R3.col;c.lineWidth=lw(u);ball(c,x-9*u,y-8*u,10*u,C.z2b,C.ink);ball(c,x+9*u,y-9*u,12*u,C.z2b,C.ink);ball(c,x,y-12*u,9*u,C.grass2,C.ink)}
function sRock(c,x,y,u){const C=R3.col;c.lineWidth=lw(u);c.strokeStyle=C.ink;c.lineJoin='round';c.beginPath();c.moveTo(x-17*u,y);c.quadraticCurveTo(x-20*u,y-15*u,x-6*u,y-17*u);c.quadraticCurveTo(x+9*u,y-22*u,x+16*u,y-8*u);c.quadraticCurveTo(x+20*u,y-1*u,x+14*u,y);c.closePath();c.fillStyle=C.stone;c.fill();c.stroke()}
function sFlower(c,x,y,u,s){const C=R3.col,cols=[C.warn,C.t5,C.card,C.t4],f=cols[Math.floor(s*10)%4];c.lineWidth=Math.max(1,1.6*u);c.strokeStyle=C.ink;
 c.beginPath();c.moveTo(x,y);c.lineTo(x,y-9*u);c.stroke();ball(c,x,y-11*u,4.4*u,f,C.ink);ball(c,x,y-11*u,1.6*u,C.warn,null)}
function sPole(c,x,y,u,seed){const C=R3.col;c.lineWidth=lw(u);c.strokeStyle=C.ink;c.fillStyle=C.card;c.beginPath();c.rect(x-1.6*u,y-52*u,3.2*u,52*u);c.fill();c.stroke();
 const cols=[C.t0,C.warn,C.t1,C.t4];for(let i=0;i<3;i++){c.beginPath();c.moveTo(x+1.6*u,y-50*u+i*11*u);c.lineTo(x+22*u,y-44*u+i*11*u);c.lineTo(x+1.6*u,y-39*u+i*11*u);c.closePath();c.fillStyle=cols[(i+seed)%4];c.fill();c.stroke()}
 ball(c,x,y-54*u,3.4*u,C.t0,C.ink)}
function sStall(c,x,y,u){const C=R3.col;c.lineWidth=lw(u);c.strokeStyle=C.ink;c.lineJoin='round';
 c.fillStyle=C.trunk;c.beginPath();c.rect(x-26*u,y-22*u,52*u,22*u);c.fill();c.stroke();
 c.fillStyle=C.paper;c.beginPath();c.rect(x-22*u,y-36*u,5*u,14*u);c.rect(x+17*u,y-36*u,5*u,14*u);c.fill();c.stroke();
 for(let i=0;i<6;i++){c.beginPath();c.moveTo(x-30*u+i*10*u,y-58*u);c.lineTo(x-20*u+i*10*u,y-58*u);c.lineTo(x-20*u+i*10*u,y-40*u);c.lineTo(x-30*u+i*10*u,y-40*u);c.closePath();c.fillStyle=i%2?C.card:C.t0;c.fill();c.stroke()}
 c.beginPath();c.moveTo(x-34*u,y-40*u);c.lineTo(x+34*u,y-40*u);c.stroke();
 for(let i=0;i<3;i++)ball(c,x-12*u+i*12*u,y-27*u,5*u,[C.warn,C.t2,C.t5][i],C.ink)}
function sTrophy(c,x,y,u,t){const C=R3.col,bob=Math.sin(t*2.2)*3*u;
 c.save();const gr=c.createLinearGradient(0,y-190*u,0,y);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,C.warn);c.globalAlpha=.32;c.fillStyle=gr;c.beginPath();c.moveTo(x-9*u,y-190*u);c.lineTo(x+9*u,y-190*u);c.lineTo(x+30*u,y);c.lineTo(x-30*u,y);c.closePath();c.fill();c.restore();
 y-=bob+10*u;c.lineWidth=lw(u);c.strokeStyle=C.ink;c.lineJoin='round';c.fillStyle=C.warn;
 c.beginPath();c.moveTo(x-15*u,y-52*u);c.lineTo(x+15*u,y-52*u);c.quadraticCurveTo(x+14*u,y-30*u,x,y-26*u);c.quadraticCurveTo(x-14*u,y-30*u,x-15*u,y-52*u);c.closePath();c.fill();c.stroke();
 c.beginPath();c.arc(x-16*u,y-42*u,7*u,1.2,4.6);c.stroke();c.beginPath();c.arc(x+16*u,y-42*u,7*u,-1.5,1.9);c.stroke();
 c.beginPath();c.rect(x-3*u,y-26*u,6*u,10*u);c.fill();c.stroke();c.beginPath();c.rect(x-10*u,y-16*u,20*u,6*u);c.fill();c.stroke()}
function sBoat(c,x,y,u,t){const C=R3.col,b=Math.sin(t*1.6)*2*u;y+=b;c.lineWidth=lw(u);c.strokeStyle=C.ink;c.lineJoin='round';
 c.fillStyle=C.card;c.beginPath();c.moveTo(x,y-34*u);c.lineTo(x+16*u,y-8*u);c.lineTo(x,y-8*u);c.closePath();c.fill();c.stroke();
 c.beginPath();c.moveTo(x,y-38*u);c.lineTo(x,y-6*u);c.stroke();
 c.fillStyle=C.cO;c.beginPath();c.moveTo(x-22*u,y-8*u);c.lineTo(x+24*u,y-8*u);c.quadraticCurveTo(x+16*u,y+6*u,x+4*u,y+6*u);c.lineTo(x-10*u,y+6*u);c.quadraticCurveTo(x-18*u,y+4*u,x-22*u,y-8*u);c.fill();c.stroke()}
function sVolcano(c,x,y,u,t,lava){const C=R3.col;c.lineWidth=lw(u);c.strokeStyle=C.ink;c.lineJoin='round';
 c.beginPath();c.moveTo(x-104*u,y);c.lineTo(x-30*u,y-168*u);c.quadraticCurveTo(x,y-176*u,x+30*u,y-168*u);c.lineTo(x+104*u,y);c.closePath();c.fillStyle=C.volc;c.fill();c.stroke();
 c.beginPath();c.moveTo(x+26*u,y-170*u);c.lineTo(x+104*u,y);c.lineTo(x+40*u,y);c.lineTo(x+4*u,y-120*u);c.closePath();c.fillStyle=C.volc2;c.fill();
 c.beginPath();c.moveTo(x-104*u,y);c.lineTo(x-30*u,y-168*u);c.quadraticCurveTo(x,y-176*u,x+30*u,y-168*u);c.lineTo(x+104*u,y);c.stroke();
 const lv=lava?1.5:1;c.lineCap='round';c.strokeStyle=C.ink;c.lineWidth=(10*lv+lw(u))*u*.6;
 [[-8,-166,-22,-100,-14,-52],[10,-166,18,-120,34,-64]].forEach(p=>{c.beginPath();c.moveTo(x+p[0]*u,y+p[1]*u);c.quadraticCurveTo(x+p[2]*u,y+p[3]*u,x+p[4]*u,y+p[5]*u);c.stroke()});
 c.strokeStyle=lava?C.warn:C.t0;c.lineWidth=7*lv*u*.6;
 [[-8,-166,-22,-100,-14,-52],[10,-166,18,-120,34,-64]].forEach(p=>{c.beginPath();c.moveTo(x+p[0]*u,y+p[1]*u);c.quadraticCurveTo(x+p[2]*u,y+p[3]*u,x+p[4]*u,y+p[5]*u);c.stroke()});
 c.lineWidth=lw(u);c.fillStyle=C.t0;c.beginPath();c.ellipse(x,y-170*u,30*u,8*u,0,0,6.2832);c.fill();c.strokeStyle=C.ink;c.stroke();
 for(let i=0;i<(lava?4:3);i++){const p=((t*.22+i/(lava?4:3))%1),a=(1-p)*(lava?.85:.6);c.globalAlpha=Math.max(0,a);ball(c,x+Math.sin(t+i*2)*10*u+p*14*u,y-178*u-p*(lava?120:80)*u,(9+p*13)*u,lava?C.volc2:C.paper,null)}c.globalAlpha=1;
 if(lava)for(let i=0;i<7;i++){const p=((t*.9+i*.31)%1);c.globalAlpha=1-p;ball(c,x+(i-3)*9*u+Math.sin(t*3+i)*6*u,y-176*u-p*110*u,3*u,C.warn,null)}c.globalAlpha=1}
function sPawn(c,x,y,u,t,sx,sy,hz,sh,cur){const C=R3.col;
 c.save();c.translate(x,y);c.scale(sx,sy);
 c.lineWidth=lw(u);c.strokeStyle=C.ink;c.lineJoin='round';
 c.beginPath();c.moveTo(-14*u,0);c.quadraticCurveTo(-16*u,-25*u,-7*u,-31*u);c.lineTo(7*u,-31*u);c.quadraticCurveTo(16*u,-25*u,14*u,0);c.closePath();c.fillStyle=sh.c;c.fill();c.stroke();
 ball(c,0,-40*u,11*u,sh.c,C.ink);
 ball(c,-4*u,-42*u,2*u,sh.on,null);ball(c,4*u,-42*u,2*u,sh.on,null);
 c.fillStyle=sh.on;c.font='700 '+Math.max(8,15*u)+'px "Work Sans",system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(sh.l,0,-15*u);
 if(cur){c.beginPath();c.moveTo(-6*u,-62*u+Math.sin(t*5)*2*u);c.lineTo(6*u,-62*u+Math.sin(t*5)*2*u);c.lineTo(0,-53*u+Math.sin(t*5)*2*u);c.closePath();c.fillStyle=C.ink;c.fill();c.strokeStyle=C.card;c.lineWidth=Math.max(1,1.4*u);c.stroke()}
 c.restore()}
function sTile(c,p,type,r,spk,opts){const C=R3.col,k=p.k,rx=r*k,ry=r*k*K.sp,th=8*k*K.cp,fill=C[TILEC[type]]||C.card;
 c.lineWidth=lw(k);c.strokeStyle=C.ink;
 c.beginPath();c.ellipse(p.x,p.y+th,rx,ry,0,0,6.2832);c.fillStyle=C.paper;c.fill();
 c.beginPath();c.rect(p.x-rx,p.y,rx*2,th);c.fillStyle=C.paper;c.fill();
 c.beginPath();c.moveTo(p.x-rx,p.y);c.lineTo(p.x-rx,p.y+th);c.ellipse(p.x,p.y+th,rx,ry,0,Math.PI,0,true);c.lineTo(p.x+rx,p.y);c.stroke();
 c.beginPath();c.ellipse(p.x,p.y,rx,ry,0,0,6.2832);c.fillStyle=C.paper;c.fill();c.stroke();
 c.beginPath();c.ellipse(p.x,p.y,rx*.78,ry*.78,0,0,6.2832);c.fillStyle=fill;c.fill();
 if(opts&&opts.hl){c.beginPath();c.ellipse(p.x,p.y,rx*1.18,ry*1.18,0,0,6.2832);c.lineWidth=lw(k)*1.4;c.strokeStyle=C.warn;c.stroke()}
 c.save();c.translate(p.x,p.y);c.scale(1,K.sp);const g=r*k*.62,on=C[TILEON[type]]||C.ink;c.fillStyle=on;c.strokeStyle=on;c.lineWidth=Math.max(1.4,g*.14);c.lineCap='round';c.lineJoin='round';
 if(type==='coin'||type==='lose'){c.font='700 '+g*1.05+'px Boldonse,"Arial Black",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(type==='coin'?'+3':'\u22123',0,g*.05)}
 else if(type==='luck'){c.font='700 '+g*1.5+'px Boldonse,"Arial Black",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('?',0,g*.06)}
 else if(type==='curse'){c.beginPath();for(let a=0;a<12.5;a+=.25){const rr=a/12.5*g*.95;a?c.lineTo(Math.cos(a)*rr,Math.sin(a)*rr):c.moveTo(0,0)}c.stroke()}
 else if(type==='shop'){c.beginPath();c.moveTo(-g*.8,-g*.1);c.lineTo(0,-g*.8);c.lineTo(g*.8,-g*.1);c.closePath();c.fill();c.fillRect(-g*.55,-g*.1,g*1.1,g*.75)}
 else if(type==='steal'){c.beginPath();c.moveTo(-g*.8,0);c.lineTo(g*.6,0);c.moveTo(g*.1,-g*.55);c.lineTo(g*.7,0);c.lineTo(g*.1,g*.55);c.stroke()}
 else if(type==='lava'){c.beginPath();c.moveTo(0,-g*.9);c.quadraticCurveTo(g*.95,-g*.05,0,g*.8);c.quadraticCurveTo(-g*.95,-g*.05,0,-g*.9);c.fillStyle=C.t0;c.fill();c.strokeStyle=C.ink;c.lineWidth=Math.max(1,g*.1);c.stroke();c.beginPath();c.arc(0,g*.25,g*.28,0,6.2832);c.fillStyle=C.warn;c.fill()}
 else if(type==='start'){c.beginPath();c.moveTo(-g*.5,g*.8);c.lineTo(-g*.5,-g*.8);c.stroke();c.beginPath();c.moveTo(-g*.5,-g*.8);c.lineTo(g*.8,-g*.4);c.lineTo(-g*.5,0);c.closePath();c.fill()}
 c.restore()}

function r3Draw(){
 const c=R3.c,W=R3.W,H=R3.H,C=R3.col,I=S.isl;if(!c||!I||!C.ink)return;
 const g=islGeo(I.N),w=islWorld(),t=R3.t;const RV=56;
 c.setTransform(R3.dpr,0,0,R3.dpr,0,0);r3Prep();
 const sea=c.createLinearGradient(0,0,0,H);sea.addColorStop(0,C.sea1);sea.addColorStop(1,C.sea2);c.fillStyle=sea;c.fillRect(0,0,W,H);
 // marcas de onda fixas no mundo
 c.lineCap='round';c.strokeStyle=C.card;
 w.marks.forEach(m=>{const p=P3(m.x,m.y);if(p.x<-40||p.x>W+40||p.y<-20||p.y>H+20)return;const a=.5+.5*Math.sin(t*.9+m.ph);c.globalAlpha=.25+.45*a;c.lineWidth=Math.max(1.2,2.2*p.k);c.beginPath();c.moveTo(p.x-9*p.k,p.y);c.quadraticCurveTo(p.x-4*p.k,p.y-3*p.k,p.x,p.y);c.quadraticCurveTo(p.x+4*p.k,p.y+3*p.k,p.x+9*p.k,p.y);c.stroke()});c.globalAlpha=1;
 // ilha
 const ring=(s,z)=>{const key=s;let wp=RINGS[key];if(!wp){wp=RINGS[key]=[];for(let a=0;a<RV;a++){const q=shorePt(a/RV*6.2832,s);wp.push(q)}}return wp.map(q=>P3(q.x,q.y,z))};
 const foam=ring(1.1,0);poly(c,foam,C.card,null);c.globalAlpha=.5+.2*Math.sin(t*1.3);poly(c,ring(1.18,0),C.card,null);c.globalAlpha=1;
 const top=ring(1,0),bot=ring(1,-24);
 for(let a=0;a<RV;a++){const b=(a+1)%RV;poly(c,[top[a],top[b],bot[b],bot[a]],C.sand2,null)}
 poly(c,bot,null,C.ink,lw(top[0].k));
 poly(c,top,C.sand,C.ink,lw(top[0].k));
 const gr=ring(.84,0);poly(c,gr,C.grass,C.ink,lw(top[0].k)*.8);
 c.globalAlpha=.55;for(let a=0;a<9;a++){const th=a*.7+.3,q=shorePt(th,.5+.18*Math.sin(a*2)),p=P3(q.x,q.y);c.beginPath();c.ellipse(p.x,p.y,58*p.k,22*p.k*K.sp,0,0,6.2832);c.fillStyle=C.grass2;c.fill()}c.globalAlpha=1;
 // caminho
 c.lineCap='round';c.lineJoin='round';
 if(!g.dd)g.dd=Array.from({length:g.N*3+1},(_,j)=>g.P(j/3));
 const dp=g.dd.map(q=>P3(q.x,q.y));
 [[56,C.ink],[46,C.dirt]].forEach(([wd,col])=>{c.strokeStyle=col;for(let j=0;j<dp.length-1;j++){const a=dp[j],b=dp[j+1];c.lineWidth=wd*(a.k+b.k)/2;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke()}});
 // itens ordenados por profundidade
 const items=[];const marg=140;
 const vis=p=>p.x>-marg&&p.x<W+marg&&p.y>-marg*1.6&&p.y<H+marg;
 const hlTile=R3.hlTile;
 let fp=null;if(R3.mode==='follow'&&R3.follow!=null){const q=g.P(R3.pOver[R3.follow]?R3.pOver[R3.follow].u:S.teams[R3.follow].pos);fp=P3(q.x,q.y)}
 const occl=(p,u,h)=>fp&&p.d<fp.d-2&&p.y<fp.y+h*u&&Math.abs(p.x-fp.x)<(46+30*u)*fp.k/Math.max(.6,fp.k)+20;
 g.tiles.forEach((q,i)=>{const p=P3(q.x,q.y);if(!vis(p))return;items.push({d:p.d+.5,f:()=>sTile(c,p,I.tiles[i],20,i,{hl:hlTile===i})})});
 w.decor.forEach(d=>{const p=P3(d.x,d.y);if(!vis(p))return;const u=p.k*d.s;
  const fade=d.k!=='flower'&&occl(p,u,d.k==='palm'?64:d.k==='tree'?58:d.k==='rock'?20:d.k==='pole'?56:24);
  items.push({d:p.d,f:()=>{if(fade)c.globalAlpha=.28;c.strokeStyle=C.ink;c.lineJoin='round';({tree:sTree,palm:sPalm,bush:sBush,rock:sRock})[d.k]?({tree:sTree,palm:sPalm,bush:sBush,rock:sRock})[d.k](c,p.x,p.y,u):d.k==='flower'?sFlower(c,p.x,p.y,u,d.s):sPole(c,p.x,p.y,u,Math.floor(d.s*10)%4);c.globalAlpha=1}})});
 const vp=P3(0,0);items.push({d:vp.d,f:()=>sVolcano(c,vp.x,vp.y,vp.k,t,I.lava)});
 g.tiles.forEach((q,i)=>{if(I.tiles[i]!=='shop')return;const p=P3(q.x*.78,q.y*.78);if(!vis(p))return;const fd=occl(p,p.k*1.15,60);items.push({d:p.d,f:()=>{if(fd)c.globalAlpha=.28;sStall(c,p.x,p.y,p.k*1.15);c.globalAlpha=1}})});
 w.boats.forEach(b=>{const p=P3(b.x,b.y);if(!vis(p))return;items.push({d:p.d,f:()=>sBoat(c,p.x,p.y,p.k,t+b.ph)})});
 if(I.trophy!=null){const q=g.tiles[I.trophy],p=P3(q.x,q.y);if(vis(p))items.push({d:p.d-1,f:()=>sTrophy(c,p.x,p.y,p.k*1.1,t)})}
 // peões
 const grp={};S.teams.forEach((tm,i)=>{const o=R3.pOver[i];if(!o)(grp[tm.pos]=grp[tm.pos]||[]).push(i)});
 S.teams.forEach((tm,i)=>{const o=R3.pOver[i],u=o?o.u:tm.pos;let q=g.P(u);
  if(!o){const gg=grp[tm.pos],kk=gg.indexOf(i),cn=gg.length;if(cn>1){const a=g.P(u-.03),b=g.P(u+.03),dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy)||1,off=(kk-(cn-1)/2)*24;q={x:q.x+dx/L*off,y:q.y+dy/L*off}}}
  const base=P3(q.x,q.y,0),top=P3(q.x,q.y,o?o.hz:0);
  if(!vis(base))return;
  const sh={c:C['t'+tm.color],on:C['t'+tm.color+'-on'],l:initial(tm.name)};
  items.push({d:base.d-.5,f:()=>{c.globalAlpha=.3;c.beginPath();c.ellipse(base.x,base.y,15*base.k,15*base.k*K.sp,0,0,6.2832);c.fillStyle=C.ink;c.fill();c.globalAlpha=1;
   sPawn(c,top.x,top.y,base.k*1.22*Math.max(1,Math.sqrt(.8/R3.cam.zoom)),t+i,o?o.sx:1,o?o.sy:1,0,sh,i===R3.follow&&R3.mode==='follow')}})});
 items.sort((a,b)=>b.d-a.d);items.forEach(it=>it.f());
 // contagem de passos sobre a cabeça
 if(R3.count){const ti=R3.count.ti,o=R3.pOver[ti];if(o){const q=g.P(o.u),p=P3(q.x,q.y,o.hz+66);c.font='700 '+Math.round(30*Math.min(1.4,p.k))+'px Boldonse,"Arial Black",sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.lineWidth=7;c.strokeStyle=C.ink;c.strokeText(R3.count.n,p.x,p.y);c.fillStyle=C.card;c.fillText(R3.count.n,p.x,p.y)}}
 // textos flutuantes
 R3.floats=R3.floats.filter(f=>t-f.t0<f.dur);
 R3.floats.forEach(f=>{const pr=(t-f.t0)/f.dur,q=f.u!=null?g.P(f.u):{x:0,y:0},p=P3(q.x,q.y,70+pr*50);c.globalAlpha=pr>.75?1-(pr-.75)/.25:1;c.font='700 '+Math.round(21*Math.min(1.3,Math.max(.8,p.k)))+'px Boldonse,"Arial Black",sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.lineWidth=6;c.strokeStyle=C.ink;c.strokeText(f.txt,p.x,p.y);c.fillStyle=f.col||C.card;c.fillText(f.txt,p.x,p.y)});c.globalAlpha=1;
 // clima do evento do vulcão
 if(I.lava){const vq=P3(0,0,170),gr2=c.createRadialGradient(vq.x,vq.y,10,vq.x,vq.y,Math.max(W,H)*.9);gr2.addColorStop(0,C.warn);gr2.addColorStop(.35,C.t0);gr2.addColorStop(1,'rgba(0,0,0,0)');
  c.globalAlpha=.20+.05*Math.sin(t*2.4);c.fillStyle=gr2;c.fillRect(0,0,W,H);c.globalAlpha=1}}
function r3Loop(ts){
 if(!R3.on||R3.id!==anim){R3.on=false;return}
 const dt=Math.min(.1,Math.max(0,(ts-(R3.last||ts))/1000));R3.last=ts;R3.t+=dt;
 const moved=r3Step(dt),amb=!RMQ();
 if(moved||R3.dirty||R3.floats.length||R3.count||(amb&&ts-R3.lastDraw>66)){R3.lastDraw=ts;R3.dirty=false;const a0=performance.now();try{r3Draw()}catch(e){console.error(e)}
  const ms=performance.now()-a0;R3.ema=R3.ema?R3.ema*.9+ms*.1:ms;R3.nd=(R3.nd||0)+1;
  if(R3.nd>40&&R3.ema>30&&(R3.q||1)>.6){R3.q=(R3.q||1)*.8;R3.nd=0;R3.ema=0;r3Fit()}}
 requestAnimationFrame(r3Loop)}
const pawnScreen=ti=>{const g=islGeo(S.isl.N),o=R3.pOver[ti],q=g.P(o?o.u:S.teams[ti].pos),p=P3(q.x,q.y,o?o.hz:0);return{x:p.x,y:p.y-30*p.k}};

/* ---- cena e interface ---- */
const live=t=>{const e=$('#islive');if(e)e.textContent=t};
function distTrophy(i){const I=S.isl;return wrapN(I.trophy-S.teams[i].pos,I.N)}
function hudHTML(){
 const I=S.isl,sh=I.shown||[];
 return S.teams.map((t,i)=>`<div class="ict ${I.phase==='move'&&i===S.cur?'cur':''}" id="ict${i}" style="${tcs(t)}"><span class="chip">${esc(initial(t.name))}</span><span class="cn" aria-label="${sh[i]??t.coins} moedas">${ico('coin','sm')}<b>${sh[i]??t.coins}</b></span><span class="cn" aria-label="${t.trophies} troféus">${ico('trophy','sm')}<b>${t.trophies}</b></span>${t.items.length||t.curse?`<span class="its">${t.items.map(k=>ico(ITEMS[k].i,'sm')).join('')}${t.curse?ico('spiral','sm'):''}</span>`:''}</div>`).join('')}
const hudRender=()=>{const e=$('#ihud');if(e)e.innerHTML=hudHTML()};
function islScene(){
 const I=S.isl;if(!I.shown)I.shown=S.teams.map(t=>t.coins);
 const mi=S.cfg.style==='mimica'?'hand':'pencil';
 const s=show('island',`<div class="isl" id="isl"><canvas id="islcv" role="img" aria-label=""></canvas>
  <div class="itop"><button class="iconbtn solid" type="button" data-a="menu" aria-label="Menu">${ico('menu')}</button><span class="pill" id="irnd">Rodada ${I.round} de ${I.rounds}</span><span class="pill dk">${ico('island','sm')}Ilha</span></div>
  <div class="ihud" id="ihud">${hudHTML()}</div>
  <div class="ibn" id="ibn" role="status"></div><div class="idie" id="idie"></div><div class="ipn" id="ipn"></div><div class="islive" id="islive" aria-live="polite"></div></div>`,{cls:'island'});
 const id=anim;R3.id=id;R3.cv=$('#islcv');R3.c=R3.cv.getContext('2d');R3.on=true;R3.last=0;R3.t=R3.t||0;R3.pOver={};R3.floats=[];R3.count=null;R3.mode='follow';R3.follow=S.cur;R3.panelH=0;R3.yawTo=null;R3.hlTile=null;
 r3Colors();r3Fit();
 const c=R3.cam,g=R3.goal;r3Goals();Object.assign(c,g);R3.cut=true;
 try{document.fonts.load('700 20px Boldonse')}catch(e){}
 try{document.fonts.ready.then(()=>{R3.dirty=true})}catch(e){}
 requestAnimationFrame(r3Loop);
 const cv=R3.cv;
 cv.addEventListener('pointerdown',e=>{if(R3.mode!=='free')return;R3.drag={x:e.clientX,yaw:R3.goal.yaw};try{cv.setPointerCapture(e.pointerId)}catch(_){}});
 cv.addEventListener('pointermove',e=>{if(!R3.drag)return;R3.goal.yaw=R3.drag.yaw-(e.clientX-R3.drag.x)*.008;R3.yawTo=R3.goal.yaw;R3.cam.yaw=R3.goal.yaw;R3.dirty=true});
 ['pointerup','pointercancel'].forEach(ev=>cv.addEventListener(ev,()=>{R3.drag=null}));
 cv.setAttribute('aria-label',islLabel());
 return id}
addEventListener('resize',()=>{if(SCR==='island'&&R3.cv)r3Fit()});
function islLabel(){const I=S.isl;return `Ilha, rodada ${I.round} de ${I.rounds}. `+S.teams.map(t=>`${t.name}: casa ${t.pos}, ${t.coins} moedas, ${t.trophies} troféus`).join('. ')}
const sleepI=(id,ms)=>tween(id,RMQ()?Math.min(ms,80):ms,()=>{});
async function ibanner(id,title,sub,ms=1500){
 const b=$('#ibn');if(!b||id!==anim)return false;b.innerHTML=`<b>${esc(title)}</b>${sub?`<span>${esc(sub)}</span>`:''}`;b.className='ibn show';live(title+(sub?'. '+sub:''));
 const ok=await sleepI(id,ms);const b2=$('#ibn');if(b2)b2.className='ibn';return ok}
function ipanel(html){const p=$('#ipn');if(!p)return;p.innerHTML=html;p.className='ipn show';R3.panelH=p.offsetHeight+10;R3.dirty=true}
function ipanelHide(){const p=$('#ipn');if(p){p.className='ipn';p.innerHTML=''}R3.panelH=0;R3.dirty=true}
let IRES=null;
const iask=html=>new Promise(res=>{IRES=res;ipanel(html)});
ACT.ians=v=>{const r=IRES;IRES=null;ipanelHide();if(r)r(v)};
function flyCoins(from,ti,n){
 if(RMQ()||!from)return;const isl=$('#isl'),chip=$('#ict'+ti);if(!isl||!chip)return;
 const a=isl.getBoundingClientRect(),b=chip.getBoundingClientRect(),tx=b.left-a.left+22,ty=b.top-a.top+b.height/2;
 for(let i=0;i<Math.min(9,Math.max(3,n));i++){const d=document.createElement('i');d.className='cfly';d.style.left=from.x+'px';d.style.top=from.y+'px';isl.appendChild(d);
  try{const an=d.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:`translate(${(tx-from.x)*.5+(i-4)*9}px,${(ty-from.y)*.5-50}px) scale(1.15)`,opacity:1,offset:.45},{transform:`translate(${tx-from.x}px,${ty-from.y}px) scale(.5)`,opacity:.9}],{duration:760+i*55,delay:i*40,easing:'cubic-bezier(.3,.7,.4,1)',fill:'forwards'});an.onfinish=()=>d.remove()}catch(e){d.remove()}}}
function chipPulse(ti,neg){const ch=$('#ict'+ti);if(!ch||RMQ())return;try{ch.animate([{transform:'scale(1)'},{transform:'scale(1.12)',offset:.35},{transform:'scale(1)'}],{duration:420})}catch(e){}}
async function igain(id,ti,n,txt){
 const t=S.teams[ti],I=S.isl;t.coins=Math.max(0,t.coins+n);I.shown[ti]=t.coins;save();hudRender();
 R3.floats.push({t0:R3.t,dur:1.5,txt:txt||((n>0?'+':'\u2212')+Math.abs(n)+' moedas'),u:t.pos,col:n>0?R3.col.warn:R3.col.card});
 if(n>0){beep(880,.12,'triangle');setTimeout(()=>beep(1175,.14,'triangle'),90);flyCoins(pawnScreen(ti),ti,n)}else{beep(220,.25,'sawtooth',.2);vib(60)}
 chipPulse(ti);cv_label();return sleepI(id,900)}
const cv_label=()=>{if(R3.cv)R3.cv.setAttribute('aria-label',islLabel())};

/* ---- dado, pulos e casas ---- */
function dieEl(){return `<div class="die" role="img" aria-label="Dado">${Array.from({length:9},()=>'<i></i>').join('')}</div>`}
const setFace=(d,v)=>[...d.children].forEach((e,i)=>e.classList.toggle('on',PIPS[v].includes(i)));
async function idie(id,dbl){
 const box=$('#idie');if(!box)return 0;const n=dbl?2:1,vals=Array.from({length:n},()=>1+rnd(6));
 box.innerHTML=vals.map(dieEl).join('');box.className='idie on';const dies=[...box.children];
 if(!RMQ())dies.forEach((d,i)=>{try{d.animate([{transform:'translateY(-320px) rotate(-260deg) scale(1.35)',opacity:0},{transform:'translateY(0) rotate(30deg) scale(1)',opacity:1,offset:.5},{transform:'translateY(-46px) rotate(-12deg)',offset:.68},{transform:'translateY(0) rotate(5deg)',offset:.84},{transform:'translateY(-10px) rotate(0)',offset:.93},{transform:'translateY(0) rotate(0)'}],{duration:980,delay:i*130,easing:'ease-out',fill:'both'})}catch(e){}});
 let k=0;await new Promise(res=>{const iv=setInterval(()=>{if(id!==anim){clearInterval(iv);res();return}dies.forEach(d=>setFace(d,1+rnd(6)));beep(260+k*38,.04,'square',.09);if(++k>9){clearInterval(iv);dies.forEach((d,i)=>setFace(d,vals[i]));beep(900,.14);vib(40);res()}},80)});
 if(id!==anim)return 0;
 const sum=vals.reduce((a,b)=>a+b,0);live('Dado: '+vals.join(' e ')+(n>1?'. Total '+sum:''));
 await sleepI(id,720);box.className='idie';return sum}
async function ihop(id,ti,a,dir,left){
 const g=islGeo(S.isl.N),rm=RMQ(),h=rm?0:34;
 const ok=await tween(id,rm?90:300,k=>{R3.pOver[ti]={u:a+dir*k,hz:Math.sin(Math.PI*k)*h,sx:1,sy:1};R3.count={ti,n:left}});
 if(!ok)return false;
 beep(470+(left%6)*46,.07,'triangle',.18);vib(8);
 const nu=a+dir;R3.pOver[ti]={u:nu,hz:0,sx:1,sy:1};
 return tween(id,rm?0:120,k=>{const q=Math.sin(Math.PI*k);R3.pOver[ti]={u:nu,hz:0,sx:1+.16*q,sy:1-.22*q}})}
async function istep(id,ti,dir,left){
 const I=S.isl,t=S.teams[ti],N=I.N,a=t.pos;
 if(!await ihop(id,ti,a,dir,left))return false;
 t.pos=wrapN(a+dir,N);delete R3.pOver[ti];R3.count=null;save();return true}
async function iwalk(id,ti){
 const I=S.isl,t=S.teams[ti],N=I.N;
 while(I.left>0){
  if(!await istep(id,ti,1,I.left))return false;I.left--;save();
  if(t.pos===0&&!await igain(id,ti,2,'Largada! +2 moedas'))return false
  if(t.pos===I.trophy&&!await itrophy(id,ti))return false}
 R3.count=null;return true}
async function itrophy(id,ti){
 const I=S.isl,t=S.teams[ti];if(t.coins<TROPHY)return true;
 R3.hlTile=I.trophy;
 const v=await iask(`<div class="ph"><span class="chip lg" style="--c:var(--warn);--on:var(--ink)">${ico('trophy')}</span><div><h3>Troféu!</h3><p>${esc(sn(t.name))} tem ${t.coins} moedas. O troféu custa ${TROPHY}.</p></div></div><div class="row"><button class="btn alt2" type="button" data-a="ians" data-v="no">Agora não</button><button class="btn go" type="button" data-a="ians" data-v="yes">${ico('coin','sm')}Comprar: ${TROPHY}</button></div>`);
 R3.hlTile=null;if(id!==anim)return false;
 if(v==='yes'){t.coins-=TROPHY;t.trophies++;I.shown[ti]=t.coins;const from=I.trophy;I.trophy=islTrophySpot(I,t.pos);save();hudRender();fanfare();vib([120]);R3.floats.push({t0:R3.t,dur:1.8,txt:'Troféu!',u:t.pos,col:R3.col.warn});flyCoins(pawnScreen(ti),ti,5);
  if(!await ibanner(id,'O troféu mudou de lugar','Agora a '+distTrophy(ti)+' casas de '+sn(t.name),1700))return false}
 return true}
function shieldBlocks(ti){const t=S.teams[ti],k=t.items.indexOf('shield');if(k<0)return false;t.items.splice(k,1);save();hudRender();return true}
async function ibad(id,ti,fn){
 if(shieldBlocks(ti)){beep(700,.2,'triangle');R3.floats.push({t0:R3.t,dur:1.6,txt:'Escudo!',u:S.teams[ti].pos,col:R3.col.card});return sleepI(id,1000)}
 return fn()}
const pickHand=()=>({d:HAND.desenho[rnd(HAND.desenho.length)],m:HAND.mimica[rnd(HAND.mimica.length)]});
async function iland(id,ti){
 const I=S.isl,t=S.teams[ti],type=I.tiles[t.pos];
 if(type==='coin')return igain(id,ti,3);
 if(type==='lose')return ibad(id,ti,()=>igain(id,ti,-3));
 if(type==='lava')return ibad(id,ti,()=>igain(id,ti,I.lava?-5:-2,I.lava?'Lava! \u22125 moedas':'Lava! \u22122 moedas'));
 if(type==='curse')return ibad(id,ti,async()=>{t.curse=pickHand();save();hudRender();buzzer();return ibanner(id,'Praga!',sn(t.name)+' terá um desafio extra no próximo minigame',1900)});
 if(type==='steal'){const riv=S.teams.map((x,i)=>i).filter(i=>i!==ti&&S.teams[i].coins>0).sort((a,b)=>S.teams[b].coins-S.teams[a].coins)[0];
  if(riv==null)return ibanner(id,'Roubo','Ninguém tem moedas para roubar',1500);
  const n=Math.min(5,S.teams[riv].coins);S.teams[riv].coins-=n;I.shown[riv]=S.teams[riv].coins;hudRender();chipPulse(riv);
  return igain(id,ti,n,'+'+n+' moedas, tiradas de '+sn(S.teams[riv].name))}
 if(type==='luck')return iluck(id,ti);
 if(type==='shop'&&S.cfg.shop!==false)return ishop(id,ti);
 return true}
async function iluck(id,ti){
 const I=S.isl,t=S.teams[ti],W=[['c5',3],['l2',2],['f2',2],['b2',2],['it',2]],tot=W.reduce((a,x)=>a+x[1],0);let r=rnd(tot),k='c5';for(const [x,w] of W){if(r<w){k=x;break}r-=w}
 if(k==='it'){const free=ITEMK.filter(x=>!t.items.includes(x));if(!free.length)k='c5'}
 if(k==='c5')return igain(id,ti,5,'Surpresa! +5 moedas');
 if(k==='l2')return ibad(id,ti,()=>igain(id,ti,-2,'Surpresa! \u22122 moedas'));
 if(k==='it'){const free=ITEMK.filter(x=>!t.items.includes(x)),it=free[rnd(free.length)];t.items.push(it);save();hudRender();fanfare();return ibanner(id,'Surpresa!','Item grátis: '+ITEMS[it].n,1700)}
 const dir=k==='f2'?1:-1;
 if(!await ibanner(id,'Surpresa!',dir>0?'Avança 2 casas':'Volta 2 casas',1100))return false;
 for(let s=2;s>0;s--)if(!await istep(id,ti,dir,s))return false;
 R3.count=null;return true}
function shopHTML(ti){
 const t=S.teams[ti];
 return `<div class="ph"><span class="chip lg" style="--c:var(--t2);--on:var(--ink)">${ico('coin')}</span><div><h3>Lojinha</h3><p>${esc(sn(t.name))} tem ${t.coins} moedas.</p></div></div>
 <div class="shop">${ITEMK.map(k=>{const it=ITEMS[k],own=t.items.includes(k),can=t.coins>=it.p&&!own;return `<div class="sit"><span class="chip">${ico(it.i)}</span><div class="tx"><b>${it.n}</b><span>${it.d}</span></div><button class="btn sm ${can?'go':'alt2'}" type="button" data-a="ibuy" data-v="${k}" ${can?'':'disabled'}>${own?'Já tem':it.p+' moedas'}</button></div>`}).join('')}</div>
 <div class="psticky"><button class="btn alt2" type="button" data-a="ians" data-v="out">Sair da loja</button></div>`}
async function ishop(id,ti){
 if(!await ibanner(id,'Lojinha','Vocês têm '+S.teams[ti].coins+' moedas',1000))return false;
 window._shopT=ti;await iask(shopHTML(ti));return id===anim}
ACT.ibuy=k=>{const ti=window._shopT,t=S.teams[ti],it=ITEMS[k];if(!t||t.coins<it.p||t.items.includes(k))return;t.coins-=it.p;t.items.push(k);S.isl.shown[ti]=t.coins;save();hudRender();beep(700,.1,'triangle');ipanel(shopHTML(ti))};

/* ---- vez de uma equipe ---- */
function rollPanel(ti){
 const I=S.isl,t=S.teams[ti],d=distTrophy(ti),usable=t.items.filter(k=>k!=='shield');
 return `<div class="ph"><span class="chip lg" style="${tcs(t)}">${esc(initial(t.name))}</span><div><h3>Rolem o dado</h3><p>Troféu a ${d} casa${d===1?'':'s'} de distância${I.dbl?'. Dado duplo ligado':''}</p></div></div>
 <button class="btn go big2" type="button" data-a="ians" data-v="roll">${ico('dice')}Rolar o dado</button>
 ${usable.length?`<div class="shop">${usable.map(k=>{const it=ITEMS[k],on=(k==='double'&&I.dbl)||(k==='hourglass'&&I.arm[ti]);return `<div class="sit"><span class="chip">${ico(it.i)}</span><div class="tx"><b>${it.n}</b><span>${it.d}</span></div><button class="btn sm alt2" type="button" data-a="iuse" data-v="${k}" ${on?'disabled':''}>${on?'Ativo':'Usar'}</button></div>`}).join('')}</div>`:''}
 ${t.items.includes('shield')?`<p class="small muted" style="display:flex;gap:8px;align-items:center">${ico('shield','sm')}Escudo guardado: anula a próxima casa ruim.</p>`:''}
 <button class="btn alt2" type="button" data-a="ifree">${ico('globe','sm')}Ver o mapa</button>`}
ACT.iuse=k=>{const I=S.isl,ti=S.cur,t=S.teams[ti];if(!t.items.includes(k))return;
 if(k==='double'){I.dbl=true;t.items.splice(t.items.indexOf(k),1)}
 else if(k==='hourglass'){I.arm[ti]=true;t.items.splice(t.items.indexOf(k),1)}
 else if(k==='curse'){const riv=S.teams.map((x,i)=>i).filter(i=>i!==ti);
  ipanel(`<div class="ph"><span class="chip lg" style="--c:var(--t4);--on:var(--paper)">${ico('spiral')}</span><div><h3>Praga em quem?</h3><p>Essa equipe faz o próximo desafio com uma regra extra.</p></div></div><div class="shop">${riv.map(i=>`<button class="btn alt2" type="button" data-a="icurse" data-v="${i}" style="justify-content:flex-start"><span class="chip" style="${tcs(S.teams[i])};width:32px;height:32px">${esc(initial(S.teams[i].name))}</span>${esc(S.teams[i].name)}</button>`).join('')}</div><button class="btn alt2" type="button" data-a="icurse" data-v="-1">Voltar</button>`);return}
 save();hudRender();ipanel(rollPanel(ti))};
ACT.icurse=v=>{const ti=S.cur,I=S.isl;if(+v>=0){const t=S.teams[ti],r=S.teams[+v];t.items.splice(t.items.indexOf('curse'),1);if(!r.items.includes('shield')){r.curse=pickHand()}else{r.items.splice(r.items.indexOf('shield'),1);toast(r.name+' tinha escudo e anulou a praga')}save();hudRender()}ipanel(rollPanel(ti))};
ACT.ifree=()=>{ipanelHide();R3.mode='free';R3.yawTo=R3.cam.yaw;R3.dirty=true;
 const p=$('#ipn');p.className='ipn show mini';p.innerHTML=`<button class="btn go" type="button" data-a="ibackmap">${ico('back','sm')}Voltar</button><span class="small muted">Arraste para girar a ilha</span>`;R3.panelH=p.offsetHeight+10};
ACT.ibackmap=()=>{R3.mode='follow';R3.follow=S.cur;R3.yawTo=null;ipanel(rollPanel(S.cur))};
async function iturn(id){
 const I=S.isl,n=S.teams.length;
 while(S.cur<n&&id===anim){
  const ti=S.cur,t=S.teams[ti];R3.mode='follow';R3.follow=ti;R3.dirty=true;hudRender();
  if(I.done){}
  else if(I.left>0){if(!await iwalk(id,ti))return;I.done=true;save();if(!await iland(id,ti))return}
  else{
   if(!await ibanner(id,sn(t.name),'É a vez de vocês',1300))return;
   const v=await iask(rollPanel(ti));if(id!==anim)return;
   const total=await idie(id,I.dbl);if(!total||id!==anim)return;
   I.left=total;I.rolled=true;save();
   if(!await iwalk(id,ti))return;I.done=true;save();
   if(!await iland(id,ti))return}
  if(id!==anim)return;
  I.done=false;I.rolled=false;I.dbl=false;I.left=0;S.cur++;save()}
 if(id!==anim)return;
 R3.mode='over';R3.yawTo=0;R3.dirty=true;
 if(!await ibanner(id,'Hora do minigame!','',1700))return;
 I.phase='play';S.cur=0;I.hits={};I.gain={};I.bonus={};I.bonusDone=false;save();turnScreen()}
async function islIntro(){
 const I=S.isl,id=islScene();
 R3.mode='over';R3.yawTo=0;R3.dirty=true;
 const sh=I.shown.slice();S.teams.forEach((t,i)=>{if(t.coins>sh[i]){}});
 // moedas ganhas nos desafios voam para o placar
 let delay=0;S.teams.forEach((t,i)=>{if(t.coins>I.shown[i]){const n=t.coins-I.shown[i];const isl=$('#isl'),r=isl.getBoundingClientRect();setTimeout(()=>{if(id!==anim)return;flyCoins({x:r.width/2,y:r.height*.58},i,n);I.shown[i]=t.coins;hudRender();chipPulse(i)},900+delay);delay+=300}});
 if(!await ibanner(id,'Rodada '+I.round,'de '+I.rounds+(I.round===1?'. Troféu a '+distTrophy(0)+' casas':''),1800))return;
 if(I.volcano===I.round&&!I.lava){I.lava=true;save();R3.dirty=true;buzzer();if(!await ibanner(id,'O vulcão acordou!','Casas de lava custam 5 moedas',2200))return}
 I.phase='move';S.cur=0;save();await iturn(id)}
function islTurn(){const id=islScene();return iturn(id)}
function islResume(){
 const I=S.isl;
 if(I.phase==='intro')return islIntro();
 if(I.phase==='move')return islTurn();
 if(I.phase==='score')return islScore();
 return turnScreen()}

/* ---- desafio: usa a Cartinha de 5 palavras ---- */
function islPending(){
 const I=S.isl,t=S.teams[S.cur],st=S.cfg.style||'desenho',how=st==='sorteio'?(rnd(2)?'desenho':'mimica'):st;
 const cu=t.curse?(how==='mimica'?t.curse.m:t.curse.d):null;
 const bonusT=I.arm[S.cur]?15:0;if(bonusT)I.arm[S.cur]=false;
 return {k:'P',ap:false,final:false,first:false,skips:S.cfg.skips,word:null,words:[],how,curse:cu,bonusT}}
function islAfter5(p,t,n){
 const I=S.isl,i=S.cur,gain=2*n;
 t.hits+=n;t.miss+=5-n;S.turns++;nextDrawer(t);S.pending=null;t.curse=null;
 S.log=S.log||[];p.words.forEach(x=>S.log.push({w:x.w,k:x.k,t:i,ok:x.ok,how:p.how}));
 t.coins+=gain;I.hits[i]=n;I.gain[i]=gain;if(n)fanfare();
 const last=i>=S.teams.length-1;
 if(last)I.phase='score';else S.cur++;
 save();
 show('game',`<div class="body" style="padding-top:var(--s5)"><div class="verdict" style="${tcs(t)}"><p class="h2">${esc(t.name)} fez ${n} acerto${n===1?'':'s'}</p><p style="font-weight:700">${gain?'+'+gain+' moedas':'Nenhuma moeda desta vez'}</p></div>${list5(p,false)}</div>
 <div class="foot"><button class="btn big" type="button" data-a="next">${last?'Placar da rodada':'Próxima: '+esc(S.teams[S.cur].name)}</button></div>`)}
function islScore(){
 const I=S.isl;stopTimer();closeModal();
 if(!I.bonusDone){const mx=Math.max(0,...S.teams.map((_,i)=>I.hits[i]||0));if(mx>0)S.teams.forEach((t,i)=>{if((I.hits[i]||0)===mx){t.coins+=5;I.bonus[i]=5}});I.bonusDone=true;save()}
 const last=I.round>=I.rounds,rank=S.teams.map((t,i)=>i).sort((a,b)=>S.teams[b].coins-S.teams[a].coins);
 show('game',`<div class="body" style="padding-top:var(--s5)"><p class="pass">Rodada ${I.round} de ${I.rounds}</p><h1 class="h1" style="font-size:min(10vw,40px)">Placar</h1>
  <div class="rank">${rank.map(i=>{const t=S.teams[i],h=I.hits[i]||0,g=(I.gain[i]||0)+(I.bonus[i]||0);return `<div class="rk2 ${I.bonus[i]?'top':''}"><span class="chip" style="${tcs(t)}">${esc(initial(t.name))}</span><div class="tx"><b>${esc(t.name)}</b><span>${h} acerto${h===1?'':'s'}${I.bonus[i]?', +5 pelo melhor da rodada':''}</span></div><div class="pt2">${ico('coin','sm')}<b>+${g}</b></div></div>`}).join('')}</div>
  <p class="hint" style="color:var(--fg)">Cada acerto vale 2 moedas. Quem fez mais acertos ganha +5.</p></div>
  <div class="foot"><button class="btn big" type="button" data-a="iround">${last?'Ver o resultado final':'Voltar para a ilha'}</button></div>`,{cls:'dark'})}
ACT.iround=()=>{const I=S.isl;
 if(I.round>=I.rounds){const rank=S.teams.map((t,i)=>i).sort((a,b)=>S.teams[b].trophies-S.teams[a].trophies||S.teams[b].coins-S.teams[a].coins);S.winner=rank[0];I.phase='end';save();return winScreen()}
 I.round++;S.round=I.round;I.phase='intro';S.cur=0;I.hits={};I.gain={};I.bonus={};I.bonusDone=false;I.lava=false;save();islResume()};
function islWin(){
 const rank=S.teams.map((t,i)=>i).sort((a,b)=>S.teams[b].trophies-S.teams[a].trophies||S.teams[b].coins-S.teams[a].coins),w=S.teams[rank[0]];
 const tie=rank.length>1&&S.teams[rank[1]].trophies===w.trophies&&S.teams[rank[1]].coins===w.coins;
 fanfare();setTimeout(fanfare,600);
 Array.from({length:36},(_,i)=>{const d=document.createElement('i');d.className='confetti';d.setAttribute('style',`--c:var(--t${i%6});left:${Math.random()*100}vw;animation-duration:${1.6+Math.random()*2}s;animation-delay:${Math.random()}s`);document.body.appendChild(d);setTimeout(()=>d.remove(),4800)});
 show('game',`<div class="body winner" style="justify-content:center;align-items:center;text-align:center;padding-top:var(--s6)">
  ${ico('trophy','trophy')}<p class="pass">${tie?'Empate em troféus e moedas':'Venceu a ilha'}</p><h1 class="h1" style="font-size:min(10vw,44px)">${esc(w.name)}</h1>
  <div class="score c1" style="width:100%;text-align:left">${rank.map(i=>{const x=S.teams[i];return `<div class="sc ${x===w?'cur':''}"><span class="chip" style="${tcs(x)}">${esc(initial(x.name))}</span><span class="nm">${esc(sn(x.name))}<small style="display:block;font-weight:400">${x.hits} acertos, ${x.miss} erros</small></span><span class="pt">${ico('trophy','sm')}${x.trophies} ${ico('coin','sm')}${x.coins}</span></div>`}).join('')}</div>
  <p class="small">${S.isl.rounds} rodadas jogadas. Vence quem tem mais troféus, as moedas desempatam.</p></div>
  <div class="foot"><button class="btn big" type="button" data-a="again">Jogar de novo</button><div class="row"><button class="btn ghost" type="button" data-a="histWin">Histórico</button><button class="btn ghost" type="button" data-a="homeEnd">Início</button></div></div>`,{cls:'flood',style:tcs(w)})}

/* ---- início da partida ---- */
function islStart(c){
 const R=c.rounds||6,N=R<=4?20:R>=8?30:24,seed=(Math.random()*1e9)|0;
 S={cfg:c,teams:c.teams.map(t=>({name:t.name,color:t.color,players:String(t.players||'').split(',').map(s=>s.trim()).filter(Boolean),pi:0,pos:0,score:0,hits:0,miss:0,coins:10,trophies:0,items:[],curse:null})),
  log:[],cur:0,board:null,round:1,turns:0,winner:null,firstAP:false,
  isl:{round:1,rounds:R,N,seed,tiles:islTiles(N,seed,c.shop!==false),trophy:0,phase:'intro',lava:false,volcano:c.volcano!==false?Math.ceil(R/2):0,left:0,rolled:false,done:false,dbl:false,arm:{},hits:{},gain:{},bonus:{},bonusDone:false,shown:null}};
 S.isl.trophy=islTrophySpot(S.isl,0);W3=null;PICS={};save();islResume()}
home();
